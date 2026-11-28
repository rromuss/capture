// Export logic. Recordings are reassembled from IndexedDB (durable) with an
// in-memory fallback, then rendered losslessly with ffmpeg.
//
// Two invariants drive the design:
//
//  1. Footage is never dropped silently. Everything that can fail — an
//     unreadable chunk, a segment that won't load, an ffmpeg run that exits
//     non-zero — produces a named error that reaches the user, and where a
//     fallback exists it preserves the bytes (raw segments) rather than
//     discarding them.
//  2. A take can be far larger than one ffmpeg run can comfortably handle. The
//     inputs sit in the worker's MEMFS, the output is materialized there too,
//     and readFile() hands the whole result back as a single ArrayBuffer — so
//     peak memory is roughly (inputs + output) and grows without bound with
//     session length. Oversized takes are therefore split into parts on segment
//     boundaries (see partBudget / planParts), and WORKERFS removes the input
//     half of that cost where it is available.

import { message, sourceLabel, t } from '../i18n.js';
import { state, update, notify, linkedAudioForVideo } from '../state.js';
import { safeName, recordingFileStem, extFromMime, formatBytes, formatDuration } from '../util/format.js';
import { makeZip, zipCapacity } from '../util/zip.js';
import { getSegmentsBlobs, idbAvailable, markDiscarded, purgeRecording } from '../util/idb.js';
import { getFFmpeg, runExec, mountBlobs, unmountBlobs, workerFsAvailable } from './ffmpeg.js';
import { recKey } from '../recorder.js';
import { saveFile } from '../download.js';

// Read a blob's bytes, retrying once on NotReadableError. Large in-memory blobs
// are disk-backed and the OS can transiently evict the temp file (the classic
// cause of "could not read" on long external-device recordings); a short retry
// recovers from that without failing the export.
const blobBytes = async (blob) => {
  try {
    return new Uint8Array(await blob.arrayBuffer());
  } catch (e) {
    if (e && e.name === 'NotReadableError') {
      await new Promise((r) => setTimeout(r, 150));
      return new Uint8Array(await blob.arrayBuffer());
    }
    throw e;
  }
};

export const hasRecording = (s) => !!(s.rec && s.rec.hasData);

function setFF(patch) {
  update((s) => Object.assign(s.ffmpeg, patch));
}

let jobSeq = 0;

// Output frame rate for time-lapse (frames are dropped to this so the encoder
// isn't forced to process every source frame).
const TIMELAPSE_FPS = 30;

/* ------------------------------------------------------------------ */
/* Reassembly from durable storage                                    */
/* ------------------------------------------------------------------ */

/**
 * Merge IDB segments + in-memory fallback + the live active segment into a
 * seg# -> Blob[] map. `override` (seg# -> Blob[]) wins over every source — used
 * to inject a just-rolled segment whose final chunk may not have been flushed to
 * IDB yet (the async addChunk tail race).
 */
async function assembleSegments(source, override) {
  const map = new Map(); // seg -> Blob[]
  let partial = false;
  let partialReason = '';

  if (idbAvailable()) {
    try {
      const { segments, skipped } = await getSegmentsBlobs(recKey(source));
      for (const g of segments) map.set(g.seg, g.blobs);
      if (skipped) {
        partial = true;
        partialReason = t('export.skippedChunks', { count: skipped });
      }
    } catch (e) {
      partial = true;
      partialReason = t('export.unreadableFootage', { reason: e.message || e });
    }
  }
  // Finalized segments held in memory (IDB unavailable / write failed) win.
  for (const g of source._memSegments || []) map.set(g.seg, g.blobs);
  // The current, not-yet-finalized segment (in-progress export) — overrides
  // IDB's partial copy of the same segment.
  if (source.rec.status === 'recording' && source._chunks && source._chunks.length) {
    map.set(source._seg, source._chunks.slice());
  }
  if (override) for (const [seg, blobs] of override) map.set(seg, blobs);

  return { map, partial, partialReason };
}

/**
 * The segments of a take that fall in (sinceSeg, maxSeg], each as one Blob.
 * Sizes come free — no bytes are read here, so callers can plan around total
 * size without touching the data.
 * @returns {Promise<{ segs: {seg:number, blob:Blob}[], ext:string, partial:boolean, partialReason:string }>}
 */
export async function segmentList(source, sinceSeg = 0, opts = {}) {
  const { override, maxSeg = Infinity } = opts;
  const mime = source.rec.mimeType || '';
  const ext = source.rec.ext || extFromMime(mime);
  const { map, partial, partialReason } = await assembleSegments(source, override);

  const segs = [...map.keys()]
    .filter((k) => k > sinceSeg && k <= maxSeg)
    .sort((a, b) => a - b)
    .map((seg) => ({ seg, blob: new Blob(map.get(seg), { type: mime }) }))
    .filter((s) => s.blob.size > 0);

  return { segs, ext, partial, partialReason };
}

