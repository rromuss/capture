// Settings modal for language, interface mode, and appearance.

import { t } from '../i18n.js';
import { state, update } from '../state.js';
import { el, clear, fa } from '../util/dom.js';

export function createSettingsPanel(root) {
  let renderedKey = '';

  function close() {
    update((s) => { s.settingsOpen = false; });
  }

  function themeSeg(s) {
    const btn = (label, value, icon) =>
      el('button', {
        id: `settings-theme-${value}`,
        class: `seg ${s.theme === value ? 'active' : ''}`,
        html: `${fa(icon)}<span>${label}</span>`,
        onClick: () => update((st) => { st.theme = value; }),
      });
    return el('div', { class: 'segmented' }, [
      btn(t('settings.light'), 'light', 'sun'),
      btn(t('settings.dark'), 'dark', 'moon'),
    ]);
  }

  function render(s) {
    const key = s.settingsOpen ? `${s.locale}/${s.advancedMode}/${s.lowHardware}/${s.theme}/${s.contrast}` : '';
    if (key === renderedKey) return;
    const wasOpen = Boolean(renderedKey);
    const focused = root.contains(document.activeElement) ? document.activeElement.id : '';
    renderedKey = key;
    clear(root);
    if (!s.settingsOpen) {
      document.getElementById('open-settings')?.focus();
      return;
    }

    const overlay = el('div', {
      class: 'modal-overlay',
      onClick: (e) => { if (e.target === overlay) close(); },
    });

    const hc = el('input', {
      id: 'settings-contrast',
      type: 'checkbox',
      checked: s.contrast === 'high',
      onChange: (e) => update((st) => { st.contrast = e.target.checked ? 'high' : 'normal'; }),
    });

    const language = el('div', {
      id: 'settings-language', class: 'segmented', role: 'group', 'aria-labelledby': 'settings-language-label',
    }, [
      ['en', 'English'],
      ['ru', 'Русский'],
    ].map(([locale, label]) => el('button', {
      type: 'button', id: `settings-language-${locale}`, lang: locale,
      class: `seg ${s.locale === locale ? 'active' : ''}`,
      'aria-pressed': String(s.locale === locale),
      text: label,
      onClick: () => update((st) => { st.locale = locale; }),
    })));

    const interfaceMode = el('div', {
      class: 'segmented', role: 'group', 'aria-labelledby': 'settings-mode-label',
    }, [
      ['simple', false, t('settings.simpleMode')],
      ['advanced', true, t('settings.advancedMode')],
    ].map(([id, value, label]) => el('button', {
      type: 'button', id: `settings-mode-${id}`,
      class: `seg ${s.advancedMode === value ? 'active' : ''}`,
      'aria-pressed': String(s.advancedMode === value),
      text: label,
      onClick: () => update((st) => { st.advancedMode = value; }),
    })));

    const modal = el('div', {
      class: 'modal', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'settings-title',
      onKeyDown: (e) => {
        if (e.key !== 'Tab') return;
        const controls = e.currentTarget.querySelectorAll('button, select, input');
        const first = controls[0];
        const last = controls[controls.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      },
    }, [
      el('div', { class: 'modal-head' }, [
        el('h2', { id: 'settings-title', class: 'panel-title', text: t('settings.title') }),
        el('button', { id: 'settings-close', class: 'btn small', title: t('settings.close'), html: fa('xmark'), onClick: close }),
      ]),
      el('div', { class: 'modal-body' }, [
        el('div', { class: 'field' }, [
          el('span', { id: 'settings-language-label', class: 'field-caption', text: t('settings.language') }),
          language,
        ]),
        el('div', { class: 'field' }, [
          el('span', { id: 'settings-mode-label', class: 'field-caption', text: t('settings.interfaceMode') }),
          interfaceMode,
        ]),
        el('label', { class: 'check-row' }, [
          el('input', { id: 'settings-low-hardware', type: 'checkbox', checked: s.lowHardware,
            onChange: (e) => update((st) => { st.lowHardware = e.target.checked; }) }),
          el('span', { text: t('settings.lowHardware') }),
        ]),
        el('p', { class: 'muted tiny' }, t('settings.lowHardwareHelp')),
        el('div', { class: 'field' }, [el('label', { text: t('settings.appearance') }), themeSeg(s)]),
        el('label', { class: 'check-row' }, [
          hc,
          el('span', { text: t('settings.highContrast') }),
        ]),
        el('p', { class: 'muted tiny' }, t('settings.highContrastHelp')),
      ]),
    ]);

    overlay.appendChild(modal);
    root.appendChild(overlay);
    if (!wasOpen) language.querySelector('[aria-pressed="true"]')?.focus();
    else if (focused) document.getElementById(focused)?.focus();
  }

  // Close on Escape while open.
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && state.settingsOpen) close();
  });

  return { render };
}
