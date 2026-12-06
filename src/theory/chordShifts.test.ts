/**
 * @file src/theory/chordShifts.test.ts
 * @author Asifur Rahman
 * @description Unit tests for `chordShifts` in `theory/chords.ts`: Shift values for Live's Chord
 * device, the six-note cap and an empty chord.
 */

import { describe, expect, it } from 'vitest';
import { SCALES, chordShifts, diatonicChord, scaleIndexByName } from './index';

const minor = SCALES[scaleIndexByName('Minor')]!;

describe('chordShifts', () => {
  it('gives the Chord device Shift values for A minor with the high root', () => {
    const am = diatonicChord(9, minor, 0, { doubleRoot: true });
    expect(chordShifts(am.midi)).toEqual([3, 7, 12]);
  });

  it('includes the seventh', () => {
    const am7 = diatonicChord(9, minor, 0, { type: 'seventh' });
    expect(chordShifts(am7.midi)).toEqual([3, 7, 10]);
  });

  it('caps at six added notes and handles an empty chord', () => {
    expect(chordShifts([60, 61, 62, 63, 64, 65, 66, 67])).toEqual([1, 2, 3, 4, 5, 6]);
    expect(chordShifts([])).toEqual([]);
  });
});