/**
 * Track handler types ('vide' / 'soun') in MP4 track order, read from the init
 * segment. Parses only the first 64 KB and never touches ffmpeg, so calling it
 * on every segment costs effectively nothing.
 * @returns {Promise<string[]>} e.g. ['vide','soun']; empty if it can't be read
 */
async function mp4TrackOrder(blob) {
  try {
    const buf = new Uint8Array(await blob.slice(0, 65536).arrayBuffer());
    const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
    const kinds = [];
    const walk = (start, end) => {
      let p = start;
      while (p + 8 <= end) {
        const size = dv.getUint32(p);
        const type = String.fromCharCode(buf[p + 4], buf[p + 5], buf[p + 6], buf[p + 7]);
        if (size < 8) return;
        if (type === 'moov' || type === 'trak' || type === 'mdia') walk(p + 8, Math.min(p + size, end));
        else if (type === 'hdlr' && p + 20 <= end) {
          kinds.push(String.fromCharCode(buf[p + 16], buf[p + 17], buf[p + 18], buf[p + 19]));
        }
        p += size;
      }
    };
    walk(0, buf.length);
    return kinds;
  } catch {
    return [];
  }
}

/**
 * Make every segment present its streams in the same order before concatenating.
 *
 * Chrome's MP4 muxer does NOT emit a stable track order across MediaRecorder
 * instances — measured on the same stream, one segment comes out [video, audio]
 * and the next [audio, video]. The concat demuxer matches streams by INDEX, so a
 * reordered segment feeds its audio packets into the output's video track: the
 * result is a file whose duration is wildly wrong and whose picture stops after
 * the first segment, with ffmpeg still exiting 0.
 *
 * Sources in this app are single-track by construction, so this normally finds
 * nothing to do and costs one 64 KB read per segment. It exists because the
 * failure it prevents is silent corruption, which is exactly what must never
 * happen quietly.
 */
async function alignTrackOrder(ff, segBlobs, ext, job) {
  if (ext !== 'mp4' || segBlobs.length < 2) return segBlobs;
  const orders = await Promise.all(segBlobs.map(mp4TrackOrder));
  const key = (o) => o.join(',');
  const first = key(orders[0]);
  if (orders.every((o) => key(o) === first)) return segBlobs; // already consistent
  // Only segments that are both A/V and out of canonical order need rewriting.
  const canonical = ['vide', 'soun'];
  const out = segBlobs.slice();
  for (let i = 0; i < segBlobs.length; i += 1) {
    const o = orders[i];
    if (key(o) === key(canonical) || !o.includes('vide') || !o.includes('soun')) continue;
    const inName = `${job}_fix${i}.${ext}`;
    const outName = `${job}_fixed${i}.${ext}`;
    try {
      await ff.writeFile(inName, await blobBytes(segBlobs[i]));
      await runExec(ff, ['-y', '-i', inName, '-map', '0:v:0', '-map', '0:a:0', '-c', 'copy', outName]);
      const data = await ff.readFile(outName);
      if (data && data.length) out[i] = new Blob([data], { type: 'video/mp4' });
    } catch {
      // Leave it as-is; concat may still cope, and a bad render falls back to
      // shipping raw segments rather than losing anything.
    } finally {
      await cleanupFiles(ff, [inName, outName]);
    }
  }
  return out;
}

/**
 * Render segments into ONE editor-friendly file, losslessly (stream copy).
 *
 * This replaces what used to be two passes — a concat followed by a separate
 * "normalize" remux — with a single invocation. Two passes rewrote every byte
 * twice and doubled peak memory for no benefit.
 *
 * Flags:
 *   probesize/analyzeduration
 *                       MediaRecorder emits a fragmented MP4 whose moov carries
 *                       no sample table, so stream detection has to read into
 *                       the fragments; the defaults can give up too early.
 *   +genpts / avoid_negative_ts
 *                       belt-and-braces against inputs that report no duration,
 *                       so concat offsets are derived from real packet times.
 *   +faststart          moves moov to the front; MediaRecorder's native output
 *                       is a fragmented MP4 that DaVinci Resolve and many other
 *                       NLEs refuse to import.
 *
 * @param {Blob[]} segBlobs one blob per segment, in capture order
 * @returns {Promise<Blob>}
 */
