/**
 * @file src/components/reference/format.ts
 * @author Asifur Rahman
 * @description Display helpers for the Reference page: signed numbers with a real minus sign, m:ss
 * times and Hz or kHz labels.
 */

/** "−8.2" with a real minus sign, or a dash for -Infinity / NaN. */
export function signed(n: number, digits = 1, plus = false): string {
  if (!Number.isFinite(n)) return '—';
  const v = n.toFixed(digits);
  if (Number(v) === 0) return (0).toFixed(digits);
  return n < 0 ? `−${v.slice(1)}` : plus ? `+${v}` : v;
}

/** "3:42" from seconds. */
export function formatTime(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/** "60 Hz" or "2.5 kHz". */
export const hzLabel = (f: number): string =>
  f >= 1000 ? `${Number((f / 1000).toFixed(1))} kHz` : `${Math.round(f)} Hz`;
