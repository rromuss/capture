// Lightweight confirmation modal for destructive actions.
//
// Usage:  if (await confirmAction({ title, message, confirmText })) { ... }
// Resolves true on confirm, false on cancel / Esc / backdrop click.

import { sourceLabel, t } from '../i18n.js';
import { el } from '../util/dom.js';

export function confirmAction({
  title = t('confirm.title'),
  message = '',
  confirmText = t('confirm.confirm'),
  cancelText = t('confirm.cancel'),
  danger = true,
} = {}) {
  return new Promise((resolve) => {
    const prevFocus = document.activeElement;

    const close = (val) => {
      document.removeEventListener('keydown', onKey, true);
      overlay.remove();
      if (prevFocus && prevFocus.focus) {
        try { prevFocus.focus(); } catch { /* ignore */ }
      }
      resolve(val);
    };

    // Capture keys so a stream hotkey / typing can't leak past the dialog.
    const onKey = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(false); return; }
      if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); close(true); return; }
      e.stopPropagation();
    };

    const confirmBtn = el('button', {
      class: `btn ${danger ? 'danger' : 'primary'}`, text: confirmText,
      onClick: () => close(true),
    });
    const cancelBtn = el('button', { class: 'btn', text: cancelText, onClick: () => close(false) });

    const dialog = el('div', {
      class: 'confirm-dialog', role: 'alertdialog', 'aria-modal': 'true',
    }, [
      el('h3', { class: 'confirm-title', text: title }),
      message ? el('p', { class: 'confirm-msg', text: message }) : null,
      el('div', { class: 'confirm-actions' }, [cancelBtn, confirmBtn]),
    ]);

    const overlay = el('div', {
      class: 'confirm-overlay',
      onClick: (e) => { if (e.target === overlay) close(false); },
    }, [dialog]);

    document.body.appendChild(overlay);
    document.addEventListener('keydown', onKey, true);
    confirmBtn.focus();
  });
}

/** Confirm removing a capture source; notes when its recording is kept. */
export function confirmRemoveSource(source) {
  const recording = source.rec && source.rec.status !== 'idle' &&
    (source.rec.status === 'recording' || source.rec.status === 'paused');
  const kept = source.rec && source.rec.hasData;
  let message = t('confirm.removeMessage', { name: sourceLabel(source) });
  if (recording) message = t('confirm.removeActive', { name: sourceLabel(source) });
  if (kept) message += t('confirm.keepFootage');
  return confirmAction({ title: t('confirm.removeTitle'), message, confirmText: t('controls.remove') });
}
