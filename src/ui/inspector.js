// Left panel: detailed config + live stats for the selected track.

import { sourceLabel, t } from '../i18n.js';
import { state, update, findSource, notify, linkedAudioForVideo } from '../state.js';
import { el, clear, select, fa } from '../util/dom.js';
import { formatDuration, formatBytes, formatNumber, formatRes, trackName, TRACK_NAME_LIMIT } from '../util/format.js';
import { elapsedMs } from '../recorder.js';
import { readLevel } from '../audioMeter.js';
import { timelapseSpeed } from '../export/exporters.js';
import {
  setVideoDevice,
  setAudioDevice,
  setVideoQuality,
  videoQualityLocked,
  applyAudioConstraints,
  recaptureSource,
  removeSource,
  assignHotkey,
} from '../sources.js';
import { bindingFromEvent, hotkeyLabel, sameBinding } from '../util/hotkey.js';
import { confirmAction, confirmRemoveSource } from './confirm.js';

/** Human-readable status including drop/mute/stall/error flags. */
export function statusText(source) {
  if (source.streamEnded) return t('status.ended');
  if (source.rec.errored) return t('status.error');
  if (source.captureDead) return t('status.dead');
  if (source.stalled) return t('status.stalled');
  if (source.muted) return t('status.muted');
  if (state.advancedMode && source.rec.status === 'recording' && source.timelapse && source.timelapse.mode !== 'off') {
    return t('status.timelapse');
  }
  return t(`status.${source.rec.status}`);
}

const resPresets = () => [
  { value: '', label: t('inspector.auto') },
  { value: '3840x2160', label: '2160p (4K)' },
  { value: '2560x1440', label: '1440p' },
  { value: '1920x1080', label: '1080p' },
  { value: '1280x720', label: '720p' },
  { value: '854x480', label: '480p' },
];
const fpsPresets = () => [
  { value: '', label: t('inspector.auto') },
  { value: '240', label: t('unit.fps', { value: 240 }) },
  { value: '120', label: t('unit.fps', { value: 120 }) },
  { value: '90', label: t('unit.fps', { value: 90 }) },
  { value: '60', label: t('unit.fps', { value: 60 }) },
  { value: '30', label: t('unit.fps', { value: 30 }) },
  { value: '24', label: t('unit.fps', { value: 24 }) },
];
const videoBitrates = () => [
  { value: '0', label: t('inspector.auto') },
  { value: '40000000', label: t('unit.mbps', { value: formatNumber(40, 0) }) },
  { value: '20000000', label: t('unit.mbps', { value: formatNumber(20, 0) }) },
  { value: '12000000', label: t('unit.mbps', { value: formatNumber(12, 0) }) },
  { value: '8000000', label: t('unit.mbps', { value: formatNumber(8, 0) }) },
  { value: '5000000', label: t('unit.mbps', { value: formatNumber(5, 0) }) },
  { value: '2500000', label: t('unit.mbps', { value: formatNumber(2.5, 1) }) },
  { value: '1000000', label: t('unit.mbps', { value: formatNumber(1, 0) }) },
];
const timeLapseUnits = () => [
  { value: 'hour', label: t('timelapse.hours') },
  { value: 'min', label: t('timelapse.minutes') },
  { value: 'sec', label: t('timelapse.seconds') },
];
const audioBitrates = () => [
  { value: '0', label: t('inspector.auto') },
  { value: '320000', label: t('unit.kbps', { value: 320 }) },
  { value: '192000', label: t('unit.kbps', { value: 192 }) },
  { value: '128000', label: t('unit.kbps', { value: 128 }) },
  { value: '96000', label: t('unit.kbps', { value: 96 }) },
];

