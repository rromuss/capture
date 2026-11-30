// Acquiring and managing capture sources (cameras, screens, mics, desktop audio).

import { message, sourceLabel, t } from './i18n.js';
import { state, update, notify } from './state.js';
import { uid } from './util/dom.js';
import { trackName } from './util/format.js';
import { freshRec, stopRecording, continueRecording } from './recorder.js';
import { sampleVideoSize } from './videoRecording.js';
import { attachMeter, detachMeter, getAudioContext } from './audioMeter.js';
import { purgeRecording } from './util/idb.js';
import { getSourcePrefs, sourceKey, clearStoredHotkey } from './settings.js';
import { sameBinding } from './util/hotkey.js';

/* ------------------------------------------------------------------ */
/* Devices                                                            */
/* ------------------------------------------------------------------ */

export async function listDevices() {
  try {
    const devices = await navigator.mediaDevices.enumerateDevices();
    return {
      cameras: devices.filter((d) => d.kind === 'videoinput'),
      mics: devices.filter((d) => d.kind === 'audioinput'),
    };
  } catch {
    return { cameras: [], mics: [] };
  }
}

export async function refreshDevices() {
  const devices = await listDevices();
  update((s) => {
    s.devices = devices;
  });
}

/* ------------------------------------------------------------------ */
/* Source registration                                                */
/* ------------------------------------------------------------------ */

function trackSettings(track) {
  return track && track.getSettings ? track.getSettings() : {};
}

/** Restore saved preferences (label/bitrate/mirror/targets/time-lapse) in-memory. */
function applyStoredPrefs(source) {
  const p = getSourcePrefs(source);
  if (!p) return;
  if (!source.tabTitle && typeof p.label === 'string' && p.label && !p.labelKey) {
    source.label = p.label;
    source.labelKey = null;
  }
  if (typeof p.bitrate === 'number') source.bitrate = p.bitrate;
  if (source.mediaKind === 'video') {
    if (typeof p.mirror === 'boolean') source.mirror = p.mirror;
    if (p.targetW) source.targetW = p.targetW;
    if (p.targetH) source.targetH = p.targetH;
    if (p.targetFps) source.targetFps = p.targetFps;
    if (p.timelapse) source.timelapse = { ...source.timelapse, ...p.timelapse };
    // Only restore the hotkey if no live stream already owns that chord.
    if (p.hotkey && typeof p.hotkey === 'object' &&
        !state.videoSources.some((v) => sameBinding(v.hotkey, p.hotkey))) {
      source.hotkey = p.hotkey;
    }
  }
}

/**
 * Bind a speaker hotkey to a single stream: clears the same chord from every
 * other live stream and from stored prefs, so one keybind maps to one stream.
 * Pass `null` to clear the binding.
 */
export function assignHotkey(source, binding) {
  update((s) => {
    if (binding) {
      for (const v of s.videoSources) {
        if (v !== source && sameBinding(v.hotkey, binding)) v.hotkey = null;
      }
    }
    source.hotkey = binding || null;
  });
  if (binding) clearStoredHotkey(binding, sourceKey(source));
}

/** Re-apply saved hardware constraints (resolution/fps, mic processing) async. */
function restoreHardware(source) {
  const p = getSourcePrefs(source);
  if (!p) return;
  if (source.mediaKind === 'video' && (source.targetW || source.targetH || source.targetFps)) {
    applyVideoConstraints(source).catch(() => {});
  } else if (source.mediaKind === 'audio' && source.kind === 'mic' && p.audio) {
    const a = {};
    for (const k of ['echoCancellation', 'noiseSuppression', 'autoGainControl']) {
      if (typeof p.audio[k] === 'boolean') a[k] = p.audio[k];
    }
    if (Object.keys(a).length) applyAudioConstraints(source, a).catch(() => {});
  }
}

/** Wire ended/mute/unmute listeners so drops and silences are surfaced. */
function attachTrackListeners(source, track) {
  if (!track) return;
  track.addEventListener('ended', () => onTrackEnded(source));
  track.addEventListener('mute', () => {
    source.muted = true;
    notify(message('capture.muted', { name: sourceLabel(source) }), 'warn', { sound: true });
    update();
  });
  track.addEventListener('unmute', () => {
    source.muted = false;
    update();
  });
}

