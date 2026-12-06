/**
 * @file src/theory/pianoRoll.ts
 * @author Asifur Rahman
 * @description Editing a one-bar piano roll: rows are keys, columns are 16th steps. A row plays one
 * note at a time, so notes on the same row never overlap.
 */

/** One note: where it starts (16th step from 0), which row it is on, and its length in 16ths. */
export interface RollNote {
  step: number;
  key: number;
  len: number;
}

/** 16ths in the bar. */
export const ROLL_STEPS = 16;

/** Lengths offered for a new note, in 16ths: 1/16, 1/8 and 1/4. */
export const NOTE_LENGTHS = [1, 2, 4] as const;
export type NoteLength = (typeof NOTE_LENGTHS)[number];

/** The note that covers a cell: it started on or before `step` and has not ended yet. */
export function noteAt(notes: readonly RollNote[], key: number, step: number): RollNote | null {
  return notes.find((n) => n.key === key && step >= n.step && step < n.step + n.len) ?? null;
}

/**
 * The length a new note gets at a cell: the length asked for, shortened so it ends by the
 * end of the bar and before the next note on the same row. 0 when the cell is taken or
 * outside the bar.
 */
export function fitLength(
  notes: readonly RollNote[],
  key: number,
  step: number,
  len: number,
): number {
  if (!Number.isInteger(step) || step < 0 || step >= ROLL_STEPS) return 0;
  if (noteAt(notes, key, step)) return 0;
  let room = ROLL_STEPS - step;
  for (const n of notes) if (n.key === key && n.step > step) room = Math.min(room, n.step - step);
  return Math.max(1, Math.min(Math.floor(len) || 1, room));
}

/** Notes in playing order: by step, then low key first. */
const inOrder = (notes: readonly RollNote[]): RollNote[] =>
  [...notes].sort((a, b) => a.step - b.step || a.key - b.key);

/** Add a note at an empty cell. A taken cell, or one outside the bar, changes nothing. */
export function addNote(
  notes: readonly RollNote[],
  key: number,
  step: number,
  len: number,
): readonly RollNote[] {
  const fit = fitLength(notes, key, step, len);
  if (!fit || !Number.isInteger(key) || key < 0) return notes;
  return inOrder([...notes, { step, key, len: fit }]);
}

/** Remove the note that covers a cell, wherever in the note the cell is. */
export function removeNoteAt(
  notes: readonly RollNote[],
  key: number,
  step: number,
): readonly RollNote[] {
  const hit = noteAt(notes, key, step);
  return hit ? notes.filter((n) => n !== hit) : notes;
}

/** A click on a cell: remove the note there, or add one of `len` 16ths. */
export function toggleCell(
  notes: readonly RollNote[],
  key: number,
  step: number,
  len: number,
): readonly RollNote[] {
  return noteAt(notes, key, step) ? removeNoteAt(notes, key, step) : addNote(notes, key, step, len);
}

/**
 * Give every note the same length, in 16ths. Each note is shortened where it would run past
 * the end of the bar or into the next note on its row; notes on other rows may overlap it.
 */
export function setAllLengths(notes: readonly RollNote[], len: number): readonly RollNote[] {
  const want = Math.max(1, Math.floor(len) || 1);
  let changed = false;
  const out = notes.map((n) => {
    let room = ROLL_STEPS - n.step;
    for (const o of notes)
      if (o.key === n.key && o.step > n.step) room = Math.min(room, o.step - n.step);
    const fit = Math.max(1, Math.min(want, room));
    if (fit === n.len) return n;
    changed = true;
    return { ...n, len: fit };
  });
  return changed ? out : notes;
}
