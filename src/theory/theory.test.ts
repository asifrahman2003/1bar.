/**
 * @file src/theory/theory.test.ts
 * @author Asifur Rahman
 * @description Unit tests for the core theory through `theory/index.ts`: Live's scale list, note
 * spelling, diatonic chords, note labels, progressions and the loop, and the starting loops.
 */

import { describe, expect, it } from 'vitest';
import {
  CHORD_RHYTHMS,
  SCALES,
  chordIndexAt,
  diatonicChord,
  diatonicChords,
  isValidDegreeList,
  midiLabel,
  noteNameInKey,
  progressionsFor,
  rhythmCells,
  scaleIndexByName,
  scaleNoteNames,
  spellHeptatonic,
} from './index';

const scale = (name: string) => SCALES[scaleIndexByName(name)]!;

describe('scales', () => {
  it('has all 35 of Live’s scales, each starting on the root', () => {
    expect(SCALES).toHaveLength(35);
    for (const s of SCALES) {
      expect(s.intervals[0]).toBe(0);
      const sorted = [...s.intervals].sort((a, b) => a - b);
      expect(s.intervals).toEqual(sorted);
      expect(new Set(s.intervals).size).toBe(s.intervals.length);
    }
  });

  it('has unique names', () => {
    expect(new Set(SCALES.map((s) => s.name)).size).toBe(SCALES.length);
  });
});

describe('spelling', () => {
  it('spells F major with B flat, not A sharp', () => {
    expect(spellHeptatonic(5, scale('Major').intervals)).toEqual([
      'F',
      'G',
      'A',
      'B♭',
      'C',
      'D',
      'E',
    ]);
  });

  it('spells A minor with no accidentals', () => {
    expect(spellHeptatonic(9, scale('Minor').intervals)).toEqual([
      'A',
      'B',
      'C',
      'D',
      'E',
      'F',
      'G',
    ]);
  });

  it('uses each letter exactly once in every seven-note scale and root', () => {
    for (const s of SCALES.filter((x) => x.intervals.length === 7)) {
      for (let root = 0; root < 12; root++) {
        const letters = spellHeptatonic(root, s.intervals).map((n) => n[0]);
        expect(new Set(letters).size).toBe(7);
      }
    }
  });

  it('spells pentatonics from the parallel major or minor', () => {
    expect(scaleNoteNames(9, scale('Minor Pentatonic').intervals)).toEqual([
      'A',
      'C',
      'D',
      'E',
      'G',
    ]);
    expect(scaleNoteNames(9, scale('Major Pentatonic').intervals)).toEqual([
      'A',
      'B',
      'C♯',
      'E',
      'F♯',
    ]);
    expect(scaleNoteNames(2, scale('Minor Blues').intervals)).toEqual([
      'D',
      'F',
      'G',
      'A♭',
      'A',
      'C',
    ]);
  });
});

describe('chords', () => {
  it('builds the seven chords of A minor', () => {
    const names = diatonicChords(9, scale('Minor')).map((c) => c.name);
    expect(names).toEqual(['Am', 'Bdim', 'C', 'Dm', 'Em', 'F', 'G']);
  });

  it('labels roman numerals against the major scale', () => {
    const romans = diatonicChords(9, scale('Minor')).map((c) => c.roman);
    expect(romans).toEqual(['i', 'ii°', '♭III', 'iv', 'v', '♭VI', '♭VII']);
  });

  it('builds sevenths in C major', () => {
    const names = diatonicChords(0, scale('Major'), { type: 'seventh' }).map((c) => c.name);
    expect(names).toEqual(['Cmaj7', 'Dm7', 'Em7', 'Fmaj7', 'G7', 'Am7', 'Bm7♭5']);
  });

  it('voices chords in close position from the base octave', () => {
    const am = diatonicChord(9, scale('Minor'), 0, { doubleRoot: true });
    expect(am.midi).toEqual([57, 60, 64, 69]);
    expect(am.noteNames).toEqual(['A', 'C', 'E', 'A']);
  });

  it('returns no chords for scales that are not seven notes', () => {
    expect(diatonicChords(0, scale('Whole Tone'))).toEqual([]);
  });
});