function registerVideoSource({ stream, kind, label, labelKey, deviceId, tabTitle, tabCapture }) {
  const track = stream.getVideoTracks()[0];
  const source = {
    id: uid('vid'),
    mediaKind: 'video',
    kind, // 'camera' | 'display'
    label: label || (track && track.label) || (kind === 'camera' ? 'Camera' : 'Display'),
    labelKey: labelKey ?? (label || track?.label ? null : `source.${kind}`),
    tabTitle,
    tabCapture,
    stream,
    deviceId: deviceId || (trackSettings(track).deviceId ?? null),
    settings: trackSettings(track),
    bitrate: 0,
    mirror: kind === 'camera',
    // User-chosen targets (so the inspector reflects the choice, not the
    // browser's actual negotiated settings which often differ).
    targetW: 0,
    targetH: 0,
    targetFps: 0,
    // Per-stream time-lapse (applied at export):
    //  off | static (constant speed from from→to) | dynamic (fit to length)
    timelapse: {
      mode: 'off',
      fromVal: 1, fromUnit: 'hour',
      toVal: 1, toUnit: 'min',
      targetVal: 30, targetUnit: 'sec',
    },
    // Keyboard shortcut that jumps this stream into speaker view (null = none).
    hotkey: null,
    streamEnded: false,
    muted: false,
    stalled: false,
    rec: freshRec(),
  };
  applyStoredPrefs(source);
  if (tabCapture?.lowDefaults) {
    source.targetW = 854;
    source.targetH = 480;
    source.targetFps = 30;
  }
  attachTrackListeners(source, track);
  update((s) => {
    s.videoSources.push(source);
    if (!s.selectedId) s.selectedId = source.id;
    if (!s.speakerMainId) s.speakerMainId = source.id;
  });
  refreshDevices();
  if (tabCapture?.lowDefaults) void applyVideoConstraints(source);
  else restoreHardware(source);
  return source;
}

function registerAudioSource({ stream, kind, label, labelKey, deviceId, tabTitle, linkedVideoId }) {
  const track = stream.getAudioTracks()[0];
  const source = {
    id: uid('aud'),
    mediaKind: 'audio',
    kind, // 'mic' | 'desktop'
    label: label || (track && track.label) || (kind === 'mic' ? 'Microphone' : 'Desktop audio'),
    labelKey: labelKey ?? (label || track?.label ? null : kind === 'mic' ? 'source.microphone' : 'source.desktop'),
    tabTitle,
    linkedVideoId,
    stream,
    deviceId: deviceId || (trackSettings(track).deviceId ?? null),
    settings: trackSettings(track),
    bitrate: 0,
    streamEnded: false,
    muted: false,
    stalled: false,
    rec: freshRec(),
  };
  applyStoredPrefs(source);
  attachMeter(source);
  attachTrackListeners(source, track);
  update((s) => {
    s.audioSources.push(source);
    if (linkedVideoId) s.mergeAssignments[linkedVideoId] = [source.id];
    if (!s.selectedId) s.selectedId = source.id;
  });
  refreshDevices();
  restoreHardware(source);
  return source;
}

function onTrackEnded(source) {
  source.streamEnded = true;
  const wasActive = source.rec.status === 'recording' || source.rec.status === 'paused';
  source._droppedWhileRecording = wasActive;
  if (wasActive) stopRecording(source); // finalize & preserve what we have
  notify(
    message(wasActive ? 'capture.endedActive' : 'capture.ended', { name: sourceLabel(source) }),
    'warn',
    { sound: wasActive }
  );
  update();
}

/**
 * Re-acquire a dropped source (needs a user gesture for getDisplayMedia). Swaps
 * the new live stream into the SAME source; if it was recording when it dropped,
 * recording continues as a new segment so the export spans the gap.
 */
