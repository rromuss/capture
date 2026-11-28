// Formatting helpers.
import { t } from '../i18n.js';

export function pad2(n) {
  return String(n).padStart(2, '0');
}

/** ms -> "M:SS" or "H:MM:SS" */
export function formatDuration(ms) {
  const total = Math.floor((ms || 0) / 1000);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return h > 0 ? `${h}:${pad2(m)}:${pad2(s)}` : `${pad2(m)}:${pad2(s)}`;
}

export function formatNumber(value, fractionDigits = 0) {
  return value.toFixed(fractionDigits).replace('.', t('unit.decimalSeparator'));
}

export function formatBytes(n) {
  const units = ['unit.bytes', 'unit.kilobytes', 'unit.megabytes', 'unit.gigabytes'];
  let i = 0;
  let v = n || 0;
  while (v >= 1024 && i < units.length - 1) {
    v /= 1024;
    i += 1;
  }
  return `${formatNumber(v, i > 0 && v < 10 ? 1 : 0)} ${t(units[i])}`;
}

export function formatRes(w, h) {
  if (!w || !h) return '—';
  return `${w}×${h}`;
}

/** Pick a file extension from a MIME type. */
export function extFromMime(mime) {
  if (!mime) return 'webm';
  if (mime.includes('mp4')) return 'mp4';
  if (mime.includes('x-matroska')) return 'mkv';
  if (mime.includes('webm')) return 'webm';
  if (mime.includes('ogg')) return 'ogg';
  return 'webm';
}

export const TRACK_NAME_LIMIT = 100;

export function trackName(value) {
  return Array.from(value.replace(/[\r\n]+/g, ' ').trim()).slice(0, TRACK_NAME_LIMIT).join('');
}

/** Make a label safe for a filename. */
export function safeName(s) {
  return (
    (s || 'track')
      .normalize('NFC')
      .replace(/[^\p{L}\p{M}\p{N}_. -]+/gu, '')
      .trim()
      .replace(/\s+/g, '-')
      .match(/^.{0,60}/u)[0] || 'track'
  );
}

/** Preserve title spacing and punctuation while producing a portable file stem. */
export function recordingFileStem(title) {
  const safeTitle = (title || '')
    .trimStart()
    .replace(/^(?:video|audio|видео|аудио)\s+[-–—]\s*/iu, '')
    .replace(/[\x00-\x1f\x7f<>:"/\\|?*]+/g, ' ')
    .trim()
    .normalize('NFC');
  // Leave room for the extension and a numeric suffix within 255 UTF-8 bytes.
  const { read } = new TextEncoder().encodeInto(safeTitle, new Uint8Array(240));
  const stem = safeTitle.slice(0, read).replace(/[. ]+$/, '') || 'track';
  return /^(?:con|prn|aux|nul|com[1-9¹²³]|lpt[1-9¹²³])(?:\.|$)/i.test(stem) ? '_' + stem : stem;
}
