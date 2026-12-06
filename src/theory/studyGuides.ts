/**
 * @file src/theory/studyGuides.ts
 * @author Asifur Rahman
 * @description Small maths behind the drawings in three study guides: tension and drops, pads, and
 * speech. Like `engineering.ts`, these are textbook shapes, good enough to draw the idea correctly.
 */

import { eqGain } from './engineering';
import { envelopeLevel } from './synth';

/**
 * Where the hits of a drum roll fall, in bars from the start. `perBar` is how many evenly spaced
 * hits each bar has: `[4, 8, 16, 32]` is a roll that doubles from 1/4 notes to 1/32 notes.
 */
export function rollHits(perBar: readonly number[]): number[] {
  return perBar.flatMap((n, bar) => Array.from({ length: n }, (_, i) => bar + i / n));
}

export interface NoteShape {
  /** Seconds to reach full level. */
  attack: number;
  /** Seconds to fall from full level to the sustain level. */
  decay: number;
  /** Level held while the key is down, 0…1. */
  sustain: number;
  /** Seconds to fade to silence once the key comes up. */
  release: number;
}

/**
 * The level (0…1) of one note `t` seconds after the key goes down, when the key comes up after
 * `held` seconds. The release starts from wherever the envelope had got to.
 */
export function noteLevel(t: number, held: number, shape: NoteShape): number {
  const { attack, decay, sustain, release } = shape;
  if (t <= held) return envelopeLevel(t, attack, decay, sustain);
  const from = envelopeLevel(held, attack, decay, sustain);
  return Math.max(0, from * (1 - (t - held) / release));
}

/**
 * Opens a close-position chord (MIDI notes, lowest first) for a pad: the root drops an octave,
 * where a bass would play it, and the note above the root moves up an octave to the top.
 * A chord of fewer than three notes comes back unchanged.
 */
export function spreadVoicing(close: readonly number[]): number[] {
  const [root, second, ...rest] = close;
  if (root === undefined || second === undefined || rest.length === 0) return [...close];
  return [root - 12, ...rest, second + 12];
}

/**
 * Gain in dB at `f` for a band-pass made of a high-pass at `lo` and a low-pass at `hi`, each
 * 12 dB per octave. 300 Hz to 3 kHz is roughly what an old telephone line carried.
 */
export const bandPassGain = (f: number, lo: number, hi: number): number =>
  eqGain('highpass', f, lo) + eqGain('lowpass', f, hi);
