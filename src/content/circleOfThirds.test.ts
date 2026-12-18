/**
 * @file src/content/circleOfThirds.test.ts
 * @author Asifur Rahman
 * @description Checks the circle of thirds copy against the chords it describes: which note the
 * clash line says to leave out, and the lines for a chord that stops short or a sus that is off.
 */

import { describe, expect, it } from 'vitest';
import { circleChord, circleSwapBlock } from '@/theory/circleOfThirds';
import { SCALES } from '@/theory/scales';
import { CIRCLE_COPY } from './circleOfThirds';

const major = SCALES.find((s) => s.name === 'Major')!;
const C = 0;

/** The clash line under the chord at a place and size in C major, or null when there is none. */
const clashLine = (place: number, size: 6 | 7) => {
  const c = circleChord(C, major, place, size);
  return c.clash ? CIRCLE_COPY.clash(c.size) : null;
};

describe('circle of thirds copy', () => {
  it('drops the 3rd from an 11th chord but the 11th from a 13th chord', () => {
    // G11 is named for its 11th, so the 3rd goes (F/G). G13 keeps its 3rd and drops the 11th:
    // without the 3rd it would be G13sus4.
    expect(clashLine(0, 6)).toBe('Often played without the 3rd: the 3rd and 11th clash.');
    expect(clashLine(2, 6)).toBe('Often played without the 3rd: the 3rd and 11th clash.');
    expect(clashLine(0, 7)).toBe('Often played without the 11th: the 3rd and 11th clash.');
    expect(clashLine(2, 7)).toBe('Often played without the 11th: the 3rd and 11th clash.');
    // Dm11 and Fmaj9♯11 have no clash, so no line.
    expect(clashLine(4, 6)).toBeNull();
    expect(clashLine(5, 6)).toBeNull();
  });

  it('says why a chord stops short, naming the size it stays', () => {
    const am = circleChord(C, major, 6, 7);
    expect(CIRCLE_COPY.fallback(am.fallback!, 'A', 'E', am.size)).toBe(
      'No 13th: F is a half step above the 5th, E, too harsh. It stays an 11th chord.',
    );
    const a9sus4 = circleChord(C, major, 6, 7, 'sus4');
    expect(a9sus4.chord.name).toBe('A9sus4');
    expect(CIRCLE_COPY.fallback(a9sus4.fallback!, 'A', 'E', a9sus4.size)).toBe(
      'No 13th: F is a half step above the 5th, E, too harsh. It stays a 9th chord.',
    );
  });

  it('says why a sus is off', () => {
    expect(CIRCLE_COPY.swapBlocked(circleSwapBlock(C, major, 5, 3, 'sus4')!, 'F')).toBe(
      'No sus4: B is a tritone above F, too tense.',
    );
    expect(CIRCLE_COPY.swapBlocked(circleSwapBlock(C, major, 0, 5, 'sus2')!, 'C')).toBe(
      'No sus2 with a 9th or more: the 9th is already the 2nd, an octave up.',
    );
  });
});
