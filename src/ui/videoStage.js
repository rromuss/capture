// Center stage: video tiles in a Zoom-style grid or speaker layout.
// Video elements are created once per source and re-parented (never recreated)
// so live playback never drops.

import { sourceLabel, t } from '../i18n.js';
import { state, update, linkedAudioForVideo } from '../state.js';
import { el, clear, fa } from '../util/dom.js';
import { formatDuration, formatRes, formatBytes } from '../util/format.js';
import { statusText } from './inspector.js';
import {
  startRecording,
  stopRecording,
  pauseRecording,
  resumeRecording,
  elapsedMs,
  captureLooksDead,
} from '../recorder.js';
import { removeSources } from '../sources.js';
import { confirmRemoveSource } from './confirm.js';
import { readLevel } from '../audioMeter.js';

export function createVideoStage(root) {
  const tiles = new Map(); // id -> { wrapper, video, els }
  let lastLayoutKey = '';

  function recordingSources(video) {
    const audio = linkedAudioForVideo(video.id);
    return audio ? [video, audio] : [video];
  }

  function buildTile(source) {
    const video = el('video', {
      autoplay: true,
      muted: true,
      playsInline: true,
      class: 'tile-video',
    });

    const recDot = el('span', { class: 'rec-dot' });
    const statusLabel = el('span', { class: 'tile-status' });
    const nameLabel = el('span', { class: 'tile-name' });
    const resLabel = el('span', { class: 'tile-res' });
    const timeLabel = el('span', { class: 'tile-time', text: '0:00' });

    const btnStart = el('button', {
      class: 'tbtn start', title: t('controls.startRecording'), html: fa('circle'),
      onClick: () => recordingSources(source).forEach(startRecording),
    });
    const btnPause = el('button', {
      class: 'tbtn pause', title: t('controls.pauseResume'), html: fa('pause'),
      onClick: () => {
        const sources = recordingSources(source);
        const recording = sources.some((track) => track.rec.status === 'recording');
        sources.forEach(recording ? pauseRecording : resumeRecording);
      },
    });
    const btnStop = el('button', {
      class: 'tbtn stop', title: t('controls.finish'), html: fa('stop'),
      onClick: () => Promise.all(recordingSources(source).map(stopRecording)),
    });
    const btnMain = el('button', {
      class: 'tbtn main', title: t('controls.promote'), html: fa('expand'),
      onClick: () => update((s) => { s.speakerMainId = source.id; }),
    });
    let removing = false;
    const btnRemove = el('button', {
      class: 'tbtn remove', title: t('controls.removeSource'), html: fa('xmark'),
      onClick: async () => {
        if (removing) return;
        removing = true;
        try {
          const tracks = recordingSources(source);
          if (!await confirmRemoveSource(...tracks)) return;
          btnRemove.disabled = true;
          await Promise.all(tracks.map(stopRecording));
          removeSources(tracks.map((track) => track.id));
        } finally {
          removing = false;
          btnRemove.disabled = false;
        }
      },
    });

    const controls = el('div', { class: 'tile-controls' }, [
      btnStart, btnPause, btnStop, btnMain, btnRemove,
    ]);
    const meterFill = el('span', { class: 'meter-fill' });
    const meter = el('span', { class: 'tile-meter meter', hidden: true }, [meterFill]);
    const previewText = el('span');
    const previewButton = el('button', {
      type: 'button', class: 'tile-preview-button', hidden: true,
      onClick: (event) => {
        event.stopPropagation();
        const tile = tiles.get(source.id);
        tile.showPreview = !tile.showPreview;
        updateTile(source);
      },
    }, [el('span', { html: fa('eye') }), previewText]);
    const top = el('div', { class: 'tile-top' }, [
      el('div', { class: 'tile-badges' }, [recDot, statusLabel, meter]),
      nameLabel, previewButton,
    ]);
    const bottom = el('div', { class: 'tile-bottom' }, [resLabel, timeLabel]);
    const overlayText = el('span', { class: 'overlay-text', text: t('video.paused') });
    const overlay = el('div', { class: 'tile-overlay' }, [overlayText]);

    const wrapper = el(
      'div',
      {
        class: 'tile',
        dataset: { id: source.id },
        onClick: (e) => {
          if (e.target.closest('.tbtn')) return;
          update((s) => {
            s.selectedId = source.id;
            // In speaker view, clicking a stream focuses it as the main tile.
            if (s.view === 'speaker') s.speakerMainId = source.id;
          });
        },
      },
      [video, overlay, top, controls, bottom]
    );

    return {
      wrapper,
      video,
      showPreview: false,
      els: { recDot, statusLabel, nameLabel, resLabel, timeLabel, overlayText, btnStart, btnPause, btnStop, btnMain, btnRemove, previewButton, previewText, meter, meterFill },
    };
  }

  function ensureTile(source) {
    let t = tiles.get(source.id);
    if (!t) {
      t = buildTile(source);
      tiles.set(source.id, t);
    }
    return t;
  }

  function updateTile(source) {
    const tile = tiles.get(source.id);
    if (!tile) return;
    const { els, wrapper, video } = tile;
    const r = source.rec;
    const st = source.settings || {};
    const size = r.videoSize || st;
    const sources = recordingSources(source);
    const recording = sources.some((track) => track.rec.status === 'recording');
    const paused = !recording && sources.some((track) => track.rec.status === 'paused');
    const active = recording || paused;
    const manualPreview = state.lowHardware && (r.status === 'recording' || r.status === 'paused');
    if (!manualPreview) tile.showPreview = false;
    const previewStream = manualPreview && !tile.showPreview ? null : source.stream;
    if (video.srcObject !== previewStream) video.srcObject = previewStream;
    els.previewButton.hidden = !manualPreview;
    wrapper.classList.toggle('manual-preview', manualPreview);
    if (manualPreview) {
      const label = t(tile.showPreview ? 'video.hidePreview' : 'video.showPreview');
      els.previewText.textContent = label;
      els.previewButton.title = label;
      els.previewButton.setAttribute('aria-label', label);
      els.previewButton.setAttribute('aria-pressed', String(tile.showPreview));
    }
    els.meter.hidden = !manualPreview || sources.length < 2;
    els.meter.title = t('inspector.level');

    els.nameLabel.textContent = sourceLabel(source);
    els.nameLabel.title = els.nameLabel.textContent;
    els.btnStart.title = t('controls.startRecording');
    els.btnPause.title = t('controls.pauseResume');
    els.btnStop.title = t('controls.finish');
    els.btnMain.title = t('controls.promote');
    els.btnRemove.title = t('controls.removeSource');
    els.statusLabel.textContent = statusText(source);
    els.resLabel.textContent =
      size.width && size.height
        ? formatRes(size.width, size.height) +
          (st.frameRate ? ` · ${t('unit.fps', { value: Math.round(st.frameRate) })}` : '')
        : '—';
    els.timeLabel.textContent = timeText(source);

    wrapper.classList.toggle('is-recording', recording);
    wrapper.classList.toggle('is-paused', paused);
    wrapper.classList.toggle('is-stopped', !active && r.status === 'stopped');
    wrapper.classList.toggle('is-timelapse', state.advancedMode && source.timelapse?.mode !== 'off');
    wrapper.classList.toggle('is-selected', state.selectedId === source.id);
    wrapper.classList.toggle('is-main', state.speakerMainId === source.id);
    wrapper.classList.toggle('stream-ended', !!source.streamEnded);
    wrapper.classList.toggle('is-stalled', !!source.stalled && !source.streamEnded);
    wrapper.classList.toggle('is-muted', !!source.muted && !source.streamEnded);

    video.style.transform = source.mirror ? 'scaleX(-1)' : '';

    els.btnStart.disabled = source.streamEnded || active || Boolean(source._applyingVideoConstraints);
    els.btnPause.disabled = !active;
    els.btnPause.innerHTML = paused ? fa('play') : fa('pause');
    els.btnStop.disabled = !active;
  }

  function layoutKey(s) {
    return [
      s.view,
      s.view === 'speaker' ? s.speakerMainId : '',
      s.videoSources.map((v) => v.id).join(','),
    ].join('|');
  }

  function relayout(s) {
    clear(root);
    if (s.view === 'grid') {
      const grid = el('div', { class: 'video-grid' });
      grid.dataset.count = s.videoSources.length;
      for (const v of s.videoSources) {
        const t = tiles.get(v.id);
        t.wrapper.classList.remove('main-tile', 'strip-tile');
        grid.appendChild(t.wrapper);
      }
      root.appendChild(grid);
    } else {
      const mainId =
        s.speakerMainId && s.videoSources.find((v) => v.id === s.speakerMainId)
          ? s.speakerMainId
          : s.videoSources[0].id;
      const mainWrap = el('div', { class: 'speaker-main' });
      const strip = el('div', { class: 'speaker-strip' });
      for (const v of s.videoSources) {
        const t = tiles.get(v.id);
        if (v.id === mainId) {
          t.wrapper.classList.add('main-tile');
          t.wrapper.classList.remove('strip-tile');
          mainWrap.appendChild(t.wrapper);
        } else {
          t.wrapper.classList.add('strip-tile');
          t.wrapper.classList.remove('main-tile');
          strip.appendChild(t.wrapper);
        }
      }
      root.appendChild(el('div', { class: 'speaker-view' }, [mainWrap, strip]));
    }
  }

  function render(s) {
    // drop removed tiles
    for (const id of [...tiles.keys()]) {
      if (!s.videoSources.find((v) => v.id === id)) {
        tiles.get(id).wrapper.remove();
        tiles.delete(id);
      }
    }

    if (!s.videoSources.length) {
      lastLayoutKey = '';
      clear(root);
      root.appendChild(
        el('div', { class: 'empty-stage' }, [
          el('div', { class: 'empty-emoji', html: fa('clapperboard') }),
          el('div', { class: 'empty-title', text: t('video.emptyTitle') }),
          el('div', {
            class: 'muted',
            text: t('video.emptyBody'),
          }),
        ])
      );
      return;
    }

    for (const v of s.videoSources) {
      ensureTile(v);
      updateTile(v);
    }

    const key = layoutKey(s);
    if (key !== lastLayoutKey) {
      relayout(s);
      lastLayoutKey = key;
    }
  }

  // The elapsed clock alone is a lie: it runs off performance.now() and keeps
  // ticking even when nothing is being captured. Pairing it with the byte count
  // makes a dead recorder obvious at a glance.
  function timeText(source) {
    const t = formatDuration(elapsedMs(source));
    const r = source.rec;
    if (r.status === 'idle') return t;
    return `${t} · ${formatBytes(r.bytes || 0)}`;
  }

  // Runs on the 250ms tick rather than on render, because a recorder that has
  // silently died produces no state changes at all — nothing would re-render.
  function tick() {
    for (const v of state.videoSources) {
      const tile = tiles.get(v.id);
      if (!tile) continue;
      tile.els.timeLabel.textContent = timeText(v);
      if (!tile.els.meter.hidden) {
        const audio = linkedAudioForVideo(v.id);
        if (audio) tile.els.meterFill.style.width = Math.round(readLevel(audio) * 100) + '%';
      }
      const dead = captureLooksDead(v);
      tile.wrapper.classList.toggle('is-nodata', dead);
      if (dead) tile.els.overlayText.textContent = t('video.noData');
      else if (v.rec.status === 'paused') tile.els.overlayText.textContent = t('video.paused');
    }
  }

  return { render, tick };
}