export async function recaptureSource(source) {
  let stream;
  if (source.mediaKind === 'video') {
    if (source.kind === 'display') {
      const cap = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: false });
      stream = new MediaStream(cap.getVideoTracks());
    } else {
      const video = { width: { ideal: 1280 }, height: { ideal: 720 }, aspectRatio: { ideal: 16 / 9 } };
      if (source.deviceId) video.deviceId = { exact: source.deviceId };
      stream = await navigator.mediaDevices.getUserMedia({ video, audio: false });
    }
  } else if (source.kind === 'desktop') {
    const cap = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true });
    const audioTracks = cap.getAudioTracks();
    cap.getVideoTracks().forEach((t) => t.stop());
    if (!audioTracks.length) throw new Error(t('capture.noAudio'));
    stream = new MediaStream(audioTracks);
  } else {
    const audio = source.deviceId ? { deviceId: { exact: source.deviceId } } : true;
    stream = await navigator.mediaDevices.getUserMedia({ audio, video: false });
  }

  detachMeter(source);
  if (source.tabCapture) {
    source.tabCapture.access?.release();
    source.tabCapture = null;
  }
  source.stream.getTracks().forEach((t) => t.stop());
  source.stream = stream;
  source.streamEnded = false;
  source.muted = false;
  source.stalled = false;
  const track =
    source.mediaKind === 'video' ? stream.getVideoTracks()[0] : stream.getAudioTracks()[0];
  source.settings = trackSettings(track);
  if (source.mediaKind === 'audio') attachMeter(source);
  attachTrackListeners(source, track);
  if (source.mediaKind === 'video' && (source.targetH || source.targetW || source.targetFps)) {
    await applyVideoConstraints(source);
  }

  if (source._droppedWhileRecording) {
    source._droppedWhileRecording = false;
    continueRecording(source); // resume into a new segment, same recording
  }
  update();
  return source;
}

/* ------------------------------------------------------------------ */
/* Add sources                                                        */
/* ------------------------------------------------------------------ */

export async function addCamera(deviceId) {
  // Bias toward a landscape capture so cameras don't default to a portrait mode.
  const video = { width: { ideal: 1280 }, height: { ideal: 720 }, aspectRatio: { ideal: 16 / 9 } };
  if (deviceId) video.deviceId = { exact: deviceId };
  const stream = await navigator.mediaDevices.getUserMedia({ video, audio: false });
  return registerVideoSource({ stream, kind: 'camera', deviceId });
}

/**
 * Register a single screen-capture session as a video source plus, when the
 * user enabled "Share audio", an independent desktop-audio track. Both come
 * from ONE getDisplayMedia call so they share a single capture session — this
 * avoids a second concurrent screen share, which on many systems tears down the
 * first capture (ending its track and stopping the recording).
 */
function registerDisplayCapture(captured, videoLabel, videoLabelKey, tabTitle, linkTracks = false, tabCapture) {
  const videoTracks = captured.getVideoTracks();
  const videoSource = registerVideoSource({
    stream: new MediaStream(videoTracks),
    kind: 'display',
    label: tabTitle ? trackName(t('source.namedVideo', { title: tabTitle })) : videoLabel,
    labelKey: tabTitle ? null : videoLabelKey,
    tabTitle, tabCapture,
  });
  const audioTracks = captured.getAudioTracks();
  if (audioTracks.length) {
    registerAudioSource({
      stream: new MediaStream(audioTracks),
      kind: 'desktop',
      label: tabTitle ? trackName(t('source.namedAudio', { title: tabTitle })) : 'Desktop audio',
      labelKey: tabTitle ? null : trackSettings(videoTracks[0]).displaySurface === 'browser' ? 'source.tabAudio' : 'source.desktop',
      tabTitle,
      linkedVideoId: linkTracks ? videoSource.id : undefined,
    });
  } else {
    notify(message('capture.shareAudio'), 'warn');
  }
  return videoSource;
}

function captureTabStream(streamId, height, fps, audio = true) {
  const tab = { chromeMediaSource: 'tab', chromeMediaSourceId: streamId };
  const video = { ...tab };
  if (height) video.maxHeight = height;
  if (fps) video.maxFrameRate = fps;
  return navigator.mediaDevices.getUserMedia({ video: { mandatory: video }, audio: audio && { mandatory: tab } });
}