async function renderSegments(segBlobs, ext, onProgress, opts = {}) {
  if (!segBlobs.length) throw new Error(t('export.noFootage'));
  // Output bound for a re-mux (muxVideoWithAudios) rather than for the user: the
  // mux applies faststart itself, so a single segment needs no pass at all here.
  const { forMux = false, noMount = false } = opts;
  if (forMux && segBlobs.length === 1) return segBlobs[0];
  const ff = await getFFmpeg(onProgress);
  const job = `c${jobSeq++}`;
  const mime = ext === 'mp4' ? 'video/mp4' : ext === 'webm' ? 'video/webm' : segBlobs[0].type || '';
  const out = `${job}_out.${ext}`;
  const listName = `${job}_list.txt`;
  const mountPoint = `/${job}_in`;
  const names = segBlobs.map((_, i) => `${String(i).padStart(3, '0')}.${ext}`);

  // Concat matches streams by index, so every input must agree on track order.
  const blobs = await alignTrackOrder(ff, segBlobs, ext, job);

  // Prefer the zero-copy mount; fall back to copying into MEMFS if it isn't
  // available (or fails), so this path is never worse than a plain writeFile.
  let mounted = false;
  if (!noMount) {
    try {
      mounted = await mountBlobs(ff, mountPoint, names.map((name, i) => ({ name, blob: blobs[i] })));
    } catch {
      mounted = false;
    }
  }

  const paths = names.map((n) => (mounted ? `${mountPoint}/${n}` : `${job}_${n}`));
  const written = [];

  const cleanup = async () => {
    if (mounted) await unmountBlobs(ff, mountPoint);
    await cleanupFiles(ff, written);
    written.length = 0;
  };

  if (!mounted) {
    // An unreadable segment is data loss, not a nuisance: fail loudly and let
    // the caller decide (renderTakeFiles ships the raw segments instead).
    for (let i = 0; i < blobs.length; i += 1) {
      try {
        await ff.writeFile(paths[i], await blobBytes(blobs[i]));
      } catch (e) {
        await cleanup();
        throw new Error(
          t('export.segmentRead', {
            index: i + 1, total: blobs.length, size: formatBytes(blobs[i].size), reason: e.message || e,
          })
        );
      }
      written.push(paths[i]);
    }
  }

  const args = ['-y', '-analyzeduration', '200M', '-probesize', '200M'];
  if (paths.length > 1) {
    // Absolute paths so the list file's own location never matters.
    const list = paths.map((p) => `file '${p.startsWith('/') ? p : `/${p}`}'`).join('\n');
    await ff.writeFile(listName, new TextEncoder().encode(list));
    written.push(listName);
    args.push('-fflags', '+genpts', '-f', 'concat', '-safe', '0', '-i', listName);
  } else {
    // Single input: keep the simplest possible command. This is the auto-export
    // path, which has always worked — don't perturb it with concat machinery.
    args.push('-i', paths[0]);
  }
  args.push('-map', '0', '-c', 'copy');
  if (paths.length > 1) args.push('-avoid_negative_ts', 'make_zero');
  if (ext === 'mp4' && !forMux) args.push('-movflags', '+faststart');
  args.push(out);

  let data;
  try {
    await runExec(ff, args);
    // Release the inputs BEFORE reading the output back: on the MEMFS path both
    // the whole input set and the whole output sit in the same 2 GB heap.
    await cleanup();
    data = await ff.readFile(out);
  } finally {
    await cleanup();
    await cleanupFiles(ff, [out]);
  }
  if (!data || !data.length) throw new Error(t('export.ffmpegEmpty'));
  return new Blob([data], { type: mime });
}

/**
 * renderSegments, but never let the zero-copy input path be the reason an export
 * fails: if a mounted render errors, retry it once copying through MEMFS. That
 * makes WORKERFS a pure optimization — strictly no worse than not having it.
 */
async function renderWithFallback(segBlobs, ext, onProgress, opts = {}) {
  try {
    return await renderSegments(segBlobs, ext, onProgress, opts);
  } catch (e) {
    if (opts.noMount || workerFsAvailable() !== true) throw e;
    return renderSegments(segBlobs, ext, onProgress, { ...opts, noMount: true });
  }
}

async function cleanupFiles(ff, names) {
  for (const f of names) {
    try {
      await ff.deleteFile(f);
    } catch {
      /* already gone */
    }
  }
}

/* ------------------------------------------------------------------ */
/* Splitting oversized takes into parts                                */
/* ------------------------------------------------------------------ */

// How many bytes of source footage one ffmpeg render may consume.
//
// MEMFS keeps file data in the worker's JS heap (measured: 2.5 GB of inputs
// writes fine), so this is not a hard wasm limit — it is a budget. Peak cost of
// one render is inputs + output + the single ArrayBuffer readFile() hands back,
// and a multi-hour take would push that past what a browser tab can be relied on
// to allocate. Splitting keeps every render bounded regardless of session
// length, and a part that still fails falls back to raw segments, so erring
// slightly large costs speed, never footage.
const PART_BUDGET_MEMFS = 1024 * 1024 * 1024;
// WORKERFS reads inputs straight out of the Blobs, so only the output has to be
// held — the input half of the peak disappears.
const PART_BUDGET_WORKERFS = 1536 * 1024 * 1024;

/**
 * The per-part budget. Loads ffmpeg (which every caller needs anyway) so the
 * zero-copy capability is known before deciding how to split.
 */
async function partBudget() {
  if (workerFsAvailable() === null) {
    try {
      await getFFmpeg();
      await probeWorkerFs();
    } catch {
      /* fall through to the conservative budget */
    }
  }
  return workerFsAvailable() === true ? PART_BUDGET_WORKERFS : PART_BUDGET_MEMFS;
}

