import { hasMajorThird, type Scale } from './scales';

export interface Progression {
  title: string;
  vibe: string;
  /** Scale degrees, 0-based (0 = I or i). */
  degrees: readonly number[];
}

export const MAJOR_PROGRESSIONS: readonly Progression[] = [
  {
    title: 'The four-chord loop',
    vibe: 'Familiar and open. Works on almost anything',
    degrees: [0, 4, 5, 3],
  },
  { title: 'Start on the minor', vibe: 'Same four chords, more emotional', degrees: [5, 3, 0, 4] },
  {
    title: 'Two-chord vamp',
    vibe: 'From your notes: Fmaj7 to Cmaj7 in C. Try it with 7ths on',
    degrees: [3, 0],
  },
  { title: 'Two, five, one', vibe: 'Smooth and jazzy. Best with 7ths on', degrees: [1, 4, 0] },
  { title: 'Rise and resolve', vibe: 'Climbs away, then pulls back home', degrees: [0, 3, 5, 4] },
  { title: 'Doo-wop turn', vibe: 'Warm, old-school movement', degrees: [0, 5, 3, 4] },
];

export const MINOR_PROGRESSIONS: readonly Progression[] = [
  {
    title: 'Deep loop',
    vibe: 'Rolling and moody. A solid house starting point',
    degrees: [0, 5, 2, 6],
  },
  { title: 'Two-chord vamp', vibe: 'Leaves room for bass and vocals', degrees: [0, 3] },
  { title: 'Dark climb', vibe: 'Steps down and back for tension', degrees: [0, 6, 5, 6] },
  { title: 'Soulful turn', vibe: 'Minor start that opens up', degrees: [0, 3, 6, 2] },
  { title: 'Late lift', vibe: 'Holds back, then lands on home', degrees: [5, 6, 0, 0] },
  { title: 'Walk down', vibe: 'Falls step by step', degrees: [0, 6, 5, 4] },
];

/** The starting loops offered for a scale. Non-heptatonic scales get none. */
export function progressionsFor(scale: Scale): readonly Progression[] {
  if (scale.intervals.length !== 7) return [];
  return hasMajorThird(scale) ? MAJOR_PROGRESSIONS : MINOR_PROGRESSIONS;
}

/**
 * Which chord (index into the progression) sounds at a given step.
 * `changeEvery` is in 16th steps: 16 = one chord per bar.
 */
export function chordIndexAt(
  bar: number,
  step: number,
  changeEvery: number,
  length: number,
): number {
  if (length <= 0) return -1;
  return Math.floor((bar * 16 + step) / changeEvery) % length;
}

/** How many bars one pass of the progression lasts, e.g. 4 chords at one bar each = 4. */
export function loopBars(length: number, changeEvery: number): number {
  return Math.max(0, (length * changeEvery) / 16);
}

/** Validates degrees coming from outside (for example an AI response). */
export function isValidDegreeList(x: unknown): x is number[] {
  return (
    Array.isArray(x) &&
    x.length >= 2 &&
    x.length <= 8 &&
    x.every((d) => Number.isInteger(d) && d >= 0 && d <= 6)
  );
}
