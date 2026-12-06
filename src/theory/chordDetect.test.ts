/**
 * @file src/theory/chordDetect.test.ts
 * @author Asifur Rahman
 * @description Unit tests for `src/theory/chordDetect.ts`: naming played chords in any inversion,
 * the bass deciding between chords with the same notes, chords without their 5th, slash chords,
 * roman numerals against the major scale, and whether a chord is in the key.
 */

import { describe, expect, it } from 'vitest';
import {
  chordInKey,
  chordNumeral,
  chordSymbol,
  detectChord,
  intervalName,
  inversionName,
  type DetectedChord,
} from './chordDetect';
import { ROOT_NAMES } from './notes';
import { SCALES, scaleIndexByName } from './scales';
import { diatonicChords } from './chords';

const flat = (p: number) => ROOT_NAMES[p]!;
const name = (midi: number[]) => {
  const c = detectChord(midi);
  return c ? chordSymbol(c, flat) : null;
};

// MIDI 60 is C3 in Live.
describe('detectChord', () => {
  it('names triads, 7ths, sus and add9 chords in root position', () => {
    expect(name([60, 64, 67])).toBe('C');
    expect(name([57, 60, 64])).toBe('Am');
    expect(name([55, 59, 62, 65])).toBe('G7');
    expect(name([53, 57, 60, 64])).toBe('Fmaj7');
    expect(name([62, 65, 69, 72])).toBe('Dm7');
    expect(name([60, 65, 67])).toBe('Csus4');
    expect(name([53, 57, 60, 67])).toBe('Fadd9');
    expect(name([57, 60, 64, 71])).toBe('Am(add9)');
    expect(name([59, 62, 65, 69])).toBe('Bm7♭5');
    expect(name([60, 67])).toBe('C5');
  });

  it('ignores octaves and doubled notes', () => {
    expect(name([48, 60, 64, 67, 72])).toBe('C');
    // The house stack: root doubled an octave up.
    expect(name([57, 60, 64, 69])).toBe('Am');
  });

  it('writes inversions as slash chords', () => {
    expect(name([64, 67, 72])).toBe('C/E');
    expect(name([55, 60, 64])).toBe('C/G');
    expect(name([55, 57, 60, 64])).toBe('Am7/G');
  });

  it('lets the bass decide between chords with the same notes', () => {
    // C E G A: C6 over C, Am7 over A.
    expect(name([60, 64, 67, 69])).toBe('C6');
    expect(name([57, 60, 64, 67])).toBe('Am7');
    // C D G: Csus2 over C, Gsus4 over G.
    expect(name([60, 62, 67])).toBe('Csus2');
    expect(name([55, 60, 62])).toBe('Gsus4');
  });

  it('accepts bigger chords without their 5th, and says so', () => {
    const c = detectChord([60, 64, 70]);
    expect(c && chordSymbol(c, flat)).toBe('C7');
    expect(c?.noFifth).toBe(true);
    expect(detectChord([60, 64, 67, 70])?.noFifth).toBe(false);
  });

  it("names the HiChord's extended and altered chords", () => {
    expect(name([60, 62, 64, 67, 69])).toBe('C6/9');
    expect(name([60, 64, 65, 67])).toBe('Cadd11');
    expect(name([60, 63, 67, 70, 74, 77])).toBe('Cm11');
    expect(name([60, 63, 67, 70, 77])).toBe('Cm11');
    expect(name([60, 64, 67, 70, 73])).toBe('C7♭9');
    expect(name([60, 64, 67, 70, 75])).toBe('C7♯9');
    expect(name([60, 64, 67, 71, 74, 81])).toBe('Cmaj13');
    // Its borrowed chords are ordinary chords: the backdoor B♭7 and a passing F♯dim7 in C.
    expect(name([58, 62, 65, 68])).toBe('B♭7');
    expect(name([66, 69, 72, 75])).toBe('F♯dim7');
  });

  it('ignores the doubled notes and the low bass a HiChord adds', () => {
    // Voice 8 doubles notes; Bass ROOT puts the root two octaves below.
    expect(name([36, 60, 64, 67, 72, 76])).toBe('C');
  });

  it('names nothing for one note, a bare 3rd or a cluster', () => {
    expect(detectChord([])).toBeNull();
    expect(detectChord([60])).toBeNull();
    expect(detectChord([60, 72])).toBeNull();
    expect(detectChord([60, 64])).toBeNull();
    expect(detectChord([60, 61, 62])).toBeNull();
  });

  it('names every chord the Chords page builds, in every major and minor key', () => {
    for (const scaleName of ['Major', 'Minor']) {
      const scale = SCALES[scaleIndexByName(scaleName)]!;
      for (let key = 0; key < 12; key++) {
        for (const type of ['triad', 'seventh', 'add9', 'ninth'] as const) {
          for (const chord of diatonicChords(key, scale, { type })) {
            const c = detectChord(chord.midi);
            expect(c, `${chord.name} in ${key} ${scaleName}`).not.toBeNull();
            expect(c!.quality, chord.name).toBe(chord.quality);
          }
        }
      }
    }
  });
});

describe('inversionName', () => {
  const inv = (midi: number[]) => inversionName(detectChord(midi) as DetectedChord, flat);

  it('says which inversion the bass makes', () => {
    expect(inv([60, 64, 67])).toBeNull();
    expect(inv([64, 67, 72])).toBe('1st inversion');
    expect(inv([67, 72, 76])).toBe('2nd inversion');
    expect(inv([58, 60, 64, 67])).toBe('3rd inversion');
  });

  it('names any other bass note', () => {
    // Fadd9 with the 9th (G) in the bass.
    expect(inv([55, 57, 60, 65])).toBe('G in the bass');
  });
});

describe('chordNumeral', () => {
  const at = (midi: number[], key: number) => chordNumeral(detectChord(midi) as DetectedChord, key);

  it('gives numerals in a major key, lower case for minor, ° for diminished', () => {
    expect(at([60, 64, 67], 0)).toBe('I');
    expect(at([57, 60, 64], 0)).toBe('vi');
    expect(at([55, 59, 62, 65], 0)).toBe('V');
    expect(at([59, 62, 65], 0)).toBe('vii°');
  });

  it('measures against the major scale, as the Chords page does', () => {
    // In A minor: C is ♭III, G is ♭VII, Am is i.
    expect(at([60, 64, 67], 9)).toBe('♭III');
    expect(at([55, 59, 62], 9)).toBe('♭VII');
    expect(at([57, 60, 64], 9)).toBe('i');
    // A tritone above the key is ♯IV.
    expect(at([66, 70, 73], 0)).toBe('♯IV');
  });
});

describe('chordInKey and intervalName', () => {
  const major = SCALES[scaleIndexByName('Major')]!.intervals;

  it('knows a chord from the key from a borrowed one', () => {
    expect(chordInKey([57, 60, 64], 0, major)).toBe(true);
    // B♭ major in C major is borrowed.
    expect(chordInKey([58, 62, 65], 0, major)).toBe(false);
  });

  it('names two-note intervals', () => {
    expect(intervalName(60, 67)).toBe('Perfect 5th');
    expect(intervalName(64, 60)).toBe('Major 3rd');
    expect(intervalName(60, 72)).toBe('Octave');
  });
});