export function createInspector(root) {
  let liveRefs = []; // one set of references per displayed source
  let cancelHotkeyCapture;

  function field(label, control) {
    return el('div', { class: 'field' }, [el('label', { text: label, htmlFor: control.id || undefined }), control]);
  }

  function resizeName(editor) {
    editor.style.height = 'auto';
    const border = editor.offsetHeight - editor.clientHeight;
    editor.style.height = `${editor.scrollHeight + border}px`;
  }

  if ('ResizeObserver' in window) {
    let width;
    new ResizeObserver(([entry]) => {
      if (width === entry.contentRect.width) return;
      width = entry.contentRect.width;
      root.querySelectorAll('.track-name').forEach(resizeName);
    }).observe(root);
  }

  function busy(source) {
    return source.rec.status === 'recording' || source.rec.status === 'paused';
  }

  function render(s) {
    if (!s.advancedMode || s.settingsOpen) cancelHotkeyCapture?.();
    const focused = document.activeElement;
    const editingName = root.contains(focused) && focused.matches('.track-name');
    liveRefs = [];
    clear(root);

    const source = findSource(s.selectedId);
    root.appendChild(el('h2', { class: 'panel-title', text: t('inspector.title') }));

    if (!source) {
      root.appendChild(
        el('p', { class: 'muted hint' }, t('inspector.empty'))
      );
      return;
    }

    renderSource(source, root);
    const linkedAudio = source.mediaKind === 'video' ? linkedAudioForVideo(source.id) : null;
    if (linkedAudio) {
      const section = el('section', { class: 'linked-audio', 'aria-labelledby': 'linked-audio-title' }, [
        el('h3', { id: 'linked-audio-title', class: 'panel-title', text: t('inspector.linkedAudio') }),
      ]);
      root.appendChild(section);
      renderSource(linkedAudio, section);
    }

    if (editingName) {
      const editor = document.getElementById(focused.id);
      if (editor) {
        editor.value = focused.value;
        editor.focus({ preventScroll: true });
        editor.setSelectionRange(focused.selectionStart, focused.selectionEnd, focused.selectionDirection);
      }
    }
    root.querySelectorAll('.track-name').forEach(resizeName);
  }

  function renderSource(source, container) {
    const locked = busy(source);

    const nameInput = el('textarea', {
      id: `track-name-${source.id}`,
      class: 'text-input track-name', rows: 2, maxLength: TRACK_NAME_LIMIT,
      value: sourceLabel(source),
      onInput: (e) => resizeName(e.target),
      onChange: (e) => {
        const name = trackName(e.target.value) || sourceLabel(source);
        e.target.value = name;
        resizeName(e.target);
        if (name === sourceLabel(source)) return;
        update(() => {
          source.label = name;
          source.labelKey = null;
        });
      },
    });
    container.appendChild(field(t('inspector.name'), nameInput));

    container.appendChild(
      el('div', { class: 'kind-chip' }, `${t(`kind.${source.mediaKind}`)} · ${t(`kind.${source.kind}`)}`)
    );

    if (source.mediaKind === 'video') renderVideo(source, locked);
    else renderAudio(source, locked, container);

    renderStats(source, container);

    // A dropped source is re-captured explicitly, with its existing ID.
    if (source.streamEnded || source.captureDead) {
      container.appendChild(
        el('button', {
          class: 'btn primary block',
          html: `${fa('rotate-right')}<span>${t('inspector.recapture')}</span>`,
          onClick: (e) => {
            const btn = e.currentTarget;
            btn.disabled = true;
            recaptureSource(source)
              .catch((err) => notify(err.message || t('inspector.recaptureFailed'), 'error'))
              .finally(() => { btn.disabled = false; });
          },
        })
      );
    }

    container.appendChild(
      el('button', {
        class: 'btn danger block', text: t('inspector.remove'),
        onClick: async () => { if (await confirmRemoveSource(source)) removeSource(source.id); },
      })
    );
  }

  function renderStats(source, container) {
    const refs = { source };
    liveRefs.push(refs);

    function statRow(label, value, ref) {
      const v = el('span', { class: 'stat-value', text: value });
      if (ref) refs[ref] = v;
      return el('div', { class: 'stat-row' }, [el('span', { class: 'stat-key', text: label }), v]);
    }

    const stats = el('div', { class: 'stats' });
    if (source.mediaKind === 'video') {
      const st = source.settings || {};
      const size = source.rec.videoSize || st;
      stats.appendChild(
        statRow(t('inspector.resolution'), size.width ? formatRes(size.width, size.height) : '—', 'resStat')
      );
      stats.appendChild(
        statRow(t('inspector.frameRate'), st.frameRate ? t('unit.fps', { value: Math.round(st.frameRate) }) : '—')
      );
    } else {
      stats.appendChild(statRow(t('inspector.sampleRate'), source.settings.sampleRate ? t('unit.hz', { value: source.settings.sampleRate }) : '—'));
      const levelFill = el('div', { class: 'meter-fill' });
      refs.levelFill = levelFill;
      stats.appendChild(
        el('div', { class: 'stat-row' }, [
          el('span', { class: 'stat-key', text: t('inspector.level') }),
          el('div', { class: 'meter meter-sm' }, [levelFill]),
        ])
      );
    }
    stats.appendChild(statRow(t('inspector.status'), statusText(source), 'statusStat'));
    stats.appendChild(statRow(t('inspector.elapsed'), formatDuration(elapsedMs(source)), 'timeStat'));
    stats.appendChild(
      statRow(t('inspector.recorded'), source.rec.hasData ? formatBytes(source.rec.bytes) : '—', 'sizeStat')
    );
    stats.appendChild(statRow(t('inspector.codec'), source.rec.mimeType || '—'));
    container.appendChild(el('h3', { class: 'sub-title', text: t('inspector.liveStats') }));
    container.appendChild(stats);
  }

  function renderVideo(source, locked) {
    // Device (cameras only)
    if (source.kind === 'camera') {
      const cams = state.devices.cameras;
      const opts = cams.length
        ? cams.map((d, i) => ({ value: d.deviceId, label: d.label || t('source.cameraNumber', { number: i + 1 }) }))
        : [{ value: source.deviceId || '', label: sourceLabel(source) }];
      const sel = select(
        {
          class: 'select', disabled: locked,
          onChange: (e) => setVideoDevice(source, e.target.value).catch(() => {}),
        },
        opts,
        source.deviceId
      );
      root.appendChild(field(t('inspector.cameraDevice'), sel));
    }

    // Pre-select from the user's chosen target, not the negotiated settings.
    const resVal = source.targetW && source.targetH ? `${source.targetW}x${source.targetH}` : '';
    const resolutions = resPresets();
    const qualityLocked = videoQualityLocked(source);
    const resSel = select(
      {
        class: 'select', disabled: qualityLocked,
        onChange: (e) => {
          const [w, h] = e.target.value.split('x').map(Number);
          setVideoQuality(source, { targetW: w || 0, targetH: h || 0 });
        },
      },
      resolutions,
      resolutions.some((p) => p.value === resVal) ? resVal : ''
    );
    root.appendChild(field(t('inspector.targetResolution'), resSel));

    const fpsSel = select(
      {
        class: 'select', disabled: qualityLocked,
        onChange: (e) => {
          setVideoQuality(source, { targetFps: Number(e.target.value) || 0 });
        },
      },
      fpsPresets(),
      String(source.targetFps || '')
    );
    root.appendChild(field(t('inspector.frameRate'), fpsSel));

    if (source.targetFps >= 120) {
      const tall = (source.settings.height || 0) > 1080 || (source.targetH || 0) > 1080;
      root.appendChild(
        el('p', { class: 'muted tiny' },
          t(tall ? 'inspector.highFpsLowerRes' : 'inspector.highFpsDevice'))
      );
    }

    if (state.advancedMode) renderBitrate(source, locked, videoBitrates());

    const mirror = el('input', {
      type: 'checkbox', checked: !!source.mirror,
      onChange: (e) => update(() => { source.mirror = e.target.checked; }),
    });
    root.appendChild(
      el('label', { class: 'check-row' }, [mirror, el('span', { text: t('inspector.mirror') })])
    );

    if (state.advancedMode) {
      renderHotkey(source);
      renderTimelapse(source);
    }
  }

  function renderBitrate(source, locked, options, container = root) {
    const control = select(
      {
        class: 'select', disabled: locked,
        onChange: (e) => update(() => { source.bitrate = Number(e.target.value); }),
      },
      options,
      String(source.bitrate || 0)
    );
    container.appendChild(field(t('inspector.bitrate'), control));
  }

  // Speaker-view hotkey: a button that captures the next chord, plus a clear (×).
  function renderHotkey(source) {
    const btn = el('button', { type: 'button', class: 'btn small hotkey-btn' });
    const setIdle = () => {
      btn.classList.remove('listening');
      btn.textContent = source.hotkey ? hotkeyLabel(source.hotkey) : t('hotkey.set');
    };

    const onKey = async (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (e.key === 'Escape') { stop(); return; }
      const binding = bindingFromEvent(e);
      if (!binding) return; // wait for a non-modifier key
      stop();
      // Confirm before stealing a chord that another stream already uses.
      const owner = state.videoSources.find((v) => v !== source && sameBinding(v.hotkey, binding));
      if (owner) {
        const ok = await confirmAction({
          title: t('hotkey.reassignTitle'),
          message: t('hotkey.reassignMessage', { hotkey: hotkeyLabel(binding), owner: sourceLabel(owner), name: sourceLabel(source) }),
          confirmText: t('hotkey.reassign'),
        });
        if (!ok) return;
      }
      assignHotkey(source, binding); // one chord ↔ one stream (clears any other)
    };
    const stop = () => {
      cancelHotkeyCapture = undefined;
      document.body.removeAttribute('data-hotkey-capture');
      document.removeEventListener('keydown', onKey, true);
      setIdle();
    };
    btn.onclick = () => {
      if (cancelHotkeyCapture === stop) { stop(); return; }
      cancelHotkeyCapture?.();
      cancelHotkeyCapture = stop;
      btn.classList.add('listening');
      btn.textContent = t('hotkey.press');
      document.body.dataset.hotkeyCapture = '1';
      document.addEventListener('keydown', onKey, true);
    };
    setIdle();

    const row = el('div', { class: 'hotkey-row' }, [btn]);
    if (source.hotkey) {
      row.appendChild(
        el('button', {
          type: 'button', class: 'btn small ghost hotkey-clear', title: t('hotkey.clear'),
          html: fa('xmark'),
          onClick: () => assignHotkey(source, null),
        })
      );
    }
    root.appendChild(field(t('hotkey.title'), row));
    root.appendChild(
      el('p', { class: 'muted tiny' }, t('hotkey.help'))
    );
  }

  function renderTimelapse(source) {
    const tl = source.timelapse;
    root.appendChild(el('h3', { class: 'sub-title', text: t('timelapse.title') }));

    const modeSel = select(
      {
        class: 'select',
        onChange: (e) => update(() => { source.timelapse.mode = e.target.value; }),
      },
      [
        { value: 'off', label: t('timelapse.off') },
        { value: 'static', label: t('timelapse.static') },
        { value: 'dynamic', label: t('timelapse.dynamic') },
      ],
      tl.mode
    );
    root.appendChild(field(t('timelapse.mode'), modeSel));

    const numInput = (val, onCommit) =>
      el('input', {
        type: 'number', class: 'input-num', min: '0', step: 'any', value: String(val),
        onChange: (e) => update(() => onCommit(parseFloat(e.target.value) || 0)),
      });
    const unitSel = (val, onCommit) =>
      select({ class: 'select sel-inline', onChange: (e) => update(() => onCommit(e.target.value)) }, timeLapseUnits(), val);

    if (tl.mode === 'static') {
      root.appendChild(
        el('div', { class: 'field' }, [
          el('label', { text: t('timelapse.compress') }),
          el('div', { class: 'tl-row' }, [
            numInput(tl.fromVal, (v) => { source.timelapse.fromVal = v; }),
            unitSel(tl.fromUnit, (v) => { source.timelapse.fromUnit = v; }),
            el('span', { class: 'tl-arrow', text: '→' }),
            numInput(tl.toVal, (v) => { source.timelapse.toVal = v; }),
            unitSel(tl.toUnit, (v) => { source.timelapse.toUnit = v; }),
          ]),
        ])
      );
    } else if (tl.mode === 'dynamic') {
      root.appendChild(
        el('div', { class: 'field' }, [
          el('label', { text: t('timelapse.target') }),
          el('div', { class: 'tl-row' }, [
            numInput(tl.targetVal, (v) => { source.timelapse.targetVal = v; }),
            unitSel(tl.targetUnit, (v) => { source.timelapse.targetUnit = v; }),
          ]),
        ])
      );
    }

    if (tl.mode !== 'off') {
      const speed = timelapseSpeed(source, elapsedMs(source));
      const speedTxt = speed > 1 ? t('timelapse.faster', { speed: formatNumber(speed, speed >= 10 ? 0 : 1) }) : speed < 1 ? t('timelapse.slower', { speed: formatNumber(1 / speed, 1) }) : '—';
      const note =
        tl.mode === 'dynamic' && source.rec.status !== 'stopped'
          ? t('timelapse.speedAtExport')
          : t('timelapse.speedNote', { speed: speedTxt });
      root.appendChild(el('p', { class: 'muted tiny', text: note }));
    }
  }

  function renderAudio(source, locked, container) {
    if (source.kind === 'mic') {
      const mics = state.devices.mics;
      const opts = mics.length
        ? mics.map((d, i) => ({ value: d.deviceId, label: d.label || t('source.micNumber', { number: i + 1 }) }))
        : [{ value: source.deviceId || '', label: sourceLabel(source) }];
      const sel = select(
        {
          class: 'select', disabled: locked,
          onChange: (e) => setAudioDevice(source, e.target.value).catch(() => {}),
        },
        opts,
        source.deviceId
      );
      container.appendChild(field(t('inspector.micDevice'), sel));
    }

    // Echo cancellation / noise suppression / AGC are mic-only processing —
    // desktop audio comes from getDisplayMedia, not a getUserMedia device, so
    // it can't be re-acquired with different processing flags.
    if (source.kind === 'mic') {
      const st = source.settings || {};
      const toggles = [
        ['echoCancellation', t('inspector.echo')],
        ['noiseSuppression', t('inspector.noise')],
        ['autoGainControl', t('inspector.gain')],
      ];
      for (const [key, label] of toggles) {
        const cb = el('input', {
          type: 'checkbox', checked: !!st[key], disabled: locked,
          onChange: (e) => applyAudioConstraints(source, { [key]: e.target.checked }),
        });
        container.appendChild(el('label', { class: 'check-row' }, [cb, el('span', { text: label })]));
      }
    }

    if (state.advancedMode) renderBitrate(source, locked, audioBitrates(), container);
  }

  // Live numeric/meter updates without rebuilding the form.
  function tick() {
    for (const { source, timeStat, statusStat, sizeStat, resStat } of liveRefs) {
      timeStat.textContent = formatDuration(elapsedMs(source));
      statusStat.textContent = statusText(source);
      if (source.rec.hasData) sizeStat.textContent = formatBytes(source.rec.bytes);
      const size = source.rec.videoSize || source.settings;
      if (resStat && size?.width) {
        resStat.textContent = formatRes(size.width, size.height);
      }
    }
  }

  function meter() {
    for (const { source, levelFill } of liveRefs) {
      if (levelFill) levelFill.style.width = `${Math.round(readLevel(source) * 100)}%`;
    }
  }

  return { render, tick, meter };
}