/** One-shot mount of an empty set, purely to learn whether WORKERFS works. */
async function probeWorkerFs() {
  const ff = await getFFmpeg();
  const mp = `/probe${jobSeq++}`;
  const ok = await mountBlobs(ff, mp, [{ name: 'p', blob: new Blob([new Uint8Array(1)]) }]);
  if (ok) await unmountBlobs(ff, mp);
}

/**
 * Group segments into renderable parts, never splitting a segment. Segment
 * boundaries are the only points where a clean container break exists: each
 * segment is a complete, independently-playable MediaRecorder file, so a part
 * built from whole segments is always valid — and, if rendering fails, its
 * segments can still be shipped raw.
 */
function planParts(segs, budget) {
  const parts = [];
  let current = [];
  let size = 0;
  for (const s of segs) {
    if (current.length && size + s.blob.size > budget) {
      parts.push(current);
      current = [];
      size = 0;
    }
    current.push(s);
    size += s.blob.size;
  }
  if (current.length) parts.push(current);
  return parts;
}

const totalBytes = (segs) => segs.reduce((n, s) => n + s.blob.size, 0);

/** Rough wall-clock span of some segments, from their share of the take. */
function approxDuration(segs, allSegs, durationMs) {
  const all = totalBytes(allSegs);
  if (!all || !durationMs) return '';
  return formatDuration((totalBytes(segs) / all) * durationMs);
}

/**
 * Render a whole take into one or more output files.
 *
 * Under the budget this produces exactly one file named `<label>.<ext>` — the
 * unchanged behaviour for every ordinary recording. Over it, the take is split
 * into `<label>-partNN.<ext>` plus a `<label>-parts.txt` ffmpeg concat list so
 * the parts can be rejoined losslessly offline.
 *
 * If a part fails to render, its segments are emitted raw instead of dropped:
 * each is a self-contained MediaRecorder file and plays as-is, it simply isn't
 * faststart-flattened. Every such degradation is reported, never swallowed.
 *
 * @returns {Promise<{ files: {name,blob}[], degraded: string[], partial: boolean, partialReason: string }>}
 */
export async function renderTakeFiles(source, opts = {}) {
  const { onProgress, onStatus } = opts;
  const { segs, ext, partial, partialReason } = await segmentList(source, 0, opts);
  if (!segs.length) throw new Error(t('export.noReadableTrack', { name: sourceLabel(source) }));

  const base = safeName(source.label);
  const degraded = [];
  const files = [];
  const budget = await partBudget();
  const parts = totalBytes(segs) <= budget ? [segs] : planParts(segs, budget);
  const multi = parts.length > 1;

  if (multi) {
    notify(
      message('export.splitParts', { name: sourceLabel(source), size: formatBytes(totalBytes(segs)), count: parts.length }),
      'info'
    );
  }

  for (let i = 0; i < parts.length; i += 1) {
    const part = parts[i];
    const tag = multi ? `-part${String(i + 1).padStart(2, '0')}` : '';
    if (onStatus) {
      onStatus(multi ? message('export.renderPart', { name: sourceLabel(source), index: i + 1, total: parts.length }) : message('export.renderTrack', { name: sourceLabel(source) }));
    }
    try {
      const blob = await renderWithFallback(part.map((s) => s.blob), ext, onProgress);
      files.push({ name: `${base}${tag}.${ext}`, blob });
    } catch (e) {
      // Preserve the footage even though we can't repackage it.
      const span = approxDuration(part, segs, source.rec.durationMs);
      degraded.push(
        t('export.rawSegments', {
          name: sourceLabel(source),
          part: tag ? t('export.partName', { part: String(i + 1) }) : '',
          span: span ? ` (~${span})` : '',
          reason: e.message || e,
        })
      );
      part.forEach((s, j) => {
        files.push({ name: `${base}${tag}-raw${String(j + 1).padStart(2, '0')}.${ext}`, blob: s.blob });
      });
    }
  }

  if (multi) {
    const list = files
      .filter((f) => f.name.startsWith(`${base}-part`))
      .map((f) => `file '${f.name}'`)
      .join('\n');
    files.push({
      name: `${base}-parts.txt`,
      blob: new Blob(
        [`# ${t('export.rejoin')}\n# ffmpeg -f concat -safe 0 -i "${base}-parts.txt" -c copy "${base}.${ext}"\n${list}\n`],
        { type: 'text/plain' }
      ),
    });
  }

  return { files, degraded, partial, partialReason };
}

/**
 * Reassemble the segments of a recording with seg# in (sinceSeg, maxSeg] into one
 * Blob. `sinceSeg` lets periodic auto-export grab only footage recorded since the
 * previous tick; `maxSeg` excludes the still-active (unfinalized) segment so the
 * high-water mark never advances past a segment that's still being written.
 * @returns {Promise<{ blob: Blob, ext: string, uptoSeg: number, partial: boolean } | null>}
 */
export async function getRecordingBlobSince(source, sinceSeg = 0, opts = {}) {
  const { onProgress } = opts;
  const { segs, ext, partial, partialReason } = await segmentList(source, sinceSeg, opts);
  if (!segs.length) return null;
  const uptoSeg = segs[segs.length - 1].seg;
  const blob = await renderWithFallback(segs.map((s) => s.blob), ext, onProgress, opts);
  return { blob, ext, uptoSeg, partial, partialReason };
}