/** Consume the single-use stream ID scoped to this recorder tab by Chrome. */
export async function addChromeTab(streamId, title, linkTracks = false, access = null) {
  const lowDefaults = state.lowHardware;
  // Older extensions can't renew a capped stream for a higher quality selection.
  const height = lowDefaults && access ? 480 : 0;
  const fps = lowDefaults && access ? 30 : 0;
  const captured = await captureTabStream(streamId, height, fps);
  const tabCapture = { lowDefaults, lowHardware: lowDefaults, access, height, fps, audioTrack: captured.getAudioTracks()[0] };
  return registerDisplayCapture(captured, 'Screen', 'source.screen', title || t('source.untitledTab'), linkTracks, tabCapture);
}

export async function addDisplay() {
  // Always request audio; it's added as a separate track only if actually shared.
  getAudioContext(); // unlock metering within the user gesture
  const captured = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true });
  return registerDisplayCapture(captured, 'Screen', 'source.screen');
}

export async function addMicrophone(deviceId) {
  const audio = deviceId ? { deviceId: { exact: deviceId } } : true;
  const stream = await navigator.mediaDevices.getUserMedia({ audio, video: false });
  return registerAudioSource({ stream, kind: 'mic', deviceId });
}

/** Default setup: main display (+ desktop audio if shared) + microphone. */
export async function quickStartDefault() {
  getAudioContext(); // unlock audio within the user gesture
  const display = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true });
  registerDisplayCapture(display, 'Main display', 'source.mainDisplay');
  try {
    const mic = await navigator.mediaDevices.getUserMedia({ audio: true });
    registerAudioSource({ stream: mic, kind: 'mic', label: 'Microphone', labelKey: 'source.microphone' });
  } catch {
    notify(message('capture.micDenied'), 'warn');
  }
}

/* ------------------------------------------------------------------ */
/* Mutate / remove                                                    */
/* ------------------------------------------------------------------ */

export function removeSource(id) {
  removeSources([id]);
}

export function removeSources(ids) {
  const removedIds = new Set(ids);
  update((s) => {
    for (const list of [s.videoSources, s.audioSources]) {
      for (let i = list.length - 1; i >= 0; i -= 1) {
        const src = list[i];
        if (!removedIds.has(src.id)) continue;
        try {
          if (src._mr && src._mr.state !== 'inactive') src._mr.stop();
        } catch {
          /* ignore */
        }
        detachMeter(src);
        src.tabCapture?.access?.release();
        src.stream.getTracks().forEach((t) => t.stop());
        list.splice(i, 1);
        if (src.rec && src.rec.hasData) {
          // Keep the footage downloadable — flag it removed instead of dropping it.
          src.removed = true;
          src.streamEnded = true;
          s.removed.push(src);
        } else if (src._recKey) {
          purgeRecording(src._recKey).catch(() => {});
        }
      }
    }
    if (removedIds.has(s.selectedId)) {
      s.selectedId = (s.videoSources[0] || s.audioSources[0] || {}).id || null;
    }
    if (removedIds.has(s.speakerMainId)) {
      s.speakerMainId = (s.videoSources[0] || {}).id || null;
    }
    for (const audio of s.audioSources) {
      if (removedIds.has(audio.linkedVideoId)) audio.linkedVideoId = undefined;
    }
    for (const key of Object.keys(s.mergeAssignments)) {
      if (removedIds.has(key)) delete s.mergeAssignments[key];
      else s.mergeAssignments[key] = s.mergeAssignments[key].filter((id) => !removedIds.has(id));
    }
  });
}

/* ------------------------------------------------------------------ */
/* Live configuration (inspector)                                     */
/* ------------------------------------------------------------------ */

const busy = (source) =>
  source.rec.status === 'recording' || source.rec.status === 'paused';

export async function setVideoDevice(source, deviceId) {
  if (busy(source)) return;
  const stream = await navigator.mediaDevices.getUserMedia({
    video: { deviceId: { exact: deviceId } },
    audio: false,
  });
  source.stream.getTracks().forEach((t) => t.stop());
  source.stream = stream;
  source.deviceId = deviceId;
  source.settings = trackSettings(stream.getVideoTracks()[0]);
  stream.getVideoTracks()[0].addEventListener('ended', () => onTrackEnded(source));
  if (source.targetH || source.targetW || source.targetFps) await applyVideoConstraints(source);
  else update();
}

