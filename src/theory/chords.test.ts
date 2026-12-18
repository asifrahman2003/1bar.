/**
 * @file src/theory/chords.test.ts
 * @author Asifur Rahman
 * @description Unit tests for `theory/chords.ts`: every chord type in C major and A minor,
 * availability and fallbacks, spelling, chord tones for melodies and basslines, and the house
 * stack.
 */

import { describe, expect, it } from 'vitest';
import {
  CHORD_TYPES,
  chordToneSteps,
  chordTypeAvailability,
  diatonicChord,
  diatonicChords,
  effectiveChordType,
  type ChordType,
} from './chords';
import { bassNoteFor } from './bass';
import { melodyContext } from './melody';
import { pc } from './notes';
import { SCALES } from './scales';

const scale = (name: string) => SCALES.find((s) => s.name === name)!;
const major = scale('Major');
const minor = scale('Minor');
const C = 0;
const A = 9;

const names = (root: number, name: string, type: ChordType, doubleRoot = false) =>
  diatonicChords(root, scale(name), { type, doubleRoot }).map((c) => c.name);
const tones = (root: number, name: string, degree: number, type: ChordType) =>
  diatonicChord(root, scale(name), degree, { type }).tones.join(' ');
/** The degrees (0–6) where `type` is not available. */
const unavailable = (name: string, type: ChordType) =>
  [0, 1, 2, 3, 4, 5, 6].filter((d) => chordTypeAvailability(scale(name), d, type));

describe('chord types in C major', () => {
  it('names every type, falling back where a type is not available', () => {
    expect(names(C, 'Major', 'triad')).toEqual(['C', 'Dm', 'Em', 'F', 'G', 'Am', 'Bdim']);
    expect(names(C, 'Major', 'seventh')).toEqual([
      'Cmaj7',
      'Dm7',
      'Em7',
      'Fmaj7',
      'G7',
      'Am7',
      'Bm7♭5',
    ]);
    expect(names(C, 'Major', 'add9')).toEqual([
      'Cadd9',
      'Dm(add9)',
      'Em',
      'Fadd9',
      'Gadd9',
      'Am(add9)',
      'Bdim',
    ]);
    expect(names(C, 'Major', 'sus2')).toEqual([
      'Csus2',
      'Dsus2',
      'Em',
      'Fsus2',
      'Gsus2',
      'Asus2',
      'Bdim',
    ]);
    expect(names(C, 'Major', 'sus4')).toEqual([
      'Csus4',
      'Dsus4',
      'Esus4',
      'F',
      'Gsus4',
      'Asus4',
      'Bdim',
    ]);
    expect(names(C, 'Major', 'ninth')).toEqual([
      'Cmaj9',
      'Dm9',
      'Em7',
      'Fmaj9',
      'G9',
      'Am9',
      'Bm7♭5',
    ]);
  });

  it('builds the notes from the scale', () => {
    expect(tones(C, 'Major', 0, 'add9')).toBe('C E G D');
    expect(tones(C, 'Major', 1, 'ninth')).toBe('D F A C E');
    expect(tones(C, 'Major', 4, 'sus4')).toBe('G C D');
    expect(tones(C, 'Major', 4, 'ninth')).toBe('G B D F A');
    expect(tones(C, 'Major', 0, 'sus2')).toBe('C D G');
  });

  it('puts the 9th above the rest, not next to the root', () => {
    expect(diatonicChord(C, major, 0, { type: 'add9' }).midi).toEqual([48, 52, 55, 62]);
    expect(diatonicChord(C, major, 4, { type: 'ninth' }).midi).toEqual([55, 59, 62, 65, 69]);
    expect(diatonicChord(C, major, 4, { type: 'sus4' }).midi).toEqual([55, 60, 62]);
  });

  it('adds the House stack root an octave up, under the 9th', () => {
    const cadd9 = diatonicChord(C, major, 0, { type: 'add9', doubleRoot: true });
    expect(cadd9.midi).toEqual([48, 52, 55, 60, 62]);
    expect(cadd9.noteNames).toEqual(['C', 'E', 'G', 'C', 'D']);
    expect(cadd9.tones).toEqual(['C', 'E', 'G', 'D']);
    expect(diatonicChord(C, major, 4, { type: 'sus4', doubleRoot: true }).midi).toEqual([
      55, 60, 62, 67,
    ]);
    // Every chord stays within an octave and a 2nd of its root.
    for (const type of CHORD_TYPES)
      for (const c of diatonicChords(C, major, { type, doubleRoot: true }))
        expect(c.midi.at(-1)! - c.midi[0]!).toBeLessThanOrEqual(14);
  });

  it('keeps the roman numeral of the triad', () => {
    const romans = diatonicChords(C, major).map((c) => c.roman);
    for (const type of CHORD_TYPES)
      expect(diatonicChords(C, major, { type }).map((c) => c.roman)).toEqual(romans);
  });
});