/**
 * Reassemble a source's full recording into one Blob.
 * @returns {Promise<{ blob: Blob, ext: string, partial: boolean } | null>}
 */
export async function getRecordingBlob(source, onProgress, opts = {}) {
  const res = await getRecordingBlobSince(source, 0, { onProgress, ...opts });
  if (!res) return null;
  return { blob: res.blob, ext: res.ext, partial: res.partial, partialReason: res.partialReason };
}

/** Resolve a recording; throws a clear error if nothing is readable. */
async function resolveRecording(source, onProgress, opts = {}) {
  let res;
  try {
    res = await getRecordingBlob(source, onProgress, opts);
  } catch (e) {
    throw new Error(`${sourceLabel(source)}: ${e.message || t('export.couldNotRead')}`);
  }
  if (!res || !res.blob.size) throw new Error(t('export.noReadableTrack', { name: sourceLabel(source) }));
  return res;
}

/* ------------------------------------------------------------------ */
/* Crash recovery — export/discard a recording left in IndexedDB       */
/* ------------------------------------------------------------------ */

/** Reassemble + download a recovered recording (from its IDB metadata). */
export async function exportRecovered(meta) {
  const pseudo = {
    id: meta.sourceId,
    _recKey: meta.sourceId, // recovery metadata is already keyed by take
    mediaKind: meta.mediaKind,
    label: meta.label || 'recovered',
    labelKey: meta.labelKey || (!meta.label ? 'source.recovered' : null),
    rec: { status: 'stopped', mimeType: meta.mimeType, ext: meta.ext, durationMs: 0 },
  };
  setFF({ status: 'running', progress: 0, message: message('export.recovering', { name: sourceLabel(pseudo) }) });
  try {
    const res = await renderTakeFiles(pseudo, {
      onProgress: (p) => setFF({ progress: p }),
      onStatus: (m) => setFF({ message: m }),
    });
    for (const f of res.files) {
      await saveFile(f.blob, f.name.replace(/(\.[^.]+)$/, '-recovered$1'));
    }
    const bad = res.degraded.length || res.partial;
    setFF({
      status: bad ? 'error' : 'ready',
      progress: 1,
      message: bad
        ? message('export.recoveryProblems', { reason: [res.partialReason, ...res.degraded].filter(Boolean).join('; ') })
        : message('export.recoveredFiles', { count: res.files.length }),
    });
  } catch (e) {
    setFF({ status: 'error', message: message('export.failedReason', { reason: e.message || String(e) }) });
    throw e;
  }
}

export async function discardRecovered(sourceId) {
  await markDiscarded(sourceId);
  try {
    await purgeRecording(sourceId);
  } catch {
    /* purgeOrphans() finishes deleting the marked take on the next load */
  }
}

/* ------------------------------------------------------------------ */
/* Export all — independent files (audio as MP3)                      */
/* ------------------------------------------------------------------ */

/**
 * Save a set of files as one zip, or individually when a zip cannot represent
 * them. The zip writer is uint32-based (no ZIP64), so past 4 GiB it would emit
 * an archive that unpacks to garbage — saving the files separately is both
 * correct and, at that size, the better outcome anyway.
 */
async function saveBundle(files, zipName) {
  const cap = zipCapacity(files);
  if (cap.ok) {
    const zip = await makeZip(files);
    await saveFile(zip, zipName);
    return;
  }
  notify(
    message('export.bundleTooLarge', { size: formatBytes(cap.total), reason: cap.reason, count: files.length }),
    'warn'
  );
  for (let i = 0; i < files.length; i += 1) {
    setFF({ progress: (i + 1) / files.length, message: message('export.saving', { index: i + 1, total: files.length, name: files[i].name }) });
    await saveFile(files[i].blob, files[i].name);
  }
}

