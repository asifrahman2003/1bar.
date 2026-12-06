/**
 * @file src/theory/rhythms.test.ts
 * @author Asifur Rahman
 * @description Unit tests for the "Change chord every" options in `theory/rhythms.ts` and the chord
 * timing in `theory/progressions.ts`.
 */

import { describe, expect, it } from 'vitest';
import { CHANGE_OPTIONS } from './rhythms';
import { chordIndexAt, loopBars } from './progressions';

describe('change chord every', () => {
  it('offers half a bar, 1, 2 and 4 bars, in steps', () => {
    expect(CHANGE_OPTIONS.map((c) => [c.steps, c.label])).toEqual([
      [8, 'Half a bar'],
      [16, '1 bar'],
      [32, '2 bars'],
      [64, '4 bars'],
    ]);
  });

  it('gives the 4-bar option the note from the prototype', () => {
    expect(CHANGE_OPTIONS.find((c) => c.steps === 64)!.note).toBe(
      'Almost static. The groove carries the track and the chord change is an event.',
    );
  });

  it('holds each chord for four bars at 64 steps', () => {
    expect(chordIndexAt(0, 0, 64, 4)).toBe(0);
    expect(chordIndexAt(3, 15, 64, 4)).toBe(0);
    expect(chordIndexAt(4, 0, 64, 4)).toBe(1);
    expect(chordIndexAt(15, 15, 64, 4)).toBe(3);
    expect(chordIndexAt(16, 0, 64, 4)).toBe(0);
  });

  it('measures the loop length in bars', () => {
    expect(loopBars(4, 16)).toBe(4);
    expect(loopBars(4, 64)).toBe(16);
    expect(loopBars(2, 32)).toBe(4);
    expect(loopBars(3, 8)).toBe(1.5);
  });
});
