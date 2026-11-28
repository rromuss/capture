// Lazy loader for the locally-vendored ffmpeg.wasm (single-thread core).
import { t } from '../i18n.js';
//
// The single-thread @ffmpeg/core does NOT require SharedArrayBuffer, so this
// works on any plain static host (no COOP/COEP headers needed) — it just must
// be served over http(s), not file://.
//
// We load the UMD build via <script> tags from the same origin so webpack's
// automatic publicPath resolves the worker chunk (814.ffmpeg.js) correctly.

let ff = null;
let loading = null;

// Hard ceilings so a wedged worker or a stalled wasm fetch can never leave an
// export "Converting…" forever — they become a bounded, catchable failure
// instead (callers fall back to the original recording).
const LOAD_TIMEOUT_MS = 90 * 1000; // generous: the core wasm is ~32 MB
// A single ffmpeg run is bounded by SILENCE, not wall clock: a lossless remux of
// a multi-hour recording legitimately takes far longer than any fixed budget, so
// a wall-clock cap would terminate the worker (destroying MEMFS) mid-export.
// ffmpeg emits progress/log lines continuously while it is alive, so "no output
// for this long" is the accurate liveness signal.
const EXEC_SILENCE_MS = 120 * 1000; // no progress/log output at all
const EXEC_CEILING_MS = 60 * 60 * 1000; // absolute backstop

// Ring buffer of the most recent ffmpeg log lines. ffmpeg reports WHY it failed
// on stderr; without this, a non-zero exit is an unactionable number.
const LOG_LIMIT = 60;
let logLines = [];

// Version/config chatter that would otherwise crowd the real message out of the
// tail. ffmpeg prints ~15 of these before it ever reaches the actual error.
const NOISE = /^\s*(lib(av|sw)\w+|configuration:|built with|ffmpeg version|\s*Copyright)/;

/**
 * The most useful `n` ffmpeg log lines as a single string: genuine diagnostics
 * if there are any, falling back to the raw tail.
 */
export function ffLogTail(n = 6) {
  const useful = logLines.filter((l) => l && !NOISE.test(l));
  const pick = (useful.length ? useful : logLines).slice(-n);
  return pick.map((l) => l.trim()).filter(Boolean).join(' | ');
}

function withTimeout(promise, ms, message) {
  let timer;
  const watchdog = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error(message)), ms);
  });
  return Promise.race([promise, watchdog]).finally(() => clearTimeout(timer));
}

/**
 * Race a promise against a deadline that `instance` can push back by emitting
 * progress/log events — so a slow-but-alive ffmpeg is never killed, while a
 * genuinely wedged worker still fails in bounded time.
 */
