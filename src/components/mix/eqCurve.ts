/**
 * @file src/components/mix/eqCurve.ts
 * @author Asifur Rahman
 * @description Pure helpers that turn a track's EQ bands into an approximate gain curve and an SVG
 * path for the EqSuggestions chart. Exports EQ_VIEW, eqGainAt and eqCurvePath.
 *
 * The curve is an illustration, not a real filter response: high-pass, bell and shelf bands are
 * each approximated with a simple function of the distance in octaves.
 */

import type { EqBand } from '@/content/mix';

/** The curve is drawn in a 400 × 120 box: 20 Hz to 20 kHz across, 0 dB at y = 60. */
export const EQ_VIEW = { width: 400, height: 120 } as const;

/** Gain in dB of a set of bands at one frequency. A sketch, not a real filter response. */
export function eqGainAt(bands: readonly EqBand[], f: number): number {
  let db = 0;
  for (const b of bands) {
    const octaves = Math.log2(f / b.freq);
    if (b.type === 'hp') db += f < b.freq ? Math.max(-30, 18 * octaves) : 0;
    else if (b.type === 'bell') db += b.gain * Math.exp(-0.5 * (octaves / 0.55) ** 2);
    else db += b.gain / (1 + Math.exp(-octaves * 3));
  }
  return db;
}

/** SVG path for the bands, sampled at 101 points on a log axis from 20 Hz to 20 kHz. */
export function eqCurvePath(bands: readonly EqBand[]): string {
  const points: string[] = [];
  for (let i = 0; i <= 100; i++) {
    const f = 20 * 1000 ** (i / 100);
    const y = Math.max(4, Math.min(116, 60 - eqGainAt(bands, f) * 5));
    points.push(`${i === 0 ? 'M' : 'L'}${i * 4} ${y.toFixed(1)}`);
  }
  return points.join(' ');
}
