// Top toolbar: add sources, quick-start, global record controls, view toggle.

import { message, t } from '../i18n.js';
import { state, update, notify } from '../state.js';
import { el, fa } from '../util/dom.js';
import {
  quickStartDefault,
  addCamera,
  addDisplay,
  addMicrophone,
} from '../sources.js';
import { startRecording, stopRecording, pauseRecording, resumeRecording } from '../recorder.js';

function closeMenus() {
  document.querySelectorAll('.menu-pop').forEach((m) => m.remove());
}

document.addEventListener('click', (e) => {
  if (!e.target.closest('.menu-pop') && !e.target.closest('[data-menu-anchor]')) closeMenus();
});

function openMenu(anchor, items) {
  closeMenus();
  const rect = anchor.getBoundingClientRect();
  const pop = el(
    'div',
    { class: 'menu-pop', style: { top: `${rect.bottom + 4}px`, left: `${rect.left}px` } },
    items.map((it) =>
      el('button', {
        class: 'menu-item',
        text: it.label,
        onClick: () => {
          closeMenus();
          it.onSelect();
        },
      })
    )
  );
  document.body.appendChild(pop);
}

export function createToolbar(root) {
  async function guard(promise, label) {
    try {
      await promise;
    } catch (e) {
      if (e && e.name === 'NotAllowedError') notify(message('toolbar.denied', { action: label }), 'warn');
      else notify(e.message || message('toolbar.failure', { action: label }), 'error');
    }
  }

  function cameraMenu(e) {
    const cams = state.devices.cameras;
    const items = [{ label: t('toolbar.defaultCamera'), onSelect: () => guard(addCamera(), t('toolbar.addCamera')) }];
    cams.forEach((d, i) => {
      if (d.deviceId) {
        items.push({
          label: d.label || t('source.cameraNumber', { number: i + 1 }),
          onSelect: () => guard(addCamera(d.deviceId), t('toolbar.addCamera')),
        });
      }
    });
    openMenu(e.currentTarget, items);
  }

  function micMenu(e) {
    const mics = state.devices.mics;
    const items = [{ label: t('toolbar.defaultMic'), onSelect: () => guard(addMicrophone(), t('toolbar.addMic')) }];
    mics.forEach((d, i) => {
      if (d.deviceId) {
        items.push({
          label: d.label || t('source.micNumber', { number: i + 1 }),
          onSelect: () => guard(addMicrophone(d.deviceId), t('toolbar.addMic')),
        });
      }
    });
    openMenu(e.currentTarget, items);
  }

  // Global record controls
  function allSources() {
    return [...state.videoSources, ...state.audioSources];
  }
  function recordAll() {
    const sources = allSources();
    if (sources.some((source) => source._applyingVideoConstraints)) return;
    sources.forEach((s) => {
      if (s.rec.status === 'idle' || s.rec.status === 'stopped') startRecording(s);
    });
  }
  function pauseAll() {
    const anyRecording = allSources().some((s) => s.rec.status === 'recording');
    allSources().forEach((s) => {
      if (anyRecording && s.rec.status === 'recording') pauseRecording(s);
      else if (!anyRecording && s.rec.status === 'paused') resumeRecording(s);
    });
  }
  async function stopAll() {
    await Promise.all(allSources().map((s) => stopRecording(s)));
  }

  function render(s) {
    const sources = allSources();
    const anyActive = sources.some(
      (x) => x.rec.status === 'recording' || x.rec.status === 'paused'
    );
    const anyRecording = sources.some((x) => x.rec.status === 'recording');

    root.replaceChildren(
      el('div', { class: 'brand-lockup' }, [
        el('div', { class: 'brand-col' }, [
          el('button', {
            type: 'button', class: 'brand-home', title: t('toolbar.reload'),
            ariaLabel: t('toolbar.reloadName'), onClick: () => location.reload(),
          }, [
            el('img', {
              class: 'cap-banner banner--dark', alt: 'Capture',
              src: '../media/imgs/Capture%20Dark%20Banner.png',
            }),
            el('img', {
              class: 'cap-banner banner--light', alt: 'Capture',
              src: '../media/imgs/Capture%20Light%20Banner.png',
            }),
          ]),
          el('span', {
            class: 'app-version',
            title: t('toolbar.version'),
            text: s.version ? `v${s.version}` : '',
          }),
        ]),
        el('div', { class: 'brand-credits' }, [
          el('a', {
            class: 'magma-link', href: 'https://magmalabs.dev',
            target: '_blank', rel: 'noopener noreferrer', ariaLabel: t('toolbar.magma'),
          }, [
            el('img', {
              class: 'magma-banner banner--dark', alt: t('toolbar.magma'),
              src: '../media/imgs/By%20Magma%20Labs%20Dark.png',
            }),
            el('img', {
              class: 'magma-banner banner--light', alt: t('toolbar.magma'),
              src: '../media/imgs/By%20Magma%20Labs%20Light.png',
            }),
          ]),
          el('a', {
            class: 'romus-link', href: 'https://github.com/rromuss',
            target: '_blank', rel: 'noopener noreferrer', text: 'By RomuS',
          }),
        ]),
      ]),

      el('div', { class: 'tb-group' }, [
        el('button', {
          class: 'btn primary',
          html: `${fa('bolt')}<span>${t('toolbar.quickStart')}</span>`,
          title: t('toolbar.quickStartHelp'),
          onClick: () => guard(quickStartDefault(), t('toolbar.quickStart')),
        }),
      ]),

      el('div', { class: 'tb-group' }, [
        el('button', {
          class: 'btn', dataset: { menuAnchor: '1' },
          html: `${fa('video')}<span>${t('source.camera')}</span>${fa('caret-down')}`, onClick: cameraMenu,
        }),
        el('button', {
          class: 'btn', html: `${fa('display')}<span>${t('source.screen')}</span>`,
          title: t('toolbar.screenHelp'),
          onClick: () => guard(addDisplay(), t('toolbar.addScreen')),
        }),
        el('button', {
          class: 'btn', dataset: { menuAnchor: '1' }, title: t('source.microphone'),
          html: `${fa('microphone')}<span>${t('toolbar.mic')}</span>${fa('caret-down')}`, onClick: micMenu,
        }),
      ]),

      el('div', { class: 'tb-spacer' }),

      el('div', { class: 'tb-group' }, [
        el('button', {
          class: 'btn rec', disabled: !sources.length || sources.some((source) => source._applyingVideoConstraints),
          html: `${fa('circle')}<span>${t('toolbar.recordAll')}</span>`, onClick: recordAll,
        }),
        el('button', {
          class: 'btn', disabled: !anyActive,
          title: t(anyRecording ? 'toolbar.pauseHelp' : 'toolbar.resumeHelp'),
          html: anyRecording ? `${fa('pause')}<span>${t('toolbar.pauseAll')}</span>` : `${fa('play')}<span>${t('toolbar.resumeAll')}</span>`,
          onClick: pauseAll,
        }),
        el('button', {
          class: 'btn', disabled: !anyActive, title: t('toolbar.stopHelp'),
          html: `${fa('stop')}<span>${t('toolbar.stopAll')}</span>`, onClick: () => stopAll(),
        }),
      ]),

      el('div', { class: 'tb-group view-toggle' }, [
        el('button', {
          class: `seg ${s.view === 'grid' ? 'active' : ''}`,
          html: `${fa('table-cells-large')}<span>${t('toolbar.grid')}</span>`, onClick: () => update((st) => { st.view = 'grid'; }),
        }),
        el('button', {
          class: `seg ${s.view === 'speaker' ? 'active' : ''}`,
          html: `${fa('user-large')}<span>${t('toolbar.speaker')}</span>`, onClick: () => update((st) => { st.view = 'speaker'; }),
        }),
      ]),

      el('div', { class: 'tb-group' }, [
        el('button', {
          id: 'open-settings', class: 'btn', title: t('settings.title'), html: fa('gear'),
          onClick: () => update((st) => { st.settingsOpen = true; }),
        }),
      ])
    );
  }

  return { render };
}