function withSilenceTimeout(instance, promise, silenceMs, ceilingMs) {
  let timer;
  let ceiling;
  let settled = false;
  const watchdog = new Promise((_, reject) => {
    const fail = (why) => {
      if (settled) return;
      settled = true;
      const error = new Error(t('ffmpeg.timeout', { reason: why }));
      error.name = 'TimeoutError';
      reject(error);
    };
    const arm = () => {
      clearTimeout(timer);
      timer = setTimeout(() => fail(t('ffmpeg.silent')), silenceMs);
    };
    instance.__onAlive = arm;
    arm();
    ceiling = setTimeout(() => fail(t('ffmpeg.runtimeLimit')), ceilingMs);
  });
  return Promise.race([promise, watchdog]).finally(() => {
    settled = true;
    instance.__onAlive = null;
    clearTimeout(timer);
    clearTimeout(ceiling);
  });
}

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[data-ff="${src}"]`);
    if (existing) {
      if (existing.dataset.loaded) resolve();
      else existing.addEventListener('load', () => resolve());
      return;
    }
    const s = document.createElement('script');
    s.src = src;
    s.async = true;
    s.dataset.ff = src;
    s.addEventListener('load', () => {
      s.dataset.loaded = '1';
      resolve();
    });
    s.addEventListener('error', () => reject(new Error(t('ffmpeg.loadFailed', { source: src }))));
    document.head.appendChild(s);
  });
}

/**
 * Resolve (loading if needed) the FFmpeg instance.
 * @param {(p:number)=>void} [onProgress] receives 0..1 during exec()
 */
export async function getFFmpeg(onProgress) {
  if (ff) {
    ff.__onProgress = onProgress || null;
    return ff;
  }
  if (loading) {
    if (onProgress) loading.then((f) => (f.__onProgress = onProgress));
    return loading;
  }

  loading = (async () => {
    // Resolve the vendor dir relative to THIS module (…/src/export/ffmpeg.js),
    // not document.baseURI — the app is served from /app/ but vendor/ lives at
    // the site root, so a baseURI-relative path 404s ("Failed to load ffmpeg").
    const base = new URL('../../vendor/ffmpeg/', import.meta.url).href;
    await loadScript(`${base}ffmpeg.js`);

    if (!window.FFmpegWASM || !window.FFmpegWASM.FFmpeg) {
      throw new Error(t('ffmpeg.wasmFailed'));
    }
    const { FFmpeg } = window.FFmpegWASM;
    const instance = new FFmpeg();
    instance.__onProgress = onProgress || null;
    instance.on('progress', ({ progress }) => {
      if (instance.__onAlive) instance.__onAlive();
      if (instance.__onProgress) {
        instance.__onProgress(Math.max(0, Math.min(1, progress)));
      }
    });
    instance.on('log', ({ message }) => {
      if (instance.__onAlive) instance.__onAlive();
      if (typeof message !== 'string' || !message) return;
      logLines.push(message);
      if (logLines.length > LOG_LIMIT) logLines.shift();
    });

    await withTimeout(
      instance.load({
        coreURL: `${base}core/ffmpeg-core.js`,
        wasmURL: `${base}core/ffmpeg-core.wasm`,
      }),
      LOAD_TIMEOUT_MS,
      t('ffmpeg.wasmTimeout')
    );
    ff = instance;
    return ff;
  })();

  try {
    return await loading;
  } catch (e) {
    loading = null;
    throw e;
  }
}

/**
 * Run one ffmpeg command, bounded by a silence watchdog. If it hangs (a wedged
 * worker), the instance is torn down so the next call starts fresh, and the
 * caller gets a rejection instead of a promise that never settles.
 *
 * exec() RESOLVES with ffmpeg's exit code — it does not reject on failure. A
 * non-zero code means the muxer gave up partway, and whatever it had flushed is
 * still sitting in the output file. Reading that file without checking the code
 * is how a failed export becomes a silently truncated video, so a non-zero exit
 * is converted into a real error carrying ffmpeg's own explanation.
 */
export async function runExec(instance, args, opts = {}) {
  const { silenceMs = EXEC_SILENCE_MS, ceilingMs = EXEC_CEILING_MS } = opts;
  logLines = []; // so the tail belongs to THIS run
  // Suppress the version banner centrally: it is pure noise that would otherwise
  // be the only thing left in the tail when a run fails.
  const full = args[0] === '-hide_banner' ? args : ['-hide_banner', ...args];
  let code;
  try {
    code = await withSilenceTimeout(instance, instance.exec(full), silenceMs, ceilingMs);
  } catch (e) {
    if (e.name === 'TimeoutError' || /timed out/.test(e.message || '')) resetFFmpeg();
    throw e;
  }
  if (code !== 0) {
    throw new Error(t('ffmpeg.exit', { code, reason: ffLogTail(6) || t('ffmpeg.noOutput') }));
  }
  return code;
}

/** Tear down the (possibly wedged) ffmpeg worker so the next op reloads clean. */
export function resetFFmpeg() {
  const inst = ff;
  ff = null;
  loading = null;
  if (inst) inst.__onAlive = null;
  if (inst) {
    try {
      inst.terminate();
    } catch {
      /* ignore */
    }
  }
}

export function isFFmpegLoaded() {
  return !!ff;
}

/* ------------------------------------------------------------------ */
/* WORKERFS — zero-copy Blob inputs                                    */
/* ------------------------------------------------------------------ */

// The core's linear memory is capped at 2 GB and MEMFS lives inside it, so
// writeFile()ing a recording in costs that recording's full size out of the same
// budget the output has to come from. WORKERFS instead exposes Blobs directly to
// ffmpeg (read through FileReaderSync in the worker), so inputs cost ~nothing —
// which roughly doubles how much footage one render can handle. It is compiled
// into the vendored core, but treat it as best-effort: every caller must be able
// to fall back to MEMFS.
let workerFsSupported = null;

/**
 * Expose blobs as read-only files under `mountPoint`.
 * @param {{name: string, blob: Blob}[]} entries
 * @returns {Promise<boolean>} false if WORKERFS is unavailable — use MEMFS
 */
export async function mountBlobs(instance, mountPoint, entries) {
  if (workerFsSupported === false) return false;
  try {
    try {
      await instance.createDir(mountPoint);
    } catch {
      /* already exists */
    }
    const blobs = entries.map((e) => ({ name: e.name, data: e.blob }));
    const ok = await instance.mount('WORKERFS', { blobs }, mountPoint);
    workerFsSupported = ok !== false;
    return workerFsSupported;
  } catch {
    workerFsSupported = false;
    return false;
  }
}

export async function unmountBlobs(instance, mountPoint) {
  try {
    await instance.unmount(mountPoint);
  } catch {
    /* nothing mounted */
  }
  try {
    await instance.deleteDir(mountPoint);
  } catch {
    /* best effort */
  }
}

/** Whether the zero-copy input path is known to work (null = not yet tried). */
export const workerFsAvailable = () => workerFsSupported;
