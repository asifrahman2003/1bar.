/**
 * @file src/theory/pianoRoll.test.ts
 * @author Asifur Rahman
 * @description Unit tests for `theory/pianoRoll.ts`: finding, adding, removing and toggling notes
 * on the one-bar piano roll, and setting every note length.
 */

import { describe, expect, it } from 'vitest';
import {
  addNote,
  fitLength,
  noteAt,
  removeNoteAt,
  toggleCell,
  type RollNote,
  setAllLengths,
} from './pianoRoll';

const notes: readonly RollNote[] = [
  { step: 0, key: 0, len: 2 },
  { step: 8, key: 0, len: 4 },
  { step: 4, key: 3, len: 1 },
];

describe('piano roll editing', () => {
  it('finds the note that covers a cell', () => {
    expect(noteAt(notes, 0, 0)).toEqual({ step: 0, key: 0, len: 2 });
    expect(noteAt(notes, 0, 1)).toEqual({ step: 0, key: 0, len: 2 });
    expect(noteAt(notes, 0, 2)).toBeNull();
    expect(noteAt(notes, 0, 11)?.step).toBe(8);
    expect(noteAt(notes, 1, 0)).toBeNull();
  });

  it('adds a note of the chosen length and keeps the notes in playing order', () => {
    const out = addNote(notes, 5, 2, 2);
    expect(out).toHaveLength(4);
    expect(out.map((n) => n.step)).toEqual([0, 2, 4, 8]);
    expect(noteAt(out, 5, 3)).toEqual({ step: 2, key: 5, len: 2 });
    // The input is not changed.
    expect(notes).toHaveLength(3);
  });

  it('shortens a note so it does not run into the next one on its row', () => {
    expect(fitLength(notes, 0, 6, 4)).toBe(2);
    expect(fitLength(notes, 0, 7, 4)).toBe(1);
    expect(fitLength(notes, 0, 4, 4)).toBe(4);
    // Another row is free.
    expect(fitLength(notes, 1, 6, 4)).toBe(4);
    expect(noteAt(addNote(notes, 0, 6, 4), 0, 6)?.len).toBe(2);
  });

  it('shortens a note so it ends with the bar', () => {
    expect(fitLength(notes, 2, 14, 4)).toBe(2);
    expect(fitLength(notes, 2, 15, 2)).toBe(1);
    expect(noteAt(addNote([], 2, 13, 4), 2, 13)?.len).toBe(3);
  });

  it('does not add on a taken cell, outside the bar or on a row that does not exist', () => {
    expect(addNote(notes, 0, 1, 1)).toBe(notes);
    expect(addNote(notes, 0, 16, 1)).toBe(notes);
    expect(addNote(notes, 0, -1, 1)).toBe(notes);
    expect(addNote(notes, 0, 2.5, 1)).toBe(notes);
    expect(addNote(notes, -1, 2, 1)).toBe(notes);
  });

  it('removes the whole note from any of its cells', () => {
    const out = removeNoteAt(notes, 0, 10);
    expect(out).toHaveLength(2);
    expect(noteAt(out, 0, 8)).toBeNull();
    expect(removeNoteAt(notes, 7, 0)).toBe(notes);
  });

  it('a click toggles: add on an empty cell, remove on a note', () => {
    const added = toggleCell([], 4, 4, 2);
    expect(added).toEqual([{ step: 4, key: 4, len: 2 }]);
    expect(toggleCell(added, 4, 5, 2)).toEqual([]);
  });

  it('notes on one row never overlap, whatever is clicked', () => {
    let n: readonly RollNote[] = [];
    for (const step of [12, 3, 0, 9, 14, 5, 1, 15, 7]) n = addNote(n, 0, step, 4);
    for (let s = 0; s < 16; s++)
      expect(n.filter((x) => s >= x.step && s < x.step + x.len).length).toBeLessThanOrEqual(1);
    for (const x of n) expect(x.step + x.len).toBeLessThanOrEqual(16);
  });
});

describe('setting every note length', () => {
  it('resizes every note, stopping at the next note on the row and the end of the bar', () => {
    const notes = [
      { step: 0, key: 0, len: 1 },
      { step: 2, key: 0, len: 1 },
      { step: 1, key: 3, len: 1 },
      { step: 14, key: 5, len: 1 },
    ];
    expect(setAllLengths(notes, 4)).toEqual([
      { step: 0, key: 0, len: 2 },
      { step: 2, key: 0, len: 4 },
      { step: 1, key: 3, len: 4 },
      { step: 14, key: 5, len: 2 },
    ]);
    // Back to sixteenths.
    expect(setAllLengths(setAllLengths(notes, 4), 1)).toEqual(notes);
  });

  it('returns the same list when nothing changes', () => {
    const notes = [{ step: 0, key: 0, len: 2 }];
    expect(setAllLengths(notes, 2)).toBe(notes);
  });
});
