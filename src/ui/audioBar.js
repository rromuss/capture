// Bottom bar: all audio tracks in a single line, each with a live VU meter.

import { sourceLabel, t } from '../i18n.js';
import { state, update } from '../state.js';
import { el, clear, fa } from '../util/dom.js';
import { formatDuration, formatBytes } from '../util/format.js';
import { statusText } from './inspector.js';
import { startRecording, stopRecording, togglePause, elapsedMs, captureLooksDead } from '../recorder.js';
import { removeSource } from '../sources.js';
import { readLevel } from '../audioMeter.js';
import { confirmRemoveSource } from './confirm.js';

export function createAudioBar(root) {
  const tiles = new Map(); // id -> { wrapper, els }
  let lastKey = '';

  function buildTile(source) {
    const recDot = el('span', { class: 'rec-dot' });
    const name = el('span', { class: 'aud-name', text: sourceLabel(source) });
    const kind = el('span', { class: 'aud-kind', text: t(`kind.${source.kind}`) });
    const time = el('span', { class: 'aud-time', text: '0:00' });

    const meterFill = el('div', { class: 'meter-fill' });
    const meter = el('div', { class: 'meter' }, [meterFill]);

    const btnStart = el('button', {
      class: 'tbtn start', title: t('controls.start'), html: fa('circle'),
      onClick: () => startRecording(source),
    });
    const btnPause = el('button', {
      class: 'tbtn pause', title: t('controls.pauseResume'), html: fa('pause'),
      onClick: () => togglePause(source),
    });
    const btnStop = el('button', {
      class: 'tbtn stop', title: t('controls.finish'), html: fa('stop'),
      onClick: () => stopRecording(source),
    });
    const btnRemove = el('button', {
      class: 'tbtn remove', title: t('controls.remove'), html: fa('xmark'),
      onClick: async () => { if (await confirmRemoveSource(source)) removeSource(source.id); },
    });
    const controls = el('div', { class: 'aud-controls' }, [
      btnStart, btnPause, btnStop, btnRemove,
    ]);

    const wrapper = el(
      'div',
      {
        class: 'aud-tile',
        dataset: { id: source.id },
        onClick: (e) => {
          if (e.target.closest('.tbtn')) return;
          update((s) => { s.selectedId = source.id; });
        },
      },
      [
        el('div', { class: 'aud-head' }, [
          el('div', { class: 'aud-titles' }, [recDot, name, kind]),
          time,
        ]),
        meter,
        controls,
      ]
    );

    return { wrapper, els: { name, kind, time, meterFill, btnStart, btnPause, btnStop, btnRemove } };
  }

  function updateTile(source) {
    const tile = tiles.get(source.id);
    if (!tile) return;
    const { els, wrapper } = tile;
    const r = source.rec;
    els.name.textContent = sourceLabel(source);
    els.name.title = els.name.textContent;
    els.btnStart.title = t('controls.start');
    els.btnPause.title = t('controls.pauseResume');
    els.btnStop.title = t('controls.finish');
    els.btnRemove.title = t('controls.remove');
    els.kind.textContent =
      source.streamEnded || source.stalled || source.muted || source.rec.errored
        ? statusText(source)
        : t(`kind.${source.kind}`);
    els.time.textContent = timeText(source);

    wrapper.classList.toggle('is-recording', r.status === 'recording');
    wrapper.classList.toggle('is-paused', r.status === 'paused');
    wrapper.classList.toggle('is-stopped', r.status === 'stopped');
    wrapper.classList.toggle('is-selected', state.selectedId === source.id);
    wrapper.classList.toggle('stream-ended', !!source.streamEnded);
    wrapper.classList.toggle('is-stalled', !!source.stalled && !source.streamEnded);
    wrapper.classList.toggle('is-muted', !!source.muted && !source.streamEnded);

    els.btnStart.disabled = source.streamEnded || r.status === 'recording' || r.status === 'paused';
    els.btnPause.disabled = !(r.status === 'recording' || r.status === 'paused');
    els.btnPause.innerHTML = r.status === 'paused' ? fa('play') : fa('pause');
    els.btnStop.disabled = !(r.status === 'recording' || r.status === 'paused');
  }

  function render(s) {
    for (const id of [...tiles.keys()]) {
      if (!s.audioSources.find((a) => a.id === id)) {
        tiles.get(id).wrapper.remove();
        tiles.delete(id);
      }
    }

    if (!s.audioSources.length) {
      lastKey = '';
      clear(root);
      root.appendChild(
        el('div', { class: 'audiobar-empty muted' }, t('audio.empty'))
      );
      return;
    }

    for (const a of s.audioSources) {
      let t = tiles.get(a.id);
      if (!t) {
        t = buildTile(a);
        tiles.set(a.id, t);
      }
      updateTile(a);
    }

    const key = s.audioSources.map((a) => a.id).join(',');
    if (key !== lastKey) {
      clear(root);
      const lane = el('div', { class: 'audio-lane' });
      for (const a of s.audioSources) lane.appendChild(tiles.get(a.id).wrapper);
      root.appendChild(lane);
      lastKey = key;
    }
  }

  // Duration plus captured bytes: the clock runs off performance.now() and
  // keeps counting even when the recorder has stopped delivering anything.
  function timeText(source) {
    const t = formatDuration(elapsedMs(source));
    const r = source.rec;
    if (r.status === 'idle') return t;
    return `${t} · ${formatBytes(r.bytes || 0)}`;
  }

  // On the 250ms tick, not on render: a silently dead recorder changes no state,
  // so nothing would ever re-render to reveal it.
  function tick() {
    for (const a of state.audioSources) {
      const t = tiles.get(a.id);
      if (!t) continue;
      t.els.time.textContent = timeText(a);
      t.wrapper.classList.toggle('is-nodata', captureLooksDead(a));
    }
  }

  // Called on every animation frame for smooth VU meters.
  function meter() {
    for (const a of state.audioSources) {
      const t = tiles.get(a.id);
      if (!t) continue;
      const level = readLevel(a);
      t.els.meterFill.style.width = `${Math.round(level * 100)}%`;
      t.els.meterFill.classList.toggle('hot', level > 0.85);
    }
  }

  return { render, tick, meter };
}
