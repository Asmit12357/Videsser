const UNITS = ['B', 'KB', 'MB', 'GB', 'TB'] as const;

/** 1536 -> "1.5 KB". Uses 1024-based units, matching what Windows and most players show. */
export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), UNITS.length - 1);
  const value = bytes / 1024 ** i;
  if (i === 0) return `${Math.round(value)} B`;
  return `${value.toFixed(i >= 3 ? 2 : 1)} ${UNITS[i]}`;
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
  if (!Number.isFinite(secondsLeft) || secondsLeft < 45) return 'Less than a minute left';
  if (secondsLeft >= 90 * 60) {
    const hours = Math.round(secondsLeft / 1800) / 2;
    return `About ${hours} hours left`;
  }
  const minutes = Math.ceil(secondsLeft / 60);
  return minutes === 1 ? 'About 1 minute left' : `About ${minutes} minutes left`;
}

/** Turns a typed number and unit into bytes, or null when the input isn't usable. */
export function parseSizeToBytes(value: number, unit: 'KB' | 'MB' | 'GB'): number | null {
  if (!Number.isFinite(value) || value <= 0) return null;
  const power = { KB: 1, MB: 2, GB: 3 }[unit];
  return value * 1024 ** power;
}
