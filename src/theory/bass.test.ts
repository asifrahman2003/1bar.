/**
 * @file src/theory/bass.test.ts
 * @author Asifur Rahman
 * @description Unit tests for `theory/bass.ts`: the preset patterns stay in one bar and keep their
 * character, and each bass role gives the right MIDI note.
 */

import { describe, expect, it } from 'vitest';
import { BASS_PATTERNS, bassBaseMidi, bassCells, bassNoteFor, SCALES } from './index';

const minorPcs = SCALES.find((s) => s.name === 'Minor')!.intervals.map((i) => (9 + i) % 12); // A minor

describe('bass patterns', () => {
  it('keep every hit inside one bar', () => {
    for (const p of BASS_PATTERNS) {
      for (const x of p.hits) {
        expect(x.step).toBeGreaterThanOrEqual(0);
        expect(x.step).toBeLessThan(16);
        expect(x.length).toBeGreaterThan(0);
      }
    }
  });

  it('play off-beat house between the kicks', () => {
    const offbeat = BASS_PATTERNS.find((p) => p.name === 'Off-beat house')!;
    for (const x of offbeat.hits) expect(x.step % 4).toBe(2);
  });

  it('never put a rolling 16th on a kick', () => {
    const rolling = BASS_PATTERNS.find((p) => p.name === 'Rolling 16ths')!;
    for (const x of rolling.hits) expect(x.step % 4).not.toBe(0);
  });

  it('draws held notes after each hit', () => {
    const cells = bassCells(BASS_PATTERNS[0]!);
    expect(cells[0]).toEqual({ kind: 'hit', role: 'R' });
    expect(cells[1]).toEqual({ kind: 'held' });
    expect(cells[6]).toEqual({ kind: 'rest' });
  });
});

describe('bass notes', () => {
  it('keeps roots in a low, even range (E1 to D♯2)', () => {
    for (let r = 0; r < 12; r++) {
      expect(bassBaseMidi(r)).toBeGreaterThanOrEqual(28);
      expect(bassBaseMidi(r)).toBeLessThanOrEqual(39);
    }
    expect(bassBaseMidi(9)).toBe(33); // A = 55 Hz
  });

  it('plays a perfect fifth over A minor and a flat fifth over B diminished', () => {
    expect(bassNoteFor('5', 9, 9, minorPcs) - bassBaseMidi(9)).toBe(7);
    expect(bassNoteFor('5', 11, 9, minorPcs) - bassBaseMidi(11)).toBe(6);
  });

  it('approaches the next chord from the scale note below it', () => {
    // Am → F in A minor: the note below F is E.
    expect(bassNoteFor('A', 9, 5, minorPcs) % 12).toBe(4);
  });

  it('puts the octave twelve semitones up', () => {
    expect(bassNoteFor('8', 9, 9, minorPcs)).toBe(45);
  });
});