export async function exportAll() {
  const sources = [...state.videoSources, ...state.audioSources].filter(hasRecording);
  if (!sources.length) return { count: 0 };
  const advancedMode = state.advancedMode;

  setFF({ status: 'running', progress: 0, message: message('export.prepareAll') });
  const used = new Set();
  const files = [];
  const failed = [];
  const degraded = [];
  const uniqueName = (name) => {
    if (!used.has(name)) {
      used.add(name);
      return name;
    }
    const m = /^(.*?)(\.[^.]+)$/.exec(name) || [null, name, ''];
    let n = 2;
    let candidate = `${m[1]}-${n}${m[2]}`;
    while (used.has(candidate)) candidate = `${m[1]}-${(n += 1)}${m[2]}`;
    used.add(candidate);
    return candidate;
  };

  try {
    for (let i = 0; i < sources.length; i += 1) {
      const src = sources[i];
      setFF({ progress: 0, message: message('export.prepareIndexed', { index: i + 1, total: sources.length, name: sourceLabel(src) }) });
      try {
        if (src.mediaKind === 'audio') {
          const res = await resolveRecording(src, (p) => setFF({ progress: p }));
          if (res.partialReason) degraded.push(`${src.label}: ${res.partialReason}`);
          const a = await audioToMp3OrOriginal(res.blob, res.ext, (p) => setFF({ progress: p }));
          if (a.reason) degraded.push(`${src.label}: ${a.reason}`);
          files.push({ name: uniqueName(`${safeName(src.label)}.${a.ext}`), blob: a.blob });
          continue;
        }

        const speed = advancedMode ? timelapseSpeed(src) : 1;
        if (speed !== 1) {
          // A time-lapse re-encode shrinks the output enormously, so it stays a
          // single file; the input still goes in as one rendered blob.
          setFF({ progress: 0, message: message('export.renderTimelapse', { name: sourceLabel(src) }) });
          const res = await resolveRecording(src, (p) => setFF({ progress: p }), { forMux: true });
          if (res.partialReason) degraded.push(`${src.label}: ${res.partialReason}`);
          const out = await muxVideoWithAudios(res, [], { speed }, (p) => setFF({ progress: p }));
          files.push({ name: uniqueName(`${safeName(src.label)}.${out.ext}`), blob: out.blob });
          continue;
        }

        const res = await renderTakeFiles(src, {
          onProgress: (p) => setFF({ progress: p }),
          onStatus: (m) => setFF({ progress: 0, message: m }),
        });
        if (res.partialReason) degraded.push(`${src.label}: ${res.partialReason}`);
        degraded.push(...res.degraded);
        for (const f of res.files) files.push({ name: uniqueName(f.name), blob: f.blob });
      } catch (e) {
        failed.push(`${src.label} (${e.message || e})`);
      }
    }

    if (!files.length) throw new Error(t('export.noTracks'));

    setFF({ status: 'running', progress: 1, message: message('export.packageZip') });
    const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
    await saveBundle(files, `capture-${stamp}.zip`);

    finishNotice(message('export.bundleDone', { count: files.length }), failed, degraded);
  } catch (e) {
    setFF({ status: 'error', message: message('export.failedReason', { reason: e.message || String(e) }) });
    throw e;
  }
  return { count: files.length };
}

function finishNotice(base, failed, degraded = []) {
  const bad = failed.length || degraded.length;
  setFF({
    status: bad ? 'error' : 'ready',
    progress: 1,
    message: message('export.result', {
      summary: base,
      problems: degraded.length ? message('export.resultProblems', { reason: degraded.join('; ') }) : '',
      failed: failed.length ? message('export.resultFailed', { tracks: failed.join(', ') }) : '',
    }),
  });
  if (failed.length) {
    notify(message('export.failedTracks', { tracks: failed.join(', ') }), 'error', { sound: true });
  } else if (degraded.length) {
    notify(message('export.finishedWithProblems', { reason: degraded.join('; ') }), 'warn', { sound: true });
  }
}

/* ------------------------------------------------------------------ */
/* Muxing one video with N audio tracks (resolved {blob, ext} inputs) */
/* ------------------------------------------------------------------ */

// Chain atempo filters (each kept within 0.5–2.0) to reach an arbitrary factor.
function atempoChain(speed) {
  let s = speed;
  const parts = [];
  while (s > 2) { parts.push('atempo=2.0'); s /= 2; }
  while (s < 0.5) { parts.push('atempo=0.5'); s /= 0.5; }
  parts.push(`atempo=${s.toFixed(6)}`);
  return parts.join(',');
}

/**
 * Mux a video with 0..N audio tracks. When opts.speed != 1 the clip is
 * time-lapsed: video timestamps are scaled (setpts) and audio is sped to match
 * (atempo) — this requires a re-encode, so output is MP4 (H.264/AAC).
 */
