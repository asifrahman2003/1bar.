/**
 * @file src/store/synthLoop.ts
 * @author Asifur Rahman
 * @description Zustand store for the Synths page loop: the piano-roll notes, the pattern they came
 * from, the note length, what plays along (drums, bass) and whether it is playing.
 */

import { create } from 'zustand';
import { SYNTH_LOOPS, type SynthLoopNote } from '@/content/synths';
import { setAllLengths, toggleCell, type NoteLength } from '@/theory/pianoRoll';

export interface SynthLoopState {
  /** Index into SYNTH_LOOPS: the pattern the notes started from. */
  pattern: number;
  /** The notes that play. The player reads them on every step, so edits are heard mid-loop. */
  notes: readonly SynthLoopNote[];
  /** True once the notes are no longer the chosen pattern's own. */
  edited: boolean;
  /** Note length in 16ths: choosing one resizes every note, and new notes use it. */
  noteLen: NoteLength;
  /** Play the Drums page pattern along with the loop. */
  drums: boolean;
  /** Play a fixed C bass line along with the loop. */
  bass: boolean;
  running: boolean;
  /** Load a pattern. It replaces the notes, edited or not. */
  setPattern: (pattern: number) => void;
  /** A click on the piano roll: add a note at an empty cell, or remove the note there. */
  toggleCell: (key: number, step: number) => void;
  /** Remove every note. */
  clear: () => void;
  setNoteLen: (len: NoteLength) => void;
  setDrums: (on: boolean) => void;
  setBass: (on: boolean) => void;
  setRunning: (running: boolean) => void;
}

/** The Synths page loop: its notes, what plays along, and whether it is playing. */
export const useSynthLoop = create<SynthLoopState>()((set, get) => ({
  pattern: 0,
  notes: SYNTH_LOOPS[0]?.notes ?? [],
  edited: false,
  noteLen: 1,
  drums: false,
  bass: false,
  running: false,
  setPattern: (pattern) => {
    const loop = SYNTH_LOOPS[pattern];
    if (loop) set({ pattern, notes: loop.notes, edited: false });
  },
  toggleCell: (key, step) => {
    const notes = toggleCell(get().notes, key, step, get().noteLen);
    // toggleCell returns the same array when a click changes nothing, so only real edits count.
    if (notes !== get().notes) set({ notes, edited: true });
  },
  clear: () => set({ notes: [], edited: true }),
  setNoteLen: (noteLen) => {
    const notes = setAllLengths(get().notes, noteLen);
    set(notes === get().notes ? { noteLen } : { noteLen, notes, edited: true });
  },
  setDrums: (drums) => set({ drums }),
  setBass: (bass) => set({ bass }),
  setRunning: (running) => set({ running }),
}));
