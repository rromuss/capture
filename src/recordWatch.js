// Always-on recording resilience: bound segment length (durable checkpoints +
// bounded memory), verify that each recorder is actually producing data, and
// surface tracks that silently stop.
//
// The core assumption this file exists to defend against: a MediaRecorder that
// reports "recording" on a live, unmuted track is NOT proof of capture. Chrome
// can hand back a recorder that never fires ondataavailable, and every clock in
// the UI is driven by performance.now(), so nothing else in the app can tell.

import { state, update, notify } from './state.js';
import { rollSegment, restartSegment, stopRecording } from './recorder.js';
import { recaptureSource } from './sources.js';

const SEGMENT_MS = 5 * 60 * 1000; // auto-roll a fresh segment every 5 min
const HIDDEN_FACTOR = 3; // hidden tabs deliver data in delayed bursts

// Thresholds are deliberately generous, and deliberately ASYMMETRIC.
//
// Chrome's MP4 muxer ignores the timeslice passed to start(): measured, it
// delivers roughly every 5 seconds (and the first chunk is a tiny init fragment)
// where WebM honours a 1s timeslice exactly. A big display, a slow encode or a
// busy machine stretches that further. So "no data for a few seconds" is normal,
// not a fault.
//
// The costs of being wrong are wildly unequal: waiting too long to notice a dead
// recorder loses those seconds, whereas restarting a HEALTHY recorder repeatedly
// would shred a good recording. Everything destructive therefore waits much
// longer than everything advisory.
const STALL_MS = 30000; // advisory: flag the track as stalled (non-destructive)
const FIRST_DATA_PROBE_MS = 15000; // advisory: force one flush
const FIRST_DATA_FAIL_MS = 45000; // destructive: recreate the MediaRecorder
const MAX_DEAD_RESTARTS = 2; // then escalate to re-capturing the stream
const DEAD_RETRY_BACKOFF_MS = 60000; // between escalated retries of a screen capture

function segmentElapsed(source) {
  const r = source.rec;
  if (r.status !== 'recording') return 0;
  return r.accumulatedMs + (performance.now() - r.resumedAt);
}

const allSources = () => [...state.videoSources, ...state.audioSources];
const hidden = () => document.visibilityState !== 'visible';
const scaled = (ms) => (hidden() ? ms * HIDDEN_FACTOR : ms);

function liveTrack(source) {
  const stream = source.stream;
  if (!stream) return null;
  const tracks = source.mediaKind === 'video' ? stream.getVideoTracks() : stream.getAudioTracks();
  return tracks[0] || null;
}

/**
 * Chrome applies "intensive throttling" to a hidden tab's timers — clamping
 * setInterval to roughly once a minute after ~5 minutes in the background. That
 * would let segment rolls drift and leave the watchdogs sampling far too rarely
 * to notice a dead recorder. Dedicated workers are exempt, so the tick comes
 * from one (built inline; no extra file, still a plain static site).
 */
function makeTicker(onTick, periodMs) {
  try {
    const src = `setInterval(() => postMessage(0), ${periodMs});`;
    const url = URL.createObjectURL(new Blob([src], { type: 'text/javascript' }));
    const worker = new Worker(url);
    // Revoke only once the worker is demonstrably running: new Worker() fetches
    // the URL asynchronously, so revoking immediately can race the fetch.
    worker.onmessage = (e) => {
      if (url) URL.revokeObjectURL(url);
      worker.onmessage = onTick;
      onTick(e);
    };
    return worker;
  } catch {
    setInterval(onTick, periodMs); // no workers available — accept the throttling
    return null;
  }
}