export async function setAudioDevice(source, deviceId) {
  if (busy(source)) return;
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: { deviceId: { exact: deviceId } },
    video: false,
  });
  detachMeter(source);
  source.stream.getTracks().forEach((t) => t.stop());
  source.stream = stream;
  source.deviceId = deviceId;
  source.settings = trackSettings(stream.getAudioTracks()[0]);
  attachMeter(source);
  stream.getAudioTracks()[0].addEventListener('ended', () => onTrackEnded(source));
  update();
}

function tabAudioSource(source) {
  const track = source.tabCapture?.audioTrack;
  return track && state.audioSources.find(audio => audio.stream.getAudioTracks()[0] === track);
}

export function videoQualityLocked(source) {
  if (busy(source)) return true;
  const tab = source.tabCapture;
  if (!tab?.access || !(state.lowHardware || tab.height || tab.fps)) return false;
  const audio = tabAudioSource(source);
  return Boolean(source._applyingVideoConstraints || (audio && busy(audio)));
}

// Wait for both recorders to stop before renegotiating an existing capture.
export function syncTabCaptureMode() {
  for (const source of state.videoSources) {
    const tab = source.tabCapture;
    if (!tab || tab.lowHardware === state.lowHardware || source._applyingVideoConstraints ||
        source.streamEnded || busy(source)) continue;
    const audio = tabAudioSource(source);
    if (audio && busy(audio)) continue;
    tab.lowHardware = state.lowHardware;
    if (state.lowHardware && (source.targetH || source.targetFps)) void applyVideoConstraints(source);
  }
}

async function renewTabStream(source, height, fps, pending) {
  const tab = source.tabCapture;
  const audio = tabAudioSource(source);
  const previousAudioTrack = tab.audioTrack;
  if (audio && busy(audio)) throw new Error('Audio is recording');
  if (audio) {
    audio._applyingVideoConstraints = pending;
    update();
  }
  try {
    source.stream.getTracks().forEach(track => track.stop());
    tab.audioTrack?.stop();
    const streamId = await tab.access.refresh();
    if (!state.videoSources.includes(source) || source.tabCapture !== tab) throw new Error('Tab removed');
    const stream = await captureTabStream(streamId, height, fps, Boolean(audio));
    if (!state.videoSources.includes(source) || source.tabCapture !== tab) {
      stream.getTracks().forEach(track => track.stop());
      throw new Error('Tab removed');
    }
    const videoTrack = stream.getVideoTracks()[0];
    source.stream = new MediaStream([videoTrack]);
    source.streamEnded = source.muted = source.stalled = false;
    attachTrackListeners(source, videoTrack);
    tab.height = height;
    tab.fps = fps;
    tab.audioTrack = stream.getAudioTracks()[0];
    const ownsAudio = audio && state.audioSources.includes(audio) && audio.stream.getAudioTracks()[0] === previousAudioTrack;
    if (ownsAudio && tab.audioTrack) {
      detachMeter(audio);
      audio.stream = new MediaStream([tab.audioTrack]);
      audio.settings = trackSettings(tab.audioTrack);
      audio.streamEnded = audio.muted = audio.stalled = false;
      attachTrackListeners(audio, tab.audioTrack);
      attachMeter(audio);
    } else {
      tab.audioTrack?.stop();
      if (ownsAudio) audio.streamEnded = true;
    }
    return videoTrack;
  } catch (error) {
    if (source.tabCapture === tab) source.streamEnded = true;
    if (audio && audio.stream.getAudioTracks()[0] === previousAudioTrack) audio.streamEnded = true;
    throw error;
  } finally {
    if (audio) audio._applyingVideoConstraints = null;
  }
}

export function setVideoQuality(source, quality) {
  if (videoQualityLocked(source)) return;
  const { targetW, targetH, targetFps } = source;
  Object.assign(source, quality);
  return applyVideoConstraints(source, { targetW, targetH, targetFps });
}