describe('chord types in A minor', () => {
  it('names add9, sus and 9th chords', () => {
    expect(names(A, 'Minor', 'add9')).toEqual([
      'Am(add9)',
      'Bdim',
      'Cadd9',
      'Dm(add9)',
      'Em',
      'Fadd9',
      'Gadd9',
    ]);
    expect(names(A, 'Minor', 'sus2')).toEqual([
      'Asus2',
      'Bdim',
      'Csus2',
      'Dsus2',
      'Em',
      'Fsus2',
      'Gsus2',
    ]);
    expect(names(A, 'Minor', 'sus4')).toEqual([
      'Asus4',
      'Bdim',
      'Csus4',
      'Dsus4',
      'Esus4',
      'F',
      'Gsus4',
    ]);
    expect(names(A, 'Minor', 'ninth')).toEqual([
      'Am9',
      'Bm7♭5',
      'Cmaj9',
      'Dm9',
      'Em7',
      'Fmaj9',
      'G9',
    ]);
  });

  it('builds Am(add9) and Fmaj9', () => {
    const am = diatonicChord(A, minor, 0, { type: 'add9' });
    expect(am.tones).toEqual(['A', 'C', 'E', 'B']);
    expect(am.midi).toEqual([57, 60, 64, 71]);
    expect(tones(A, 'Minor', 5, 'ninth')).toBe('F A C E G');
    expect(diatonicChord(A, minor, 5, { type: 'ninth' }).midi).toEqual([53, 57, 60, 64, 67]);
  });
});

describe('availability', () => {
  it('rules out the minor 9th, the tritone sus4 and the diminished chord in major', () => {
    expect(unavailable('Major', 'add9')).toEqual([2, 6]);
    expect(unavailable('Major', 'ninth')).toEqual([2, 6]);
    expect(unavailable('Major', 'sus2')).toEqual([2, 6]);
    expect(unavailable('Major', 'sus4')).toEqual([3, 6]);
    expect(unavailable('Major', 'triad')).toEqual([]);
    expect(unavailable('Major', 'seventh')).toEqual([]);
  });

  it('follows the scale in minor and the modes', () => {
    expect(unavailable('Minor', 'add9')).toEqual([1, 4]);
    expect(unavailable('Minor', 'sus2')).toEqual([1, 4]);
    expect(unavailable('Minor', 'sus4')).toEqual([1, 5]);
    expect(unavailable('Minor', 'ninth')).toEqual([1, 4]);
    expect(unavailable('Dorian', 'add9')).toEqual([1, 5]);
    expect(unavailable('Dorian', 'sus4')).toEqual([2, 5]);
    expect(unavailable('Mixolydian', 'add9')).toEqual([2, 5]);
    expect(unavailable('Mixolydian', 'sus4')).toEqual([2, 6]);
    expect(unavailable('Phrygian', 'sus2')).toEqual([0, 4]);
    expect(unavailable('Lydian', 'sus4')).toEqual([0, 3]);
  });

  it('says which interval rules a type out, spelled for the key', () => {
    expect(chordTypeAvailability(major, 2, 'add9', C)).toEqual({
      interval: 'ninth',
      semis: 1,
      note: 'F',
    });
    expect(chordTypeAvailability(major, 3, 'sus4', C)).toEqual({
      interval: 'fourth',
      semis: 6,
      note: 'B',
    });
    expect(chordTypeAvailability(major, 6, 'sus2', C)).toEqual({
      interval: 'fifth',
      semis: 6,
      note: 'F',
    });
    expect(chordTypeAvailability(minor, 1, 'ninth', A)).toEqual({
      interval: 'fifth',
      semis: 6,
      note: 'F',
    });
    expect(chordTypeAvailability(minor, 4, 'add9', A)).toEqual({
      interval: 'ninth',
      semis: 1,
      note: 'F',
    });
  });

  it('only offers a 9th on maj7, 7, m7 and m(maj7) chords with a whole-step 9th', () => {
    for (const s of SCALES.filter((x) => x.intervals.length === 7))
      for (const c of diatonicChords(0, s, { type: 'ninth' }))
        if (c.type === 'ninth') expect(['maj9', '9', 'm9', 'm(maj9)']).toContain(c.quality);
  });

  it('falls back to the triad, or the 7th for a 9th, and says so', () => {
    const em = diatonicChord(C, major, 2, { type: 'add9' });
    expect(em.name).toBe('Em');
    expect(em.type).toBe('triad');
    expect(em.tones).toEqual(['E', 'G', 'B']);
    expect(em.fallback).toEqual({ from: 'add9', why: { interval: 'ninth', semis: 1, note: 'F' } });
    const em7 = diatonicChord(C, major, 2, { type: 'ninth' });
    expect(em7.name).toBe('Em7');
    expect(em7.type).toBe('seventh');
    expect(em7.fallback?.from).toBe('ninth');
    expect(diatonicChord(C, major, 0, { type: 'add9' }).fallback).toBeNull();
    expect(effectiveChordType(major, 3, 'sus4')).toBe('triad');
    expect(effectiveChordType(major, 4, 'sus4')).toBe('sus4');
  });
});

