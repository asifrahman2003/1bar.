/**
 * @file src/theory/bassline.test.ts
 * @author Asifur Rahman
 * @description Unit tests for `theory/bassline.ts`: line data and length capping, editing, the
 * generators and modifiers, the chords under the line, and MIDI export.
 */

import { describe, expect, it } from 'vitest';
import { BASS_PATTERNS, bassBaseMidi, bassNoteFor } from './bass';
import { SCALES } from './scales';
import {
  VELOCITY,
  addGhostNotes,
  avoidTheKick,
  bassMidiNotes,
  bassPitch,
  capLengths,
  changePoints,
  chordAt,
  cycleAt,
  describeNote,
  emptyLine,
  exportBars,
  lineCells,
  lockToTheKick,
  maxLength,
  nextChordAt,
  note,
  noteAt,
  nudgeLength,
  patternLine,
  stretchTo,
  varyLastBar,
  walkToNextChord,
  type BassLine,
  type Kicks,
} from './bassline';

const minorPcs = SCALES.find((s) => s.name === 'Minor')!.intervals.map((i) => (9 + i) % 12); // A minor
/** Am → F, one bar each. */
const harmony = { roots: [9, 5], changeEvery: 16, scalePcs: minorPcs };
const fourOnTheFloor: Kicks = {
  row: Array.from({ length: 16 }, (_, i) => i % 4 === 0),
  bars: 1,
};

