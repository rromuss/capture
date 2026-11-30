// Entry point: instantiate panels, wire state + render + timers.

import { state, subscribe, update } from './state.js';
import { message, messageText, resolveLocale, t } from './i18n.js';
import { refreshDevices, syncTabCaptureMode } from './sources.js';
import { SESSION_ID } from './recorder.js';
import { startRecordWatch } from './recordWatch.js';
import { listRecordings, purgeOrphans, storageEstimate } from './util/idb.js';
import { armAudio, playWarning } from './sound.js';
import { configurePeriodic } from './periodicExport.js';
import { getGlobal, setGlobal, persistSources } from './settings.js';
import { initDownload } from './download.js';
import { getVersion } from './version.js';
import { hotkeyMatches } from './util/hotkey.js';
import { initChromeTabs } from './chromeTabs.js';
import { createToolbar } from './ui/toolbar.js';
import { createVideoStage } from './ui/videoStage.js';
import { createAudioBar } from './ui/audioBar.js';
import { createInspector } from './ui/inspector.js';
import { createExportPanel } from './ui/exportPanel.js';
import { createSettingsPanel } from './ui/settingsPanel.js';
import { initResizers } from './ui/resizers.js';
import { el } from './util/dom.js';

function checkSupport() {
  const md = navigator.mediaDevices;
  if (!md || !md.getUserMedia || !md.getDisplayMedia || !('MediaRecorder' in window)) {
    document.querySelector('.app').replaceChildren(
      el('div', { style: 'margin:auto;max-width:560px;padding:40px;text-align:center;color:#cdd3e0' }, [
        el('h1', { text: t('app.unsupportedTitle') }),
        el('p', { text: t('app.unsupportedBody') }),
      ])
    );
    return false;
  }
  if (location.protocol === 'file:') {
    console.warn('Serve over http(s) — capture APIs and ffmpeg.wasm will not work from file://');
  }
  return true;
}

function setupToast() {
  const toastEl = document.getElementById('toast');
  toastEl.setAttribute('role', 'status');
  let hideTimer = null;
  let visibleMessage;
  subscribe((s) => {
    if (!s.notice) {
      if (visibleMessage) {
        const text = messageText(visibleMessage);
        if (toastEl.textContent !== text) toastEl.textContent = text;
      }
      return;
    }
    const { message, type, sound } = s.notice;
    visibleMessage = message;
    if (sound) playWarning();
    toastEl.textContent = messageText(message);
    toastEl.className = `toast show ${type}`;
    toastEl.hidden = false;
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => {
      toastEl.classList.remove('show');
      toastEl.hidden = true;
      visibleMessage = undefined;
    }, 4200);
    s.notice = null; // consume
  });
}

function restoreGlobalSettings() {
  const g = getGlobal();
  state.locale = resolveLocale(g.locale, navigator.language);
  state.advancedMode = g.advancedMode === true;
  state.lowHardware = g.lowHardware === true;
  if (g.view === 'grid' || g.view === 'speaker') state.view = g.view;
  if (['single', 'all', 'merge'].includes(g.exportMode)) state.exportMode = g.exportMode;
  if (g.periodicIntervalSec) state.periodic.intervalSec = g.periodicIntervalSec;
  if (g.periodicEnabled) state.periodic.enabled = true;
  if (g.theme === 'light' || g.theme === 'dark') state.theme = g.theme;
  if (g.contrast === 'high' || g.contrast === 'normal') state.contrast = g.contrast;
}

function applyLocale() {
  const root = document.documentElement;
  if (root.lang === state.locale) return;
  root.lang = state.locale;
  document.title = t('app.title');
  for (const gutter of document.querySelectorAll('.gutter')) {
    gutter.title = t('app.resize');
  }
}

function applyAppearance(s) {
  const el = document.documentElement;
  const theme = s.theme === 'light' ? 'light' : 'dark';
  const contrast = s.contrast === 'high' ? 'high' : 'normal';
  if (el.dataset.theme !== theme) el.dataset.theme = theme;
  if (el.dataset.contrast !== contrast) el.dataset.contrast = contrast;
}