export async function applyVideoConstraints(source, previousQuality) {
  let track = source.stream.getVideoTracks()[0];
  if (!track) return;
  // applyConstraints replaces the previous settings, so send both presets together.
  const { targetW: width, targetH: height, targetFps: frameRate } = source;
  const c = {};
  if (source.kind === 'display') {
    // Display presets are heights. Let Chrome scale the width to the source
    // aspect ratio, with a required limit even when the requested FPS varies.
    if (height) c.height = { ideal: height, max: height };
  } else {
    if (width) c.width = { ideal: width };
    if (height) c.height = { ideal: height };
  }
  if (frameRate) c.frameRate = state.lowHardware && source.tabCapture
    ? { ideal: frameRate, max: frameRate } : { ideal: frameRate };
  // Cameras can pick a portrait sensor mode at high resolutions; pin a
  // landscape aspect ratio so they stay horizontal.
  if (source.kind === 'camera' && (width || height)) {
    c.aspectRatio = { ideal: width && height ? width / height : 16 / 9 };
  }
  const pending = {};
  source._applyingVideoConstraints = pending;
  source._nativeFrame = null;
  update();
  let failed = false;
  try {
    const tab = source.tabCapture;
    if (tab?.access) {
      const needsNewSize = state.lowHardware ? tab.height !== height : tab.height && (!height || height > tab.height);
      const needsNewRate = state.lowHardware ? tab.fps !== frameRate : tab.fps && (!frameRate || frameRate > tab.fps);
      if (needsNewSize || needsNewRate || track.readyState === 'ended') {
        try {
          track = await renewTabStream(source, height, frameRate, pending);
        } catch (error) {
          if (source.streamEnded && state.videoSources.includes(source) && source.tabCapture === tab) {
            track = await renewTabStream(source, tab.height, tab.fps, pending);
            if (previousQuality) Object.assign(source, previousQuality);
          }
          throw error;
        }
      }
    }
    await track.applyConstraints(c);
    if (tab?.height && tab.height <= height && track === source.stream.getVideoTracks()[0]) {
      const size = await sampleVideoSize(track);
      if (source._applyingVideoConstraints === pending) source._nativeFrame = size;
    }
  } catch {
    failed = true;
  }
  if (source._applyingVideoConstraints !== pending) return;
  source._applyingVideoConstraints = null;
  if (track === source.stream.getVideoTracks()[0]) {
    source.settings = trackSettings(track);
    if (failed) {
      notify(message(source.streamEnded && source.tabCapture ? 'capture.tabReconnectFailed' : 'capture.videoConstraint'), 'warn');
      return;
    }
  }
  update();
}

export async function applyAudioConstraints(source, constraints) {
  if (busy(source)) return;
  // Desktop audio comes from getDisplayMedia, not a getUserMedia device — it
  // can't be re-acquired with different processing flags, so there's nothing
  // to apply here.
  if (source.kind !== 'mic') return;
  // echoCancellation / noiseSuppression / autoGainControl cannot be toggled on a
  // live MediaStreamTrack — applyConstraints is a silent no-op in Chrome (a plain
  // boolean is ignored and `{ exact }` throws), so the checkbox would just snap
  // back. Re-acquire the mic with the new processing flags and swap the fresh
  // track into the stream instead.
  const cur = source.settings || {};
  const audio = {};
  for (const k of ['echoCancellation', 'noiseSuppression', 'autoGainControl']) {
    const v = k in constraints ? constraints[k] : cur[k];
    if (typeof v === 'boolean') audio[k] = v;
  }
  if (source.deviceId) audio.deviceId = { exact: source.deviceId };

  // The old track must be released BEFORE re-acquiring: Chrome shares audio
  // processing across live captures of the same device, so a still-open track
  // would force the new one to inherit its old settings (the toggle wouldn't
  // take). setAudioDevice can acquire-then-stop because it switches devices.
  detachMeter(source);
  source.stream.getTracks().forEach((t) => t.stop());

  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio, video: false });
  } catch {
    notify(message('capture.micLost'), 'error', { sound: true });
    source.streamEnded = true;
    update();
    return;
  }

  source.stream = stream;
  const track = stream.getAudioTracks()[0];
  source.settings = trackSettings(track);
  attachMeter(source);
  track.addEventListener('ended', () => onTrackEnded(source));
  update();
}
