// Per-source recording via MediaRecorder. Each source records independently.
// Chunks are streamed to IndexedDB as they arrive so long sessions survive blob
// eviction and tab crashes (see util/idb.js).

import { message, sourceLabel } from './i18n.js';
import { formatBytes } from './util/format.js';
import { state, update, notify } from './state.js';
import { extFromMime } from './util/format.js';
import { addChunk, putMeta, markDiscarded, purgeRecording, idbAvailable } from './util/idb.js';
import { createScaledVideoInput } from './videoRecording.js';

// Identifies this page session (for crash-recovery housekeeping).
export const SESSION_ID = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

// Preference order: MP4 (H.264/AAC) where supported, else WebM.
const VIDEO_MIMES = [
  'video/mp4;codecs=avc1.42E01E,mp4a.40.2',
  'video/mp4;codecs=avc1.4d401f,mp4a.40.2',
  'video/mp4;codecs=h264',
  'video/mp4',
  'video/webm;codecs=vp9,opus',
  'video/webm;codecs=vp8,opus',
  'video/webm',
];

const AUDIO_MIMES = [
  'audio/mp4;codecs=mp4a.40.2',
  'audio/mp4',
  'audio/webm;codecs=opus',
  'audio/webm',
];

export function pickMime(mediaKind) {
  const list = mediaKind === 'video' ? VIDEO_MIMES : AUDIO_MIMES;
  if (!('MediaRecorder' in window)) return '';
  for (const m of list) {
    try {
      if (MediaRecorder.isTypeSupported(m)) return m;
    } catch {
      /* ignore */
    }
  }
  return '';
}

export function freshRec() {
  return {
    status: 'idle', // idle | recording | paused | stopped
    baseMs: 0, // cumulative time from prior segments (periodic auto-export)
    accumulatedMs: 0,
    resumedAt: 0,
    durationMs: 0,
    bitrate: 0, // chosen at Start and kept for every segment of this take
    blob: null,
    mimeType: '',
    ext: '',
    videoSize: null,
    size: 0,
    hasData: false, // any captured data exists (durable in IDB)
    bytes: 0, // total captured bytes across segments
    segments: 0, // number of segments started
    errored: false, // a MediaRecorder error occurred (data preserved)
  };
}

/**
 * The IndexedDB key for a source's CURRENT take. Every Start allocates a new
 * one, so takes never share storage (see the key note in util/idb.js).
 */
export function recKey(source) {
  return source._recKey || source.id;
}

/** Persist/refresh a source's recording metadata for export + crash recovery. */
function saveMeta(source, active) {
  if (!idbAvailable()) return;
  putMeta({
    sourceId: recKey(source),
    srcId: source.id,
    take: source._take || 1,
    startedAt: source._takeStartedAt || Date.now(),
    discarded: false,
    sessionId: SESSION_ID,
    label: source.label,
    labelKey: source.labelKey,
    mediaKind: source.mediaKind,
    kind: source.kind,
    mimeType: source.rec.mimeType,
    ext: source.rec.ext,
    segments: source.rec.segments,
    bytes: source.rec.bytes,
    active,
  }).catch(() => {});
}

// How long a "recording" source may go without delivering a byte before the UI
// calls it out. Every clock in this app is derived from performance.now(), so
// without a data-derived signal a completely dead recorder looks perfectly
// healthy — which is exactly how a long session can be lost.
//
// Comfortably above the real delivery cadence: Chrome's MP4 muxer ignores the
// timeslice and emits roughly every 5 seconds, so anything tighter would blink
// this warning at a perfectly healthy recording.
export const NO_DATA_MS = 20000;

/** True when a source claims to be recording but has delivered nothing lately. */
export function captureLooksDead(source) {
  if (source.rec.status !== 'recording') return false;
  return performance.now() - (source._lastDataAt || 0) > NO_DATA_MS;
}

/** Live elapsed recording time in ms (cumulative across rolled segments). */
export function elapsedMs(source) {
  const r = source.rec;
  if (r.status === 'recording') return r.baseMs + r.accumulatedMs + (performance.now() - r.resumedAt);
  if (r.status === 'paused') return r.baseMs + r.accumulatedMs;
  if (r.status === 'stopped') return r.durationMs;
  return 0;
}