describe('note labels', () => {
  it('uses Ableton Live octave numbering (MIDI 60 = C3)', () => {
    expect(midiLabel(60, 'C')).toBe('C3');
    expect(midiLabel(57, 'A')).toBe('A2');
  });

  it("names a played note in the key: B♭ in F major, A♯ in B major, Live's names outside it", () => {
    const major = scale('Major').intervals;
    expect(noteNameInKey(70, 5, major)).toBe('B♭');
    expect(noteNameInKey(70, 11, major)).toBe('A♯');
    // Outside the scale it uses Live's key-picker names: E♭ and F♯ over C major.
    expect(noteNameInKey(63, 0, major)).toBe('E♭');
    expect(noteNameInKey(66, 0, major)).toBe('F♯');
    expect(noteNameInKey(60, 0, major)).toBe('C');
  });
});

describe('progressions and the loop', () => {
  it('offers major loops for major-third scales and minor loops otherwise', () => {
    expect(progressionsFor(scale('Major'))[0]!.title).toBe('The four-chord loop');
    expect(progressionsFor(scale('Dorian'))[0]!.title).toBe('Deep loop');
    expect(progressionsFor(scale('Hirajoshi'))).toEqual([]);
  });

  it('changes chord on the right step', () => {
    // one chord per bar, four chords
    expect(chordIndexAt(0, 15, 16, 4)).toBe(0);
    expect(chordIndexAt(1, 0, 16, 4)).toBe(1);
    expect(chordIndexAt(4, 0, 16, 4)).toBe(0);
    // half a bar
    expect(chordIndexAt(0, 8, 8, 4)).toBe(1);
    // two bars
    expect(chordIndexAt(1, 15, 32, 4)).toBe(0);
    expect(chordIndexAt(2, 0, 32, 4)).toBe(1);
  });

  it('validates outside degree lists', () => {
    expect(isValidDegreeList([0, 5, 3, 4])).toBe(true);
    expect(isValidDegreeList([0, 7])).toBe(false);
    expect(isValidDegreeList([0])).toBe(false);
    expect(isValidDegreeList('0,4')).toBe(false);
  });

  it('draws rhythm strips with held notes', () => {
    const held = rhythmCells(CHORD_RHYTHMS[0]!);
    expect(held[0]).toBe('hit');
    expect(held.filter((c) => c === 'held')).toHaveLength(14);
  });
});

describe('starting loops', () => {
  it('keeps the first six in place and groups the rest by style', async () => {
    const { MAJOR_PROGRESSIONS, MINOR_PROGRESSIONS, PROGRESSION_STYLES, isValidDegreeList } =
      await import('./progressions');
    expect(MINOR_PROGRESSIONS.slice(0, 6).map((p) => p.title)).toEqual([
      'Deep loop',
      'Two-chord vamp',
      'Dark climb',
      'Soulful turn',
      'Late lift',
      'Walk down',
    ]);
    for (const list of [MAJOR_PROGRESSIONS, MINOR_PROGRESSIONS]) {
      expect(list.length).toBeGreaterThanOrEqual(18);
      // Unique titles and unique chords, so a loop can be recognised either way.
      expect(new Set(list.map((p) => p.title)).size).toBe(list.length);
      expect(new Set(list.map((p) => p.degrees.join(','))).size).toBe(list.length);
      for (const p of list) expect(isValidDegreeList([...p.degrees]), p.title).toBe(true);
      // Each style's loops sit together, in the order of PROGRESSION_STYLES.
      const order = list.map((p) => PROGRESSION_STYLES.indexOf(p.style));
      expect(order).toEqual([...order].sort((a, b) => a - b));
      expect(list.some((p) => p.style === 'Disco and funk')).toBe(true);
    }
  });
});