function seeded(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

const starts = (line: BassLine) => line.flatMap((n, i) => (n ? [i] : []));

describe('bassline data', () => {
  it('loads a preset as one bar repeated', () => {
    const p = BASS_PATTERNS.find((x) => x.name === 'Off-beat house')!;
    const line = patternLine(p, 2);
    expect(line).toHaveLength(32);
    expect(starts(line)).toEqual([2, 6, 10, 14, 18, 22, 26, 30]);
    expect(line[2]).toEqual({ role: 'R', length: 2, octave: 0, accent: true });
  });

  it('keeps every preset note inside the bar', () => {
    for (const p of BASS_PATTERNS) {
      const line = patternLine(p);
      line.forEach((n, i) => {
        if (n) expect(i + n.length).toBeLessThanOrEqual(16);
      });
    }
  });

  it('accents the 8ths and softens the 16ths in between', () => {
    expect(note('R', 1, 4).accent).toBe(true);
    expect(note('R', 1, 5).accent).toBe(false);
  });

  it('caps a note at the next note and at the loop end', () => {
    const line = emptyLine();
    line[0] = note('R', 8);
    line[4] = note('5', 1, 4);
    line[14] = note('8', 6, 14);
    const capped = capLengths(line);
    expect(capped[0]!.length).toBe(4);
    expect(capped[14]!.length).toBe(2);
  });

  it('draws notes, held steps and rests', () => {
    const cells = lineCells(patternLine(BASS_PATTERNS[0]!));
    expect(cells[0]).toMatchObject({ kind: 'note' });
    expect(cells[1]).toEqual({ kind: 'held', from: 0 });
    expect(cells[6]).toEqual({ kind: 'rest' });
    expect(noteAt(patternLine(BASS_PATTERNS[0]!), 5)).toBe(0);
    expect(noteAt(patternLine(BASS_PATTERNS[0]!), 6)).toBe(-1);
  });
});

describe('editing a bassline', () => {
  it('adds a root on an empty cell, then cycles 5 → 8 → approach → empty', () => {
    let line = cycleAt(emptyLine(), 3);
    expect(line[3]).toMatchObject({ role: 'R', length: 1 });
    const roles = [];
    for (let k = 0; k < 4; k++) {
      line = cycleAt(line, 3);
      roles.push(line[3]?.role ?? null);
    }
    expect(roles).toEqual(['5', '8', 'A', null]);
  });

  it('adds a note inside a held note and shortens the one before', () => {
    const line = cycleAt(patternLine(BASS_PATTERNS[7]!), 8); // Long sub
    expect(line[0]!.length).toBe(8);
    expect(line[8]).toMatchObject({ role: 'R' });
  });

  it('makes a note longer without overlapping the next one, and shorter down to 1', () => {
    let line = emptyLine();
    line[0] = note('R', 1);
    line[3] = note('5', 1, 3);
    line = nudgeLength(line, 0, 1);
    expect(line[0]!.length).toBe(2);
    line = nudgeLength(nudgeLength(line, 0, 1), 0, 1);
    expect(line[0]!.length).toBe(3);
    expect(maxLength(line, 0)).toBe(3);
    line = nudgeLength(line, 0, -5);
    expect(line[0]!.length).toBe(1);
  });

  it('stretches with shift-click: on the note it grows, on a later cell it ends there', () => {
    let line = emptyLine();
    line[4] = note('R', 1, 4);
    line = stretchTo(line, 4);
    expect(line[4]!.length).toBe(2);
    line = stretchTo(line, 9);
    expect(line[4]!.length).toBe(6);
    // Past the end of the loop it is capped.
    line = stretchTo(line, 15, 2);
    expect(line[4]!.length).toBe(12);
    // Nothing before the first note.
    expect(stretchTo(line, 2)).toEqual(line);
  });

  it('describes a note for screen readers', () => {
    expect(describeNote({ role: 'R', length: 1, octave: 0, accent: false })).toBe(
      'root, 1 sixteenth',
    );
    expect(describeNote({ role: '8', length: 2, octave: 1, accent: true })).toBe(
      'octave, 2 sixteenths, octave up, accent',
    );
  });
});

describe('generators', () => {
  it('avoids the kick: every non-kick 16th at 1/16, the off-beat 8ths at 1/8', () => {
    const ctx = { bars: 1, cell: 1, kicks: fourOnTheFloor, rng: seeded(1) };
    expect(starts(avoidTheKick(ctx))).toEqual([1, 2, 3, 5, 6, 7, 9, 10, 11, 13, 14, 15]);
    expect(starts(avoidTheKick({ ...ctx, cell: 2 }))).toEqual([2, 6, 10, 14]);
    for (const n of avoidTheKick(ctx)) if (n) expect(n).toMatchObject({ role: 'R', length: 1 });
  });

  it('reads each bar of a longer drum loop', () => {
    const row = Array.from({ length: 32 }, (_, i) => i === 0 || i === 20);
    const line = lockToTheKick({ bars: 2, cell: 1, kicks: { row, bars: 2 }, rng: seeded(2) });
    expect(starts(line)).toEqual([0, 20]);
  });

  it('locks to the kick with longer roots and fifths, root on beat 1', () => {
    const line = lockToTheKick({ bars: 2, cell: 1, kicks: fourOnTheFloor, rng: seeded(3) });
    expect(starts(line)).toEqual([0, 4, 8, 12, 16, 20, 24, 28]);
    expect(line[0]!.role).toBe('R');
    expect(line[16]!.role).toBe('R');
    for (const n of line) if (n) expect(['R', '5']).toContain(n.role);
    expect(line[4]!.length).toBe(4);
  });

  it('is the same for the same random numbers', () => {
    const a = lockToTheKick({ bars: 1, cell: 1, kicks: fourOnTheFloor, rng: seeded(9) });
    const b = lockToTheKick({ bars: 1, cell: 1, kicks: fourOnTheFloor, rng: seeded(9) });
    expect(a).toEqual(b);
  });

  it('adds soft ghost notes only in empty off-beats and keeps the notes there', () => {
    const before = patternLine(BASS_PATTERNS[0]!, 2); // roots on 1 and 3, six 16ths long
    const after = addGhostNotes(before, { cell: 1, kicks: fourOnTheFloor, rng: seeded(4) });
    for (const s of starts(before)) expect(after[s]).toEqual(before[s]);
    const added = starts(after).filter((s) => !before[s]);
    expect(added.length).toBeGreaterThan(0);
    for (const s of added) {
      expect(s % 2).toBe(1);
      expect(after[s]).toMatchObject({ length: 1, accent: false });
      expect(['8', '5']).toContain(after[s]!.role);
      // Not inside a held note.
      expect(lineCells(before)[s]).toEqual({ kind: 'rest' });
    }
    // The same ghosts in both bars.
    expect(added.filter((s) => s < 16).map((s) => s + 16)).toEqual(added.filter((s) => s >= 16));
  });

  it('walks to each chord change, half a bar at a time', () => {
    expect(changePoints(32, 8)).toEqual([8, 16, 24, 32]);
    expect(changePoints(16, 32)).toEqual([16]);
    const line = walkToNextChord(patternLine(BASS_PATTERNS[1]!, 2), 8);
    for (const s of [7, 15, 23, 31]) expect(line[s]).toMatchObject({ role: 'A' });
    // The off-beat note before 1.2 is capped so it doesn't overlap.
    expect(line[6]!.length).toBe(1);
    const eighths = walkToNextChord(emptyLine(), 16, 2);
    expect(starts(eighths)).toEqual([14]);
    expect(eighths[14]!.length).toBe(2);
  });

  it('varies only the second half of the last bar, ending on an approach', () => {
    const line = patternLine(BASS_PATTERNS[1]!, 2);
    for (const seed of [1, 2, 3, 4]) {
      const v = varyLastBar(line, seeded(seed));
      expect(v.slice(0, 24)).toEqual(line.slice(0, 24));
      expect(v[31]).toMatchObject({ role: 'A' });
      expect(starts(v).filter((s) => s >= 24).length).toBeGreaterThanOrEqual(3);
    }
    const eighths = varyLastBar(line, seeded(5), 2);
    for (const s of starts(eighths)) if (s >= 24) expect(s % 2).toBe(0);
    expect(eighths[30]).toMatchObject({ role: 'A' });
  });
});

describe('chords under the bassline', () => {
  it('finds the chord now and the chord after the next change', () => {
    expect(chordAt(15, 16, 4)).toBe(0);
    expect(chordAt(16, 16, 4)).toBe(1);
    expect(nextChordAt(15, 16, 4)).toBe(1);
    expect(nextChordAt(7, 8, 4)).toBe(1);
    expect(nextChordAt(63, 16, 4)).toBe(0);
  });

  it('plays the roles over the chord at that moment, with octave shifts', () => {
    expect(bassPitch(note('R', 1), 0, harmony)).toBe(bassBaseMidi(9));
    expect(bassPitch(note('R', 1), 16, harmony)).toBe(bassBaseMidi(5));
    expect(bassPitch({ ...note('R', 1), octave: 1 }, 16, harmony)).toBe(bassBaseMidi(5) + 12);
    expect(bassPitch({ ...note('5', 1), octave: -1 }, 0, harmony)).toBe(bassBaseMidi(9) + 7 - 12);
    // Approach from Am into F: E.
    expect(bassPitch(note('A', 1), 15, harmony) % 12).toBe(4);
  });
});

describe('bassMidiNotes', () => {
  const line = emptyLine();
  line[0] = note('R', 4);
  line[6] = { role: '8', length: 2, octave: -1, accent: false };
  line[15] = note('A', 1, 15);

  it('writes real pitches across a chord change, looping the line', () => {
    const notes = bassMidiNotes(line, harmony, 2);
    expect(notes.map((n) => n.start)).toEqual([0, 6, 15, 16, 22, 31]);
    expect(notes[0]!.pitch).toBe(bassNoteFor('R', 9, 5, minorPcs));
    expect(notes[3]!.pitch).toBe(bassNoteFor('R', 5, 9, minorPcs));
    expect(notes[2]!.pitch % 12).toBe(4); // E into F
  });

  it('keeps lengths, octave shifts and accents as velocity', () => {
    const notes = bassMidiNotes(line, harmony, 1);
    expect(notes.map((n) => n.length)).toEqual([4, 2, 1]);
    expect(notes[1]!.pitch).toBe(bassBaseMidi(9) + 12 - 12);
    expect(notes[0]!.velocity).toBe(VELOCITY.accent);
    expect(notes[1]!.velocity).toBe(VELOCITY.soft);
  });

  it('exports until the line and the chord loop line up', () => {
    expect(exportBars(1, 4, 16)).toBe(4);
    expect(exportBars(2, 4, 16)).toBe(4);
    expect(exportBars(2, 2, 8)).toBe(2);
    expect(exportBars(3, 4, 16)).toBe(12);
    expect(exportBars(2, 1, 16)).toBe(2);
    expect(exportBars(3, 4, 64)).toBe(3); // 48 bars would be too long
  });
});