// When IDB is unavailable or a write fails, finalized segments are kept here so
// export can still reassemble them from memory. This is a lifeboat, not a
// storage tier: it is capped, because an unbounded in-memory buffer on a long
// session takes the whole tab down and loses everything — the exact opposite of
// what it exists to prevent.
const MEM_FALLBACK_LIMIT = 512 * 1024 * 1024;

function memFallbackBytes(source) {
  let n = 0;
  for (const g of source._memSegments || []) for (const b of g.blobs) n += b.size;
  return n;
}

function pushMemSegment(source, seg, chunks) {
  if (!source._memSegments) source._memSegments = [];
  source._memSegments.push({ seg, blobs: chunks.slice() });
  if (memFallbackBytes(source) < MEM_FALLBACK_LIMIT) return;
  // Stop deliberately and loudly rather than growing until the tab dies.
  source._memFull = true;
  notify(
    message('recorder.memoryFull', { name: sourceLabel(source), size: formatBytes(MEM_FALLBACK_LIMIT) }),
    'error',
    { sound: true }
  );
  stopRecording(source);
}

const usingMemoryFallback = (source) => !idbAvailable() || source._idbFailed;

function closeRecordingInput(source) {
  source._recordingInput?.close?.();
  source._recordingInput = null;
}

function prepareRecordingInput(source) {
  if (source._applyingVideoConstraints) return false;
  if (source.mediaKind !== 'video') return true;
  const track = source.stream.getVideoTracks()[0];
  if (!track) return true;
  source.settings = track.getSettings();
  if (!source.targetH) return true;
  const size = source._nativeFrame;
  if (state.lowHardware && source.tabCapture?.height && source.tabCapture.height <= source.targetH &&
      size && size.width === source.settings.width && size.height === source.settings.height &&
      size.height <= source.targetH && (!source.targetFps || source.settings.frameRate <= source.targetFps)) {
    source._recordingInput = { stream: source.stream, size };
    return true;
  }
  try {
    const input = createScaledVideoInput(track, source.settings, source.targetW, source.targetH, (reason) => {
      if (source._recordingInput !== input) return;
      source.rec.errored = true;
      notify(message('recorder.resizeFailed', { name: sourceLabel(source), reason }), 'error', { sound: true });
      stopRecording(source);
    });
    source._recordingInput = input;
  } catch (error) {
    notify(message('recorder.startFailed', { name: sourceLabel(source), reason: error.message }), 'error', { sound: true });
    return false;
  }
  return true;
}

/** Create a MediaRecorder and begin a fresh recording segment. */
function beginSegment(source, baseMs) {
  const prev = source.rec || freshRec();
  const stream = source._recordingInput?.stream || source.stream;
  const mime = pickMime(source.mediaKind);
  const opts = {};
  if (mime) opts.mimeType = mime;
  if (prev.bitrate) {
    if (source.mediaKind === 'video') opts.videoBitsPerSecond = prev.bitrate;
    else opts.audioBitsPerSecond = prev.bitrate;
  }

  let mr;
  try {
    mr = new MediaRecorder(stream, opts);
  } catch {
    try {
      mr = new MediaRecorder(stream);
    } catch (e) {
      console.error('MediaRecorder failed', e);
      return false;
    }
  }

  const seg = (source._seg || 0) + 1;
  source._seg = seg;
  const chunks = [];
  const key = recKey(source); // pinned: a late write can never target another take
  source._mr = mr;
  source._chunks = chunks;
  // Carry the take's cumulative capture evidence across the roll. Resetting it
  // (as a bare freshRec() would) makes hasRecording() briefly false after every
  // roll, which silently drops the track from "Export all", and makes the byte
  // counters useless as a health signal.
  source.rec = freshRec();
  source.rec.bitrate = prev.bitrate;
  source.rec.bytes = prev.bytes;
  source.rec.hasData = prev.hasData;
  source.rec.errored = prev.errored;
  source.rec.baseMs = baseMs || 0;
  source.rec.segments = seg;
  source.rec.mimeType = mr.mimeType || mime || '';
  source.rec.ext = extFromMime(source.rec.mimeType);
  source.rec.videoSize = source._recordingInput?.size ?? null;
  source.rec.status = 'recording';
  source.rec.resumedAt = performance.now();
  source._lastDataAt = performance.now();
  source._segStartedAt = performance.now();
  source._segHasData = false; // armed for the first-data watchdog (recordWatch.js)
  saveMeta(source, true);

  mr.ondataavailable = (e) => {
    if (!e.data || !e.data.size) return;
    chunks.push(e.data);
    source.rec.bytes += e.data.size;
    source.rec.hasData = true;
    source._lastDataAt = performance.now();
    source._segHasData = true;
    source._deadRestarts = 0; // this recorder is demonstrably alive
    source._stallProbed = false; // re-arm the stall watchdog's flush probe
    if (source.stalled || source.captureDead) {
      source.stalled = false;
      source.captureDead = false;
      update();
    }
    if (idbAvailable() && !source._idbFailed) {
      addChunk(key, seg, e.data).catch(() => {
        if (!source._idbFailed) {
          source._idbFailed = true;
          notify(message('recorder.memoryFallback', { name: sourceLabel(source) }), 'warn', { sound: true });
        }
      });
    }
  };
  mr.onstop = () => {
    const type = source.rec.mimeType || (chunks[0] && chunks[0].type) || '';
    source.rec.blob = new Blob(chunks, { type });
    source.rec.size = source.rec.blob.size;
    source.rec.status = 'stopped';
    closeRecordingInput(source);
    if (usingMemoryFallback(source)) pushMemSegment(source, seg, chunks);
    saveMeta(source, false);
    if (source._onStop) {
      const cb = source._onStop;
      source._onStop = null;
      cb();
    }
    update();
  };
  mr.onerror = () => {
    source.rec.errored = true;
    notify(message('recorder.error', { name: sourceLabel(source) }), 'error', { sound: true });
    try {
      if (source._mr && source._mr.state !== 'inactive') source._mr.stop();
    } catch {
      /* ignore */
    }
  };

  try {
    mr.start(1000); // gather data in 1s chunks
  } catch (e) {
    console.error('MediaRecorder.start failed', e);
    source.rec.status = 'stopped';
    notify(message('recorder.startFailed', { name: sourceLabel(source), reason: e.message || e }), 'error', { sound: true });
    return false;
  }
  return true;
}