function main() {
  restoreGlobalSettings();
  applyLocale();
  if (!checkSupport()) return;
  applyAppearance(state);

  const toolbar = createToolbar(document.getElementById('toolbar'));
  const stage = createVideoStage(document.getElementById('stage'));
  const audioBar = createAudioBar(document.getElementById('audiobar'));
  const inspector = createInspector(document.getElementById('inspector'));
  const exportPanel = createExportPanel(document.getElementById('export'));
  const settingsPanel = createSettingsPanel(document.getElementById('settings'));

  setupToast();
  armAudio(); // enable warning sounds (unlocks on first interaction)
  initResizers();
  startRecordWatch();
  scanForRecovery();
  initDownload();
  requestPersistence();
  watchStorage();
  watchWakeLock();

  // Resolve the app version (YY.MM.COMMIT) from the repo history, then show it.
  getVersion().then((v) => {
    if (v) update((s) => { s.version = v; });
  });

  const renderAll = (s) => {
    applyLocale();
    applyAppearance(s);
    const standaloneAudio = s.audioSources.filter((source) => !source.linkedVideoId);
    document.documentElement.classList.toggle('has-audio-lane', standaloneAudio.length > 0);
    toolbar.render(s);
    stage.render(s);
    audioBar.render(standaloneAudio);
    inspector.render(s);
    exportPanel.render(s);
    settingsPanel.render(s);
  };
  subscribe(renderAll);
  subscribe(syncTabCaptureMode);

  // Persist session settings on any change (writes are de-duped in settings.js).
  subscribe((s) => {
    setGlobal({
      view: s.view,
      exportMode: s.exportMode,
      periodicEnabled: s.periodic.enabled,
      periodicIntervalSec: s.periodic.intervalSec,
      locale: s.locale,
      advancedMode: s.advancedMode,
      lowHardware: s.lowHardware,
      theme: s.theme,
      contrast: s.contrast,
    });
    persistSources([...s.videoSources, ...s.audioSources]);
  });

  renderAll(state);
  initChromeTabs();

  // Resume auto-export timer if it was enabled last session.
  if (state.periodic.enabled) configurePeriodic({});

  // Timers: text/status (cheap) every 250ms.
  setInterval(() => {
    stage.tick();
    audioBar.tick();
    inspector.tick();
    exportPanel.tick();
  }, 250);

  // VU meters: every animation frame.
  function meterLoop() {
    audioBar.meter();
    inspector.meter();
    requestAnimationFrame(meterLoop);
  }
  requestAnimationFrame(meterLoop);

  // Device list (labels populate after first permission grant).
  refreshDevices();
  if (navigator.mediaDevices && 'ondevicechange' in navigator.mediaDevices) {
    navigator.mediaDevices.addEventListener('devicechange', refreshDevices);
  }

  // Surface recordings left in storage by a previous/crashed session, and finish
  // purging any take that a previous session abandoned mid-delete.
  async function scanForRecovery() {
    try {
      const all = await listRecordings();
      const leftovers = all.filter(
        (m) => m.sessionId !== SESSION_ID && !m.discarded && (m.bytes > 0 || m.segments > 0)
      );
      if (leftovers.length) update((s) => { s.recovery = leftovers; });
    } catch {
      /* IDB unavailable — skip recovery */
    }
    purgeOrphans().catch(() => {
      /* retried next session */
    });
  }

  /**
   * Ask the browser to treat this origin's storage as persistent. Without it,
   * Chrome may evict the whole origin under disk pressure — taking a
   * multi-hour recording with it. Chrome grants this from engagement heuristics
   * without a prompt; Firefox asks.
   */
  async function requestPersistence() {
    if (!navigator.storage || !navigator.storage.persist) return;
    try {
      const already = navigator.storage.persisted ? await navigator.storage.persisted() : false;
      const ok = already || (await navigator.storage.persist());
      update((s) => { s.storage.persisted = !!ok; });
    } catch {
      /* leave as unknown */
    }
  }

  /**
   * Watch remaining disk while recording and warn with a concrete estimate
   * BEFORE writes start failing — an out-of-quota error mid-session is far more
   * expensive to recover from than an early warning.
   */
  function watchStorage() {
    let lastBytes = 0;
    let lastAt = 0;
    let warned = 0;
    setInterval(async () => {
      const recording = [...state.videoSources, ...state.audioSources].filter(
        (s) => s.rec.status === 'recording'
      );
      if (!recording.length) {
        warned = 0;
        lastAt = 0;
        return;
      }
      const est = await storageEstimate();
      if (!est || !est.quota) return;

      const bytes = recording.reduce((n, s) => n + (s.rec.bytes || 0), 0);
      const now = Date.now();
      let secondsLeft = 0;
      if (lastAt && now > lastAt && bytes > lastBytes) {
        const rate = ((bytes - lastBytes) / (now - lastAt)) * 1000; // bytes/sec
        if (rate > 0) secondsLeft = Math.max(0, (est.quota - est.usage) / rate);
      }
      lastBytes = bytes;
      lastAt = now;
      update((s) => Object.assign(s.storage, { usage: est.usage, quota: est.quota, secondsLeft }));

      const used = est.usage / est.quota;
      const remaining = secondsLeft ? t('app.storageTime', { minutes: Math.round(secondsLeft / 60) }) : '';
      const percent = Math.round(used * 100);
      if (used > 0.92 && warned < 2) {
        warned = 2;
        notifyLowStorage(message('app.storageStop', { percent, remaining }), true);
      } else if (used > 0.8 && warned < 1) {
        warned = 1;
        notifyLowStorage(message('app.lowStorage', { percent, remaining }), false);
      }
    }, 30000);
  }

  function notifyLowStorage(message, loud) {
    update((s) => {
      s.notice = { message, type: loud ? 'error' : 'warn', ts: Date.now(), sound: loud };
    });
  }

  /**
   * Hold a screen wake lock while anything is recording. Display sleep suspends
   * getDisplayMedia capture and can mute camera tracks — one of the ways a long
   * unattended session silently goes dead. The browser drops the lock whenever
   * the document hides, so it has to be re-acquired on every return to visible.
   */
  function watchWakeLock() {
    if (!('wakeLock' in navigator)) return;
    let sentinel = null;
    const wanted = () =>
      [...state.videoSources, ...state.audioSources].some(
        (s) => s.rec.status === 'recording' || s.rec.status === 'paused'
      );
    const sync = async () => {
      const want = wanted() && document.visibilityState === 'visible';
      if (want && !sentinel) {
        try {
          sentinel = await navigator.wakeLock.request('screen');
          sentinel.addEventListener('release', () => { sentinel = null; });
        } catch {
          sentinel = null; // denied (e.g. on battery saver) — not fatal
        }
      } else if (!want && sentinel) {
        try { await sentinel.release(); } catch { /* ignore */ }
        sentinel = null;
      }
    };
    document.addEventListener('visibilitychange', sync);
    setInterval(sync, 5000);
    sync();
  }

  // Per-stream speaker hotkeys: jump a video into speaker view from anywhere.
  window.addEventListener('keydown', (e) => {
    if (!state.advancedMode || e.repeat || state.settingsOpen) return;
    const t = e.target;
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    if (document.body.dataset.hotkeyCapture) return; // a hotkey is being recorded
    const match = state.videoSources.find((s) => hotkeyMatches(s.hotkey, e));
    if (!match) return;
    e.preventDefault();
    update((s) => { s.speakerMainId = match.id; s.view = 'speaker'; });
  });

  // Warn before leaving with an active recording or export.
  window.addEventListener('beforeunload', (e) => {
    const active = [...state.videoSources, ...state.audioSources].some(
      (s) => s.rec.status === 'recording' || s.rec.status === 'paused'
    );
    const exporting = state.ffmpeg.status === 'running' || state.ffmpeg.status === 'loading';
    if (active || exporting) {
      e.preventDefault();
      e.returnValue = '';
    }
  });
}

main();