/** Recreate a recorder that started but never delivered a byte. */
function reviveDeadRecorder(source) {
  if (source._reviving) return;
  source._deadRestarts = (source._deadRestarts || 0) + 1;

  if (source._deadRestarts <= MAX_DEAD_RESTARTS) {
    notify(`${source.label} was not capturing — restarting its recorder.`, 'error', { sound: true });
    restartSegment(source); // re-arms _segStartedAt / _segHasData
    return;
  }

  // Repeated failures mean the capture, not the recorder, is the problem.
  source.captureDead = true;
  source._reviving = true;

  if (source.kind === 'camera' || source.kind === 'mic') {
    // getUserMedia can be re-run without a user gesture. Finalize the current
    // segment first so continueRecording() picks up on the new stream preserving
    // cumulative time — that is what _droppedWhileRecording drives in sources.js.
    notify(`${source.label} stopped capturing — reconnecting the device.`, 'error', { sound: true });
    source._droppedWhileRecording = true;
    stopRecording(source)
      .then(() => recaptureSource(source))
      .catch(() => {
        source._droppedWhileRecording = false;
        notify(`Could not reconnect ${source.label}. Re-add it from the toolbar.`, 'error', { sound: true });
      })
      .finally(() => {
        source._reviving = false;
        source._deadRestarts = 0; // a fresh stream gets a fresh budget
        update();
      });
    return;
  }

  // getDisplayMedia needs a user gesture, so it cannot be re-run from here — the
  // inspector's "Re-capture source" button is the escalation path. Keep trying
  // in the background in case the source recovers on its own, but back off so we
  // aren't restarting and re-alerting on every tick.
  notify(
    `${source.label} stopped capturing. Open its settings and re-capture the source.`,
    'error',
    { sound: true }
  );
  restartSegment(source);
  setTimeout(() => {
    source._reviving = false;
    source._deadRestarts = MAX_DEAD_RESTARTS; // the next failure re-alerts, no sooner
  }, DEAD_RETRY_BACKOFF_MS);
  update();
}

export function startRecordWatch() {
  // Auto-roll long segments so no single MediaRecorder run / chunk array grows
  // unbounded; each roll leaves a finalized, durable segment in IndexedDB.
  makeTicker(() => {
    for (const s of allSources()) {
      if (s.rec.status === 'recording' && !s._rolling && segmentElapsed(s) >= SEGMENT_MS) {
        rollSegment(s); // blob discarded — data is already persisted
      }
    }
  }, 5000);

  // On returning to the foreground, give a grace period so the accumulated
  // hidden gap isn't mistaken for a stall.
  let visibleSince = performance.now();
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return;
    visibleSince = performance.now();
    const now = performance.now();
    for (const s of allSources()) if (s.rec.status === 'recording') s._lastDataAt = now;
  });

  // Liveness watchdog. Runs while hidden too (with scaled thresholds): a
  // recording that dies in a background tab is exactly the case that must not go
  // unnoticed, and the track 'mute'/'ended' handlers in sources.js only catch
  // the subset of failures where the track itself reports a problem.
  makeTicker(() => {
    const now = performance.now();
    let changed = false;

    for (const s of allSources()) {
      if (s.rec.status !== 'recording') continue;

      // (1) Never delivered anything since this segment started.
      if (!s._segHasData) {
        const age = now - (s._segStartedAt || now);
        if (age > scaled(FIRST_DATA_FAIL_MS)) {
          reviveDeadRecorder(s);
          continue;
        }
        if (age > scaled(FIRST_DATA_PROBE_MS) && !s._firstDataProbed) {
          s._firstDataProbed = true;
          try { s._mr && s._mr.requestData(); } catch { /* ignore */ }
        }
        continue;
      }
      s._firstDataProbed = false;

      // (2) Was delivering, then stopped.
      if (s.stalled) continue;
      const threshold = scaled(STALL_MS);
      if (now - visibleSince <= threshold) continue; // still inside the foreground grace
      const since = now - (s._lastDataAt || now);
      if (since <= threshold) continue;

      // First over-threshold sighting: force a flush and wait one more tick to
      // distinguish "buffered but delayed" from a genuine stall.
      if (!s._stallProbed) {
        s._stallProbed = true;
        try { s._mr && s._mr.requestData(); } catch { /* ignore */ }
        continue;
      }

      // Still no data. Flag it regardless of how the track looks — a live,
      // unmuted track that has gone quiet is precisely the failure that used to
      // slip through, and the track state only tells us how to word it.
      const track = liveTrack(s);
      const unhealthy = !track || track.muted || track.readyState !== 'live';
      s.stalled = true;
      changed = true;
      notify(
        unhealthy
          ? `${s.label} stopped producing data — it may be muted or disconnected.`
          : `${s.label} stopped producing data even though its source looks live.`,
        'warn',
        { sound: true }
      );
    }

    if (changed) update();
  }, 1000);
}