/**
 * Begin a new take. Capture starts SYNCHRONOUSLY: the previous take's data is
 * left in place under its own key and purged in the background. Awaiting a
 * delete here (as this used to) meant Start could sit behind a multi-gigabyte
 * cursor delete after a long session, and a straggling write from the old take
 * — addChunk is fire-and-forget — could land after the delete and be read back
 * as part of the new take, prepending a stale ftyp/moov to segment 1.
 */
export function startRecording(source) {
  if (source.streamEnded) return;
  const st = source.rec.status;
  if (st === 'recording' || st === 'paused') return;
  if (!prepareRecordingInput(source)) return;

  const prevKey = source._recKey;
  source._take = (source._take || 0) + 1;
  source._recKey = `${source.id}#${source._take}`;
  source._takeStartedAt = Date.now();
  source._seg = 0;
  source._memSegments = [];
  source._idbFailed = false;
  source._periodicSeg = 0; // high-water mark of segments already auto-exported
  source._stopRequested = false;
  source._deadRestarts = 0;
  source.captureDead = false;
  source.rec = freshRec(); // a NEW take genuinely starts from zero
  source.rec.bitrate = state.advancedMode ? source.bitrate : 0;

  if (!beginSegment(source, 0)) {
    closeRecordingInput(source);
    return;
  }
  update();

  // Retire the previous take: flag it first (so a crash mid-purge leaves a row
  // recovery skips and a later session finishes), then purge in the background.
  if (prevKey && idbAvailable()) {
    markDiscarded(prevKey)
      .then(() => purgeRecording(prevKey))
      .catch(() => {
        /* purgeOrphans() retries on the next load */
      });
  }
}

/**
 * Replace a MediaRecorder that started but never produced data, keeping the
 * take's cumulative clock. Chrome can hand back a recorder that reports
 * "recording" on a live, unmuted track yet never fires ondataavailable —
 * recreating it is the only recovery that does not need a fresh capture.
 */
export function restartSegment(source) {
  if (source.rec.status !== 'recording') return false;
  const base = elapsedMs(source);
  const old = source._mr;
  if (old) {
    // Keep ondataavailable (any late chunk still belongs to its own segment),
    // but drop onstop so it can't finalize the source out from under us.
    old.onstop = null;
    try {
      if (old.state !== 'inactive') old.stop();
    } catch {
      /* ignore */
    }
  }
  const ok = beginSegment(source, base);
  if (!ok) {
    closeRecordingInput(source);
    source.rec.status = 'stopped';
    source.rec.durationMs = base;
    saveMeta(source, false);
  }
  update();
  return ok;
}