async function muxVideoWithAudios(videoRes, audioResList, opts = {}, onProgress) {
  const ff = await getFFmpeg(onProgress);
  const speed = opts.speed && opts.speed > 0 ? opts.speed : 1;
  const timelapse = speed !== 1;

  const outExt = timelapse ? 'mp4' : videoRes.ext === 'mp4' ? 'mp4' : 'webm';
  const audioCodec = outExt === 'mp4' ? 'aac' : 'libopus';
  const outMime = outExt === 'mp4' ? 'video/mp4' : 'video/webm';

  const job = `j${jobSeq++}`;
  const vName = `${job}_video.${videoRes.ext}`;
  await ff.writeFile(vName, await blobBytes(videoRes.blob));

  const aNames = [];
  for (let i = 0; i < audioResList.length; i += 1) {
    const n = `${job}_audio${i}.${audioResList[i].ext}`;
    await ff.writeFile(n, await blobBytes(audioResList[i].blob));
    aNames.push(n);
  }

  const out = `${job}_output.${outExt}`;
  const args = ['-y', '-i', vName];
  for (const n of aNames) args.push('-i', n);

  // Build the filter graph + maps.
  // For time-lapse, decimate to a normal output frame rate (fps filter) so the
  // encoder only processes ~duration*FPS frames instead of every source frame —
  // without this, setpts keeps all frames and a long clip takes forever.
  const fc = [];
  if (timelapse) fc.push(`[0:v]setpts=PTS/${speed},fps=${TIMELAPSE_FPS}[v]`);

  let amap = null;
  if (aNames.length === 1) {
    if (timelapse) {
      fc.push(`[1:a]${atempoChain(speed)}[a]`);
      amap = '[a]';
    } else {
      amap = '1:a:0';
    }
  } else if (aNames.length > 1) {
    const inputs = aNames.map((_, i) => `[${i + 1}:a]`).join('');
    fc.push(`${inputs}amix=inputs=${aNames.length}:normalize=0[am]`);
    if (timelapse) {
      fc.push(`[am]${atempoChain(speed)}[a]`);
      amap = '[a]';
    } else {
      amap = '[am]';
    }
  }

  if (fc.length) args.push('-filter_complex', fc.join(';'));
  args.push('-map', timelapse ? '[v]' : '0:v:0');
  if (amap) args.push('-map', amap);
  if (timelapse) args.push('-c:v', 'libx264', '-preset', 'ultrafast', '-pix_fmt', 'yuv420p');
  else args.push('-c:v', 'copy');
  if (amap) args.push('-c:a', audioCodec);
  // Flatten to a faststart (moov-at-front) MP4 so editors like DaVinci Resolve
  // accept it — MediaRecorder's native output is a fragmented MP4 they reject.
  if (outExt === 'mp4') args.push('-movflags', '+faststart');
  args.push(out);

  let data;
  try {
    await runExec(ff, args);
    data = await ff.readFile(out);
  } finally {
    for (const f of [vName, ...aNames, out]) {
      try {
        await ff.deleteFile(f);
      } catch {
        /* ignore */
      }
    }
  }
  return { blob: new Blob([data], { type: outMime }), ext: outExt };
}

/* ------------------------------------------------------------------ */
/* Time-lapse speed factor for a video source                         */
/* ------------------------------------------------------------------ */

const TL_UNIT = { sec: 1, min: 60, hour: 3600 };

/** Compute the export speed-up factor for a source (1 = none). */
export function timelapseSpeed(source, durationMsOverride) {
  const tl = source.timelapse;
  if (!tl || tl.mode === 'off') return 1;
  if (tl.mode === 'static') {
    const from = (tl.fromVal || 0) * TL_UNIT[tl.fromUnit];
    const to = (tl.toVal || 0) * TL_UNIT[tl.toUnit];
    return from > 0 && to > 0 && from / to > 0 ? from / to : 1;
  }
  if (tl.mode === 'dynamic') {
    const target = (tl.targetVal || 0) * TL_UNIT[tl.targetUnit];
    const durSec = ((durationMsOverride ?? source.rec.durationMs) || 0) / 1000;
    return target > 0 && durSec > 0 && durSec / target > 0 ? durSec / target : 1;
  }
  return 1;
}

/** Transcode an audio blob to MP3 (libmp3lame). */
export async function audioToMp3(blob, ext, onProgress) {
  const ff = await getFFmpeg(onProgress);
  const job = `j${jobSeq++}`;
  const inName = `${job}_in.${ext}`;
  const outName = `${job}_out.mp3`;
  await ff.writeFile(inName, await blobBytes(blob));
  let data;
  try {
    await runExec(ff, ['-y', '-i', inName, '-vn', '-c:a', 'libmp3lame', '-q:a', '2', outName]);
    data = await ff.readFile(outName);
  } finally {
    for (const f of [inName, outName]) {
      try {
        await ff.deleteFile(f);
      } catch {
        /* ignore */
      }
    }
  }
  if (!data || !data.length) throw new Error(t('export.mp3Empty'));
  return new Blob([data], { type: 'audio/mpeg' });
}

/**
 * Convert audio to MP3, but never let a stuck/failed ffmpeg leave the audio
 * un-exportable: on any failure, fall back to the original recording (the same
 * container crash-recovery hands back). Returns { blob, ext }.
 */
export async function audioToMp3OrOriginal(blob, ext, onProgress) {
  try {
    const mp3 = await audioToMp3(blob, ext, onProgress);
    return { blob: mp3, ext: 'mp3', reason: '' };
  } catch (e) {
    const reason = t('export.mp3Fallback', { reason: e.message || e, ext });
    notify(`${reason}.`, 'warn');
    return { blob, ext, reason };
  }
}

/* ------------------------------------------------------------------ */
/* Single export — one video + all audio                              */
/* ------------------------------------------------------------------ */

/**
 * Guard the muxing export modes against takes that cannot be assembled into one
 * file. Single/Merge mux video and audio into a single output, so they cannot be
 * split into parts the way "Export all" can — better to say so plainly than to
 * fail deep inside ffmpeg.
 */
async function assertMuxable(source) {
  const { segs } = await segmentList(source, 0);
  const total = totalBytes(segs);
  if (total > (await partBudget())) {
    throw new Error(
      t('export.tooLargeToMux', { name: sourceLabel(source), size: formatBytes(total) })
    );
  }
}

