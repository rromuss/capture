// Right panel: Save in Simple mode, with all export modes in Advanced.

import { message, messageText, sourceLabel, t } from '../i18n.js';
import { state, update, notify } from '../state.js';
import { el, clear, fa } from '../util/dom.js';
import { formatBytes, safeName } from '../util/format.js';
import { idbAvailable } from '../util/idb.js';
import { recKey } from '../recorder.js';
import { configurePeriodic } from '../periodicExport.js';
import {
  exportAll,
  singleExport,
  mergeAudioTracks,
  mergeExport,
  audioToMp3OrOriginal,
  renderTakeFiles,
  hasRecording,
  getRecordingBlob,
  exportRecovered,
  discardRecovered,
} from '../export/exporters.js';
import {
  saveFile,
  chooseDownloadDir,
  useBrowserDownloads,
  reconnectDownloadDir,
} from '../download.js';
import { confirmAction } from './confirm.js';

export function createExportPanel(root) {
  let deletingRecordings = false;

  function recordedVideos(s) {
    return s.videoSources.filter(hasRecording);
  }
  function recordedAudios(s) {
    return s.audioSources.filter(hasRecording);
  }

  function modeButton(currentMode, mode, label, disabled = false) {
    const active = currentMode === mode;
    return el('button', {
      class: `seg ${active ? 'active' : ''}`,
      'aria-pressed': String(active),
      disabled,
      title: disabled ? t('export.unavailable') : mode === 'all' ? t('export.allHelp') : '',
      text: label,
      onClick: () => {
        if (!active) update((st) => { st.exportMode = mode; });
      },
    });
  }

  function ffStatus(s) {
    const f = s.ffmpeg;
    if (f.status === 'idle') return null;
    const wrap = el('div', { class: `ff-status ${f.status}` });
    wrap.appendChild(el('div', { class: 'ff-msg', text: f.message ? messageText(f.message) : t(`status.${f.status}`) }));
    if (f.status === 'running' || f.status === 'loading') {
      const bar = el('div', { class: 'progress' }, [
        el('div', { class: 'progress-fill', style: { width: `${Math.round((f.progress || 0) * 100)}%` } }),
      ]);
      wrap.appendChild(bar);
    }
    return wrap;
  }

  async function runExport(fn) {
    try {
      await fn();
    } catch (e) {
      notify(e.message ? message('export.failedReason', { reason: e.message }) : message('export.failed'), 'error');
    }
  }

  // Like runExport but ignores the picker being cancelled.
  async function safeAction(fn) {
    try {
      await fn();
    } catch (e) {
      if (e && e.name === 'AbortError') return;
      notify(e.message ? message('export.actionReason', { reason: e.message }) : message('export.actionFailed'), 'error');
    }
  }

  async function downloadOne(src, btn) {
    const setFF = (patch) => update((s) => Object.assign(s.ffmpeg, patch));
    try {
      if (btn) { btn.disabled = true; btn.textContent = t('export.preparing'); }
      setFF({ status: 'running', progress: 0, message: message('export.prepareTrack', { name: sourceLabel(src) }) });
      if (src.mediaKind === 'audio') {
        const res = await getRecordingBlob(src, (p) => setFF({ progress: p }));
        if (!res || !res.blob.size) throw new Error(t('export.noDataForTrack'));
        if (btn) btn.textContent = t('export.converting');
        setFF({ progress: 0, message: message('export.convertTrack', { name: sourceLabel(src) }) });
        const a = await audioToMp3OrOriginal(res.blob, res.ext, (p) => setFF({ progress: p }));
        await saveFile(a.blob, `${safeName(src.label)}.${a.ext}`);
        setFF({ status: 'ready', progress: 1, message: message('export.savedTrack', { name: sourceLabel(src) }) });
        if (res.partialReason) notify(`${sourceLabel(src)}: ${res.partialReason}.`, 'warn', { sound: true });
        return;
      }

      // Video: may come back as several parts if the take is too large to
      // assemble into one file.
      if (btn) btn.textContent = t('export.rendering');
      const res = await renderTakeFiles(src, {
        onProgress: (p) => setFF({ progress: p }),
        onStatus: (m) => setFF({ progress: 0, message: m }),
      });
      for (const f of res.files) await saveFile(f.blob, f.name);
      const problems = [res.partialReason, ...res.degraded].filter(Boolean);
      setFF({
        status: problems.length ? 'error' : 'ready',
        progress: 1,
        message: problems.length
          ? message('export.savedProblems', { count: res.files.length, reason: problems.join('; ') })
          : message('export.savedFiles', { count: res.files.length }),
      });
      if (problems.length) notify(`${sourceLabel(src)}: ${problems.join('; ')}`, 'warn', { sound: true });
    } catch (e) {
      setFF({ status: 'error', message: message('export.downloadReason', { reason: e.message || String(e) }) });
      notify(e.message ? message('export.downloadReason', { reason: e.message }) : message('export.downloadFailed'), 'error', { sound: true });
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = t('export.download'); }
    }
  }

  function render(s) {
    clear(root);
    root.appendChild(el('h2', { class: 'panel-title', text: t('export.title') }));

    const recordingActionsDisabled = deletingRecordings || ['running', 'loading'].includes(s.ffmpeg.status);
    if (s.recovery && s.recovery.length) root.appendChild(renderRecovery(s, recordingActionsDisabled));
    if (s.removed && s.removed.length) root.appendChild(renderRemoved(s, recordingActionsDisabled));

    root.appendChild(renderDownloadLocation(s));

    const vids = recordedVideos(s);
    const auds = recordedAudios(s);
    const totalRec = vids.length + auds.length;

    const exportMode = s.advancedMode ? s.exportMode : 'merge';
    const singleDisabled = s.videoSources.length !== 1;
    const modes = s.advancedMode ? [
      modeButton(exportMode, 'single', t('export.single'), singleDisabled),
      modeButton(exportMode, 'all', t('export.all')),
      modeButton(exportMode, 'merge', t('export.merge')),
    ] : [modeButton(exportMode, 'merge', t('export.save'))];
    root.appendChild(el('div', { class: 'segmented export-modes' }, modes));

    if (singleDisabled && exportMode === 'single') {
      // fall back so the user isn't stuck on a disabled mode
      update((st) => { st.exportMode = 'all'; });
      return;
    }

    const body = el('div', { class: 'export-body' });

    if (exportMode === 'single') body.appendChild(renderSingle(s, auds));
    else if (exportMode === 'all') body.appendChild(renderAll(s));
    else body.appendChild(renderMerge(s));

    root.appendChild(body);

    const ff = ffStatus(s);
    if (ff) root.appendChild(ff);

    root.appendChild(
      el('p', { class: 'muted tiny' }, [
        t('export.readyTracks', { count: totalRec }) + ' ',
        t('export.ffmpegHelp'),
      ])
    );

    root.appendChild(renderPeriodic(s));
  }

  function clearRecordingsButton(label, disabled, onClick) {
    return el('button', {
      type: 'button', class: 'btn small danger clear-recordings', disabled,
      title: label, 'aria-label': label, html: fa('trash'), onClick,
    });
  }

  async function deleteRecordings(list, recordings, options) {
    if (deletingRecordings) return;
    deletingRecordings = true;
    const recovered = list === 'recovery';
    const keyFor = recovered ? (recording) => recording.sourceId : recKey;
    let confirmed = false;
    const deleted = new Set();
    try {
      confirmed = await confirmAction({ ...options, focusCancel: true });
      if (!confirmed) return;
      update();
      for (const recording of recordings) {
        const key = keyFor(recording);
        try {
          if (recovered || idbAvailable()) await discardRecovered(key);
          deleted.add(key);
        } catch {
          // Leave takes that could not be marked visible for another attempt.
        }
      }
    } finally {
      deletingRecordings = false;
      if (confirmed) {
        update((s) => { s[list] = s[list].filter((recording) => !deleted.has(keyFor(recording))); });
      }
    }
    if (deleted.size < recordings.length) {
      notify(message(recovered ? 'export.discardFailed' : 'export.deleteRemovedFailed'), 'error');
    }
  }

  function renderRecovery(s, disabled) {
    const wrap = el('div', { class: 'recovery' });
    const recordings = s.recovery;
    wrap.appendChild(
      el('div', { class: 'recovery-head' }, [
        el('span', { html: fa('triangle-exclamation') }),
        el('strong', { text: t('export.recovered', { count: recordings.length }) }),
        clearRecordingsButton(t('export.discardAll'), disabled, () =>
          deleteRecordings('recovery', recordings, {
            title: t('export.discardAllTitle'),
            message: t('export.discardAllMessage'),
            confirmText: t('export.discardAllConfirm'),
          })
        ),
      ])
    );
    wrap.appendChild(
      el('p', { class: 'muted tiny' }, t('export.recoveryHelp'))
    );
    for (const meta of recordings) {
      wrap.appendChild(
        el('div', { class: 'export-item' }, [
          el('div', { class: 'ei-info' }, [
            el('span', { class: 'ei-name', text: sourceLabel(meta) || t('source.recording') }),
            el('span', { class: 'ei-meta', text: `${meta.ext || '?'} · ${formatBytes(meta.bytes || 0)}` }),
          ]),
          el('div', { class: 'recovery-actions' }, [
            el('button', {
              class: 'btn small', text: t('export.title'), disabled,
              onClick: () => runExport(() => exportRecovered(meta)),
            }),
            el('button', {
              class: 'btn small danger', text: t('export.discard'), disabled,
              onClick: () => deleteRecordings('recovery', [meta], {
                title: t('export.discardTitle'),
                message: t('export.discardMessage', { name: sourceLabel(meta) || t('source.recording') }),
                confirmText: t('export.discard'),
              }),
            }),
          ]),
        ])
      );
    }
    return wrap;
  }

  // Recordings whose source stream was deleted — kept (and highlighted) here so
  // the footage can still be downloaded, until the user deletes it explicitly.
  function renderRemoved(s, disabled) {
    const wrap = el('div', { class: 'removed-tracks' });
    const recordings = s.removed;
    wrap.appendChild(
      el('div', { class: 'removed-head' }, [
        el('span', { html: fa('trash-can-arrow-up') }),
        el('strong', { text: t('export.removed', { count: recordings.length }) }),
        clearRecordingsButton(t('export.deleteRemovedAll'), disabled, () =>
          deleteRecordings('removed', recordings, {
            title: t('export.deleteRemovedAllTitle'),
            message: t('export.deleteRemovedAllMessage'),
            confirmText: t('export.discardAllConfirm'),
          })
        ),
      ])
    );
    wrap.appendChild(
      el('p', { class: 'muted tiny' }, t('export.removedHelp'))
    );
    for (const src of recordings) {
      const outExt = src.mediaKind === 'audio' ? 'mp3' : src.rec.ext;
      wrap.appendChild(
        el('div', { class: 'export-item removed' }, [
          el('div', { class: 'ei-info' }, [
            el('span', { class: 'ei-name' }, [
              sourceLabel(src),
              el('span', { class: 'removed-badge', text: t('export.removedBadge') }),
            ]),
            el('span', { class: 'ei-meta', text: `${outExt} · ${formatBytes(src.rec.bytes || src.rec.size)}` }),
          ]),
          el('div', { class: 'recovery-actions' }, [
            el('button', {
              class: 'btn small', text: t('export.download'), disabled,
              onClick: (e) => downloadOne(src, e.target),
            }),
            el('button', {
              class: 'btn small danger', text: t('export.delete'), disabled,
              onClick: () => deleteRecordings('removed', [src], {
                title: t('export.deleteTitle'),
                message: t('export.deleteMessage', { name: sourceLabel(src) }),
                confirmText: t('export.delete'),
              }),
            }),
          ]),
        ])
      );
    }
    return wrap;
  }

  function renderDownloadLocation(s) {
    const d = s.download;
    const wrap = el('div', { class: 'download-loc' });
    wrap.appendChild(el('h3', { class: 'sub-title', text: t('export.downloadLocation') }));

    if (!d.supported) {
      wrap.appendChild(
        el('p', { class: 'muted tiny' },
          t('export.browserFolderHelp'))
      );
      return wrap;
    }

    wrap.appendChild(
      el('div', { class: 'dl-row' }, [
        el('span', { class: 'dl-icon', html: fa(d.mode === 'folder' ? 'folder' : 'download') }),
        el('span', { class: 'dl-name', text: d.mode === 'folder' ? d.name : t('export.browserDownloads') }),
      ])
    );

    if (d.mode === 'folder' && d.needsReconnect) {
      wrap.appendChild(
        el('button', {
          class: 'btn small', html: `${fa('rotate-right')}<span>${t('export.reconnectFolder')}</span>`,
          onClick: () => safeAction(reconnectDownloadDir),
        })
      );
    }
    if (d.mode === 'folder' && !d.available) {
      wrap.appendChild(
        el('p', { class: 'dl-warn' }, [
          el('span', { html: fa('triangle-exclamation') }),
          el('span', { text: t('export.folderGone', { name: d.name }) }),
        ])
      );
    }

    const actions = el('div', { class: 'dl-actions' }, [
      el('button', {
        class: 'btn small',
        html: `${fa('folder-open')}<span>${d.mode === 'folder' ? t('export.changeFolder') : t('export.chooseFolder')}</span>`,
        onClick: () => safeAction(chooseDownloadDir),
      }),
    ]);
    if (d.mode === 'folder') {
      actions.appendChild(
        el('button', { class: 'btn small', text: t('export.useBrowserDownloads'), onClick: () => safeAction(useBrowserDownloads) })
      );
    }
    wrap.appendChild(actions);
    return wrap;
  }

  function renderPeriodic(s) {
    const p = s.periodic;
    const wrap = el('div', { class: 'auto-export' });
    wrap.appendChild(el('h3', { class: 'sub-title', text: t('auto.title') }));

    const enable = el('input', {
      type: 'checkbox',
      checked: p.enabled,
      onChange: (e) => configurePeriodic({ enabled: e.target.checked }),
    });
    wrap.appendChild(
      el('label', { class: 'check-row' }, [
        enable,
        el('span', { html: `${fa('clock-rotate-left')} <span>${t('auto.enable')}</span>` }),
      ])
    );

    // Interval + live status only exist while enabled — keeping them out of the
    // DOM when off avoids the ticker fighting a re-render over the same element.
    if (p.enabled) {
      const minutes = el('input', {
        type: 'number',
        class: 'input-num',
        min: '0.5',
        step: '0.5',
        value: String(+(p.intervalSec / 60).toFixed(2)),
        title: t('auto.intervalLabel'),
        onChange: (e) => {
          const mins = parseFloat(e.target.value);
          if (!mins || mins <= 0) configurePeriodic({ enabled: false });
          else configurePeriodic({ enabled: true, intervalSec: Math.round(mins * 60) });
        },
      });
      wrap.appendChild(
        el('div', { class: 'auto-export-row' }, [
          el('span', { class: 'auto-export-label', text: t('auto.every') }),
          minutes,
          el('span', { class: 'auto-export-unit', text: t('auto.minutes') }),
        ])
      );

      const status = el('p', { class: 'muted tiny', dataset: { next: '1' } });
      wrap.appendChild(status);
    }

    wrap.appendChild(
      el('p', { class: 'muted tiny' },
        t('auto.help'))
    );
    return wrap;
  }

  // Live countdown + clip count (updated by the app ticker). The status element
  // is only present while auto-export is enabled.
  function tick() {
    const el2 = root.querySelector('[data-next]');
    if (!el2) return;
    const p = state.periodic;
    const secs = Math.max(0, Math.round((p.nextAt - Date.now()) / 1000));
    const recording = [...state.videoSources, ...state.audioSources].some(
      (x) => x.rec.status === 'recording'
    );
    const left = recording ? t('auto.nextClip', { seconds: secs }) : t('auto.waiting');
    el2.textContent = t('auto.clips', { count: p.count, next: left });
  }

  function renderSingle(s, auds) {
    const wrap = el('div', {});
    const video = s.videoSources[0];
    const ready = video && hasRecording(video);
    wrap.appendChild(
      el('p', { class: 'muted' },
        t('export.singleHelp'))
    );
    wrap.appendChild(
      el('div', { class: 'summary' }, [
        el('div', {}, t('export.summaryVideo', { name: video ? sourceLabel(video) : '—', ready: ready ? '✓' : t('export.notRecorded') })),
        el('div', {}, t('export.summaryAudio', { count: auds.length })),
      ])
    );
    wrap.appendChild(
      el('button', {
        class: 'btn primary block',
        disabled: !ready,
        text: t('export.combined'),
        onClick: () => runExport(singleExport),
      })
    );
    return wrap;
  }

  function renderAll(s) {
    const wrap = el('div', {});
    const all = [...s.videoSources, ...s.audioSources];
    const recs = all.filter(hasRecording);

    if (!recs.length) {
      wrap.appendChild(el('p', { class: 'muted hint' }, t('export.allEmpty')));
      return wrap;
    }

    const list = el('div', { class: 'export-list' });
    for (const src of recs) {
      const isAudio = src.mediaKind === 'audio';
      const outExt = isAudio ? 'mp3' : src.rec.ext;
      list.appendChild(
        el('div', { class: 'export-item' }, [
          el('div', { class: 'ei-info' }, [
            el('span', { class: 'ei-name', text: sourceLabel(src) }),
            el('span', { class: 'ei-meta', text: `${outExt} · ${formatBytes(src.rec.bytes || src.rec.size)}` }),
          ]),
          el('button', {
            class: 'btn small',
            text: t('export.download'),
            onClick: (e) => downloadOne(src, e.target),
          }),
        ])
      );
    }
    wrap.appendChild(list);
    wrap.appendChild(
      el('button', {
        class: 'btn primary block',
        text: t('export.downloadZip', { count: recs.length }),
        onClick: () => runExport(exportAll),
      })
    );
    return wrap;
  }

  function renderMerge(s) {
    const wrap = el('div', {});
    const vids = recordedVideos(s);
    const advancedMode = s.advancedMode;
    const auds = advancedMode ? recordedAudios(s) : null;

    wrap.appendChild(
      el('p', { class: 'muted' }, t(advancedMode ? 'export.mergeHelp' : 'export.saveHelp'))
    );

    if (!vids.length) {
      wrap.appendChild(el('p', { class: 'muted hint' }, t('export.mergeEmpty')));
      return wrap;
    }

    for (const v of vids) {
      const available = auds ?? mergeAudioTracks(v.id, advancedMode);
      const assigned = s.mergeAssignments[v.id] || [];
      const block = el('div', { class: 'merge-block' });
      block.appendChild(
        el('div', { class: 'merge-video' }, [
          el('span', { class: 'mv-icon', html: fa('film') }),
          el('span', { text: sourceLabel(v) }),
        ])
      );
      if (!available.length) {
        const messageKey = advancedMode ? 'export.mergeNoAudio' : 'export.noLinkedAudio';
        block.appendChild(el('div', { class: 'muted tiny' }, t(messageKey)));
      }
      for (const a of available) {
        const interaction = advancedMode ? {
          onChange: (e) =>
            update((st) => {
              const cur = new Set(st.mergeAssignments[v.id] || []);
              if (e.target.checked) cur.add(a.id);
              else cur.delete(a.id);
              st.mergeAssignments[v.id] = [...cur];
            }),
        } : {
          id: 'merge-linked-audio-' + v.id,
          'aria-disabled': 'true',
          title: t('export.switchToAdvanced'),
          onClick: (e) => {
            e.preventDefault();
            const input = e.currentTarget;
            const focused = document.activeElement === input;
            notify(message('export.switchToAdvanced'));
            if (focused) document.getElementById(input.id)?.focus({ preventScroll: true });
          },
        };
        const cb = el('input', {
          type: 'checkbox',
          checked: !advancedMode || assigned.includes(a.id),
          ...interaction,
        });
        block.appendChild(
          el('label', { class: 'check-row tiny' }, [cb, el('span', { text: sourceLabel(a) })])
        );
      }
      wrap.appendChild(block);
    }

    wrap.appendChild(
      el('button', {
        class: 'btn primary block',
        text:
          vids.length === 1
            ? t('export.mergeOne')
            : t('export.mergeZip', { count: vids.length }),
        onClick: () => runExport(mergeExport),
      })
    );
    return wrap;
  }

  return { render, tick };
}
