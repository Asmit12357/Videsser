import { msg } from './messages';

const UNIT_COUNT = 5; // B, KB, MB, GB, TB

/** A number with the page's decimal mark, so French shows "1,5" where English shows "1.5". */
function decimal(text: string): string {
  return text.replace('.', msg('decimal'));
}

/** 1536 -> "1.5 KB". Uses 1024-based units, matching what Windows and most players show. */
export function formatBytes(bytes: number): string {
  const units = msg('units').split(' ');
  if (!Number.isFinite(bytes) || bytes <= 0) return `0 ${units[0]}`;
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), UNIT_COUNT - 1);
  const value = bytes / 1024 ** i;
  if (i === 0) return `${Math.round(value)} ${units[0]}`;
  return `${decimal(value.toFixed(i >= 3 ? 2 : 1))} ${units[i]}`;
}

/** Percent saved, rounded. Negative means the output grew. */
export function savedPercent(original: number, compressed: number): number {
  if (original <= 0) return 0;
  return Math.round((1 - compressed / original) * 100);
}

/** 125 -> "2:05", 3725 -> "1:02:05" */
export function formatDuration(totalSeconds: number): string {
  const s = Math.max(0, Math.round(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = String(s % 60).padStart(2, '0');
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${sec}` : `${m}:${sec}`;
}

/** Rough time left: whole minutes up to 90 of them, then half hours. */
export function etaText(secondsLeft: number): string {
  if (!Number.isFinite(secondsLeft) || secondsLeft < 45) return msg('etaUnderMinute');
  if (secondsLeft >= 90 * 60) {
    const hours = Math.round(secondsLeft / 1800) / 2;
    return msg('etaHours', { hours: decimal(String(hours)) });
  }
  const minutes = Math.ceil(secondsLeft / 60);
  return minutes === 1 ? msg('etaOneMinute') : msg('etaMinutes', { minutes });
}

/** Turns a typed number and unit into bytes, or null when the input isn't usable. */
export function parseSizeToBytes(value: number, unit: 'KB' | 'MB' | 'GB'): number | null {
  if (!Number.isFinite(value) || value <= 0) return null;
  const power = { KB: 1, MB: 2, GB: 3 }[unit];
  return value * 1024 ** power;
}