export async function singleExport() {
  const videos = state.videoSources.filter(hasRecording);
  if (videos.length !== 1) throw new Error(t('export.singleNeedsOne'));
  const video = videos[0];
  const advancedMode = state.advancedMode;

  setFF({ status: 'running', progress: 0, message: message('export.reassembling') });
  try {
    await assertMuxable(video);
    const videoRes = await resolveRecording(video, (p) => setFF({ progress: p }), { forMux: true });
    const audioResList = [];
    const failed = [];
    const degraded = [];
    if (videoRes.partialReason) degraded.push(`${sourceLabel(video)}: ${videoRes.partialReason}`);
    for (const a of state.audioSources.filter(hasRecording)) {
      try {
        const res = await resolveRecording(a, (p) => setFF({ progress: p }), { forMux: true });
        if (res.partialReason) degraded.push(`${sourceLabel(a)}: ${res.partialReason}`);
        audioResList.push(res);
      } catch (e) {
        failed.push(`${sourceLabel(a)} (${e.message || e})`);
      }
    }
    const speed = advancedMode ? timelapseSpeed(video) : 1;
    setFF({ progress: 0, message: speed !== 1 ? message('export.muxingSpeed') : message('export.muxing') });
    const out = await muxVideoWithAudios(videoRes, audioResList, { speed }, (p) => setFF({ progress: p }));
    const suffix = speed !== 1 ? 'timelapse' : 'mixed';
    await saveFile(out.blob, `${safeName(video.label)}-${suffix}.${out.ext}`);
    finishNotice(message('export.combinedDone'), failed, degraded);
  } catch (e) {
    setFF({ status: 'error', message: message('export.failedReason', { reason: e.message || String(e) }) });
    throw e;
  }
}

/* ------------------------------------------------------------------ */
/* Merge export — per-video linked or assigned audio                   */
/* ------------------------------------------------------------------ */

export function mergeAudioTracks(videoId, advancedMode) {
  if (!advancedMode) {
    const audio = linkedAudioForVideo(videoId);
    return audio && hasRecording(audio) ? [audio] : [];
  }
  return (state.mergeAssignments[videoId] || [])
    .map((id) => state.audioSources.find((audio) => audio.id === id))
    .filter((audio) => audio && hasRecording(audio));
}

export async function mergeExport() {
  const videos = state.videoSources.filter(hasRecording);
  if (!videos.length) throw new Error(t('export.noVideo'));
  const advancedMode = state.advancedMode;

  setFF({ status: 'running', progress: 0, message: message('export.startMerge') });
  try {
    const used = new Set();
    const fileKey = (name) => advancedMode ? name : name.toLowerCase();
    const files = [];
    const failed = [];
    const degraded = [];

    for (let i = 0; i < videos.length; i += 1) {
      const video = videos[i];
      setFF({ progress: 0, message: message('export.merging', { index: i + 1, total: videos.length, name: sourceLabel(video) }) });
      let videoRes;
      try {
        await assertMuxable(video);
        videoRes = await resolveRecording(video, (p) => setFF({ progress: p }), { forMux: true });
      } catch (e) {
        failed.push(`${sourceLabel(video)} (${e.message || e})`);
        continue;
      }
      if (videoRes.partialReason) degraded.push(`${sourceLabel(video)}: ${videoRes.partialReason}`);

      const audioResList = [];
      for (const a of mergeAudioTracks(video.id, advancedMode)) {
        try {
          const res = await resolveRecording(a, (p) => setFF({ progress: p }), { forMux: true });
          if (res.partialReason) degraded.push(`${sourceLabel(a)}: ${res.partialReason}`);
          audioResList.push(res);
        } catch (e) {
          failed.push(`${sourceLabel(a)} (${e.message || e})`);
        }
      }

      const speed = advancedMode ? timelapseSpeed(video) : 1;
      const out = await muxVideoWithAudios(videoRes, audioResList, { speed }, (p) => setFF({ progress: p }));
      const base = advancedMode ? `${safeName(video.label)}-merged` : recordingFileStem(sourceLabel(video));
      let name = `${base}.${out.ext}`;
      let n = 2;
      while (used.has(fileKey(name))) {
        const suffix = advancedMode ? `-${n}` : ` (${n})`;
        name = `${base}${suffix}.${out.ext}`;
        n += 1;
      }
      used.add(fileKey(name));
      files.push({ name, blob: out.blob });
    }

    if (!files.length) throw new Error(t('export.noReadableVideo'));

    if (files.length === 1) {
      await saveFile(files[0].blob, files[0].name);
    } else {
      setFF({ progress: 1, message: message('export.packageZip') });
      const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
      await saveBundle(files, `capture-merged-${stamp}.zip`);
    }
    finishNotice(message('export.mergeDone', { count: files.length }), failed, degraded);
  } catch (e) {
    setFF({ status: 'error', message: message('export.failedReason', { reason: e.message || String(e) }) });
    throw e;
  }
}
