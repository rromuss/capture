// Lightweight confirmation modal for destructive actions.
//
// Usage:  if (await confirmAction({ title, message, confirmText })) { ... }
// Resolves true on confirm, false on cancel / Esc / backdrop click.

import { sourceLabel, t } from '../i18n.js';
import { el, uid } from '../util/dom.js';

export function confirmAction({
  title = t('confirm.title'),
  message = '',
  confirmText = t('confirm.confirm'),
  cancelText = t('confirm.cancel'),
  danger = true,
  focusCancel = false,
} = {}) {
  return new Promise((resolve) => {
    const prevFocus = document.activeElement;
    const id = uid('confirm');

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
      if (e.key === 'Enter' && !focusCancel) { e.preventDefault(); e.stopPropagation(); close(true); return; }
      if (e.key === 'Tab') {
        e.preventDefault();
        (document.activeElement === cancelBtn ? confirmBtn : cancelBtn).focus();
      }
      e.stopPropagation();
    };

    const confirmBtn = el('button', {
      class: `btn ${danger ? 'danger' : 'primary'}`, text: confirmText,
      onClick: () => close(true),
    });
    const cancelBtn = el('button', { class: 'btn', text: cancelText, onClick: () => close(false) });

    const dialog = el('div', {
      class: 'confirm-dialog', role: 'alertdialog', 'aria-modal': 'true',
      'aria-labelledby': id + '-title', 'aria-describedby': message ? id + '-message' : null,
    }, [
      el('h3', { id: id + '-title', class: 'confirm-title', text: title }),
      message ? el('p', { id: id + '-message', class: 'confirm-msg', text: message }) : null,
      el('div', { class: 'confirm-actions' }, [cancelBtn, confirmBtn]),
    ]);

    const overlay = el('div', {
      class: 'confirm-overlay',
      onClick: (e) => { if (e.target === overlay) close(false); },
    }, [dialog]);

    document.body.appendChild(overlay);
    document.addEventListener('keydown', onKey, true);
    (focusCancel ? cancelBtn : confirmBtn).focus();
  });
}

/** Confirm removing a source or its linked pair from the session. */
export function confirmRemoveSource(source, linkedAudio) {
  const tracks = linkedAudio ? [source, linkedAudio] : [source];
  const recording = tracks.some(({ rec }) => rec?.status === 'recording' || rec?.status === 'paused');
  const kept = tracks.some(({ rec }) => rec?.hasData);
  if (linkedAudio) {
    let message = t('confirm.removePairMessage', { video: sourceLabel(source), audio: sourceLabel(linkedAudio) });
    if (recording) message += t('confirm.stopPair');
    if (recording || kept) message += t('confirm.keepPairFootage');
    return confirmAction({
      title: t('confirm.removePairTitle'), message,
      confirmText: t('confirm.removePair'), focusCancel: true,
    });
  }
  let message = t(recording ? 'confirm.removeActive' : 'confirm.removeMessage', { name: sourceLabel(source) });
  if (kept) message += t('confirm.keepFootage');
  return confirmAction({ title: t('confirm.removeTitle'), message, confirmText: t('controls.remove') });
}
