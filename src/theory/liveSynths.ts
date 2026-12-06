/**
 * @file src/theory/liveSynths.ts
 * @author Asifur Rahman
 * @description The curves behind the drawings in the "Live's synths" notes: what FM does to a sine,
 * and a small wavetable to move through. Pure maths, so the drawings and the tests share it.
 */

const TAU = Math.PI * 2;

/**
 * One sample of two-oscillator FM: a sine carrier whose phase is pushed by a sine modulator.
 * `t` is the position in the carrier's cycle (1 = one cycle), `ratio` is the modulator's
 * frequency as a multiple of the carrier's, and `index` is how hard it pushes (0 = none).
 */
export function fmSample(t: number, ratio: number, index: number): number {
  return Math.sin(TAU * t + index * Math.sin(TAU * ratio * t));
}

/**
 * How many harmonics matter for a given FM index: Carson's rule of thumb, index + 1 sidebands
 * on each side of the carrier. More index, more harmonics, brighter sound.
 */
export function fmSidebands(index: number): number {
  return Math.max(0, Math.ceil(index)) + 1;
}

/** Harmonics summed per wavetable sample: enough for each shape to read clearly in a drawing. */
const HARMONICS = 15;

/** The level of harmonic `n` (1 = the fundamental) in each basic shape, signed. */
const SHAPES: readonly ((n: number) => number)[] = [
  (n) => (n === 1 ? 1 : 0), // sine
  (n) => (n % 2 ? ((n - 1) % 4 === 0 ? 1 : -1) / (n * n) : 0), // triangle
  (n) => 0.6 / n, // saw
  (n) => (n % 2 ? 0.75 / n : 0), // square
];

export const TABLE_SHAPES = ['Sine', 'Triangle', 'Saw', 'Square'] as const;

/**
 * One sample of a four-shape wavetable (sine, triangle, saw, square) at `position` 0…1.
 * Between two shapes the harmonics crossfade, which is what moving the position through a
 * wavetable does. `t` is the place in the cycle, 0…1.
 */
export function tableSample(position: number, t: number): number {
  const p = Math.min(1, Math.max(0, position)) * (SHAPES.length - 1);
  const i = Math.min(SHAPES.length - 2, Math.floor(p));
  const mix = p - i;
  const a = SHAPES[i]!;
  const b = SHAPES[i + 1]!;
  let y = 0;
  for (let n = 1; n <= HARMONICS; n++) {
    y += ((1 - mix) * a(n) + mix * b(n)) * Math.sin(TAU * n * t);
  }
  return y;
}

/**
 * A cycling envelope like Drift's: it rises, holds and falls, over and over. `tilt` 0…1 moves
 * the peak from the start of the cycle to the end, and `hold` 0…1 is the share of the cycle
 * spent at the top. `t` is in cycles. Returns 0…1.
 */
export function cyclingEnvelope(t: number, tilt: number, hold: number): number {
  const x = t - Math.floor(t);
  // Hold is capped at 95 %, so part of every cycle still rises or falls.
  const moving = 1 - Math.min(0.95, Math.max(0, hold));
  const rise = moving * Math.min(1, Math.max(0, tilt));
  const top = rise + (1 - moving);
  if (x < rise) return x / rise;
  if (x < top) return 1;
  return 1 - (x - top) / (1 - top);
}