/**
 * Resume recording into a NEW segment of the same source (same IDB sourceId,
 * preserved cumulative time) without clearing prior segments. Used after a
 * dropped source is re-captured, so the export spans before + after the gap.
 */
export function continueRecording(source) {
  if (source.streamEnded) return false;
  if (source.rec.status === 'recording' || source.rec.status === 'paused') return false;
  if (!prepareRecordingInput(source)) return false;
  const base = source.rec.durationMs || source.rec.baseMs || 0;
  source._stopRequested = false;
  if (beginSegment(source, base)) {
    update();
    return true;
  }
  closeRecordingInput(source);
  return false;
}

/**
 * Finalize the current segment into a playable clip and immediately continue
 * recording a new segment on the same live stream (periodic export + auto-roll).
 * Resolves { blob, ext, seg } for the just-finalized clip, or null if not recording.
 */
export function rollSegment(source) {
  return new Promise((resolve) => {
    const r = source.rec;
    if (r.status !== 'recording' || source._rolling) {
      resolve(null);
      return;
    }
    source._rolling = true;
    const mr = source._mr;
    const chunks = source._chunks || [];
    const mime = r.mimeType;
    const ext = r.ext;
    const seg = source._seg;
    r.accumulatedMs += performance.now() - r.resumedAt;
    const newBase = r.baseMs + r.accumulatedMs;

    mr.onstop = () => {
      const blob = new Blob(chunks, { type: mime || (chunks[0] && chunks[0].type) || '' });
      if (usingMemoryFallback(source)) pushMemSegment(source, seg, chunks);
      if (source._stopRequested) {
        // The user hit Stop inside the roll's stop→onstop window. Finalize
        // instead of restarting, or the source silently resumes recording and
        // the next Start early-returns as "already recording".
        source.rec.blob = blob;
        source.rec.size = blob.size;
        source.rec.durationMs = newBase;
        source.rec.status = 'stopped';
        closeRecordingInput(source);
        saveMeta(source, false);
        if (source._onStop) {
          const cb = source._onStop;
          source._onStop = null;
          cb();
        }
      } else if (!beginSegment(source, newBase)) {
        closeRecordingInput(source);
        source.rec.status = 'stopped';
        source.rec.durationMs = newBase;
        saveMeta(source, false);
      }
      source._rolling = false;
      update();
      resolve(blob && blob.size ? { blob, ext, seg } : null);
    };
    try {
      mr.stop();
    } catch {
      source._rolling = false;
      resolve(null);
    }
  });
}

export function pauseRecording(source) {
  if (source.rec.status !== 'recording') return;
  try {
    source._mr.pause();
  } catch {
    /* ignore */
  }
  source.rec.accumulatedMs += performance.now() - source.rec.resumedAt;
  source.rec.status = 'paused';
  update();
}

export function resumeRecording(source) {
  if (source.rec.status !== 'paused') return;
  try {
    source._mr.resume();
  } catch {
    /* ignore */
  }
  source.rec.resumedAt = performance.now();
  source.rec.status = 'recording';
  update();
}

/** Stop and finalize. Resolves once the blob is ready. */
export function stopRecording(source) {
  if (source._stopPromise) return source._stopPromise;
  const r = source.rec;
  if (r.status !== 'recording' && r.status !== 'paused') return Promise.resolve();
  const stopped = new Promise((resolve) => {
    // Claim the stop before touching the recorder: a roll may already be in its
    // stop→onstop window, and its handler has to know not to restart capture.
    source._stopRequested = true;
    source._onStop = resolve;
    // A roll in flight has already banked the elapsed time and will set
    // durationMs from its own newBase — re-accumulating here would double it.
    if (source._rolling) return;
    if (r.status === 'recording') r.accumulatedMs += performance.now() - r.resumedAt;
    r.durationMs = r.baseMs + r.accumulatedMs;
    try {
      source._mr.stop();
    } catch {
      source._onStop = null;
      resolve();
    }
  });
  source._stopPromise = stopped;
  stopped.then(() => { source._stopPromise = null; });
  return stopped;
}

export function togglePause(source) {
  if (source.rec.status === 'recording') pauseRecording(source);
  else if (source.rec.status === 'paused') resumeRecording(source);
}