describe('spelling', () => {
  it('uses flats in a flat key: B♭add9 in F major', () => {
    const bb = diatonicChord(5, major, 3, { type: 'add9' });
    expect(bb.name).toBe('B♭add9');
    expect(bb.tones).toEqual(['B♭', 'D', 'F', 'C']);
  });

  it('uses sharps in a sharp key: E major', () => {
    expect(tones(4, 'Major', 1, 'ninth')).toBe('F♯ A C♯ E G♯');
    expect(diatonicChord(4, major, 1, { type: 'ninth' }).name).toBe('F♯m9');
    expect(tones(4, 'Major', 4, 'sus2')).toBe('B C♯ F♯');
    expect(tones(4, 'Major', 0, 'add9')).toBe('E G♯ B F♯');
    // The fallback note is spelled for the key too: G♯m has A as its ♭9.
    expect(diatonicChord(4, major, 2, { type: 'add9' }).fallback?.why.note).toBe('A');
  });
});

describe('chord tones for melodies and basslines', () => {
  it('swaps the third for the sus note, after any fallback', () => {
    expect(chordToneSteps(major, 0)).toEqual([0, 2, 4]);
    expect(chordToneSteps(major, 0, 'sus2')).toEqual([0, 1, 4]);
    expect(chordToneSteps(major, 4, 'sus4')).toEqual([4, 0, 1]);
    // F has no sus4 in C major, so the melody keeps F A C.
    expect(chordToneSteps(major, 3, 'sus4')).toEqual([3, 5, 0]);
    // add9 and 9th: the melody lands on root, 3rd and 5th.
    expect(chordToneSteps(major, 4, 'ninth')).toEqual([4, 6, 1]);
    expect(melodyContext(major.intervals, [4, 0], 16, undefined, 'sus4').chords).toEqual([
      [4, 0, 1],
      [0, 3, 4],
    ]);
    expect(melodyContext(major.intervals, [4]).chords).toEqual([[4, 6, 1]]);
  });

  it('keeps the bass on the root and the perfect 5th of a sus chord', () => {
    const pcs = minor.intervals.map((i) => pc(A + i));
    for (const type of ['sus2', 'sus4'] as const)
      diatonicChords(A, minor, { type }).forEach((c, d) => {
        const root = pcs[d]!;
        const next = pcs[(d + 1) % 7]!;
        expect(pc(bassNoteFor('R', root, next, pcs))).toBe(pc(c.midi[0]!));
        // A sus chord keeps its 5th, the last of its three notes.
        expect(pc(bassNoteFor('5', root, next, pcs))).toBe(pc(c.midi[2]!));
      });
  });
});

describe('the house stack with the new types', () => {
  // C major from C2 (MIDI 48, as in Live).
  const notes = (type: ChordType, doubleRoot: boolean) =>
    diatonicChord(0, major, 0, { type, doubleRoot }).noteNames.join(' ');

  it('puts the root an octave up under an add9, so the 9th stays on top', () => {
    expect(notes('add9', true)).toBe('C E G C D');
  });

  it('leaves a 9th chord alone: an extra root would cluster with the 7th and 9th', () => {
    expect(notes('ninth', true)).toBe(notes('ninth', false));
    expect(notes('ninth', true)).toBe('C E G B D');
  });
});

describe('sevenths on the unusual triads of Bhairav and Hungarian Minor', () => {
  const scale = (name: string) => SCALES.find((s) => s.name === name)!;
  const seventh = (name: string, degree: number) =>
    diatonicChord(0, scale(name), degree, { type: 'seventh' });

  it('names them the way a lead sheet would, with the notes still spelled for the key', () => {
    expect(seventh('Bhairav', 2).name).toBe('Em6');
    expect(seventh('Bhairav', 2).tones).toEqual(['E', 'G', 'B', 'D♭']);
    expect(seventh('Bhairav', 4).name).toBe('G7♭5');
    // B D♭ F A♭ are the notes of D♭7 (D♭ F A♭ C♭) with its 7th, C♭ = B, in the bass.
    expect(seventh('Bhairav', 6).name).toBe('D♭7/B');
    expect(seventh('Bhairav', 6).tones).toEqual(['B', 'D♭', 'F', 'A♭']);
    expect(seventh('Hungarian Minor', 1).name).toBe('D7♭5');
    expect(seventh('Hungarian Minor', 3).name).toBe('A♭7/F♯');
    expect(seventh('Hungarian Minor', 6).name).toBe('Bm6');
  });

  it('never falls back to a made-up "+" name for any seventh in any seven-note scale', () => {
    for (const s of SCALES.filter((x) => x.intervals.length === 7)) {
      for (let d = 0; d < 7; d++) {
        expect(seventh(s.name, d).name, `${s.name} degree ${d + 1}`).not.toMatch(/ \+/);
      }
    }
  });
});
