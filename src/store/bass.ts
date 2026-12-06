/**
 * @file src/store/bass.ts
 * @author Asifur Rahman
 * @description Zustand store for the Bass page: the editable bassline (roles, not pitches), its
 * length and grid, the preset it came from, and the playback options. Actions wrap the pure edits
 * in `theory/bassline.ts`.
 */

import { create } from 'zustand';
import { BASS_PATTERNS } from '@/theory/bass';
import {
  addGhostNotes,
  capLengths,
  cycleAt,
  emptyLine,
  generateBassLine,
  nudgeLength,
  patternLine,
  removeNote,
  stretchTo,
  updateNote,
  varyLastBar,
  walkToNextChord,
  type BassGeneratorId,
  type BassLine,
  type BassModifierId,
  type BassNote,
  type Kicks,
  type Rng,
} from '@/theory/bassline';
import {
  STEPS_PER_BAR,
  clampBars,
  resizeLoop,
  stepsPerCell,
  type Bars,
  type GridRes,
} from '@/theory/grid';

/** What the generators and modifiers need from the rest of the app. */
export interface WriteInput {
  kicks: Kicks;
  /** "Change chord every", in 16th steps. */
  changeEvery: number;
  rng?: Rng;
}

export interface BassState {
  /** The preset (index into BASS_PATTERNS) that was loaded last. */
  patternIndex: number;
  /** True once the line no longer matches that preset (an edit, a generator or a modifier). */
  edited: boolean;
  /** The generator or modifier used last, for its explanation. Null after a preset or a click. */
  how: BassGeneratorId | BassModifierId | null;
  /** 16 × bars steps: a note starts on a step, or the step is null. */
  line: BassLine;
  /** Loop length in bars (1–4). */
  bars: Bars;
  /** Edit resolution: 16 = 1/16 cells, 8 = 1/8 cells (notes on the off-16ths stay and play). */
  grid: GridRes;
  /** Index into BASS_SOUNDS. */
  soundIndex: number;
  /** Play the chord loop with the bass. */
  chordsOn: boolean;
  /** Dip the bass on every kick, like a sidechain. */
  duck: boolean;

  set: (patch: Partial<Pick<BassState, 'soundIndex' | 'chordsOn' | 'duck'>>) => void;
  /** Load a one-bar preset, repeated across the current length. */
  loadPattern: (i: number) => void;
  /** Back to one bar of the last preset. */
  resetToPreset: () => void;
  /** A click: add a root, move a note to its next role, or clear it after the approach note. */
  cycle: (step: number) => void;
  /** A shift-click: lengthen the note here, or stretch the note before it to end here. */
  stretch: (step: number) => void;
  updateNote: (step: number, patch: Partial<BassNote>) => void;
  /** Longer (+1) or shorter (−1), by one grid cell. */
  nudgeLength: (step: number, dir: 1 | -1) => void;
  remove: (step: number) => void;
  /** Change the length. New bars start as a copy, like Duplicate Loop in Live. */
  setBars: (bars: number) => void;
  setGrid: (grid: GridRes) => void;
  generate: (id: BassGeneratorId, input: WriteInput) => void;
  modify: (id: BassModifierId, input: WriteInput) => void;
}

/** The preset the page opens on: index 1 in BASS_PATTERNS, Off-beat house. */
const START = 1;

/** The Bass page store. The engine reads it with getState() on every step. */
export const useBass = create<BassState>()((set, get) => {
  // One grid cell in 16ths (1 at 1/16, 2 at 1/8): new notes and nudges move by a whole cell.
  const cell = () => stepsPerCell(get().grid);
  const edit = (line: BassLine) => set({ line, edited: true, how: null });
  const inLine = (step: number) => Number.isInteger(step) && step >= 0 && step < get().line.length;

  return {
    patternIndex: START,
    edited: false,
    how: null,
    line: patternLine(BASS_PATTERNS[START]!),
    bars: 1,
    grid: 16,
    soundIndex: 2,
    chordsOn: true,
    duck: true,

    set: (patch) => set(patch),
    loadPattern: (i) => {
      const p = BASS_PATTERNS[i];
      if (!p) return;
      set({ patternIndex: i, edited: false, how: null, line: patternLine(p, get().bars) });
    },
    resetToPreset: () => {
      const p = BASS_PATTERNS[get().patternIndex] ?? BASS_PATTERNS[START]!;
      set({ bars: 1, edited: false, how: null, line: patternLine(p, 1) });
    },
    cycle: (step) => {
      if (inLine(step)) edit(cycleAt(get().line, step, cell()));
    },
    stretch: (step) => {
      if (inLine(step)) edit(stretchTo(get().line, step, cell()));
    },
    updateNote: (step, patch) => {
      if (inLine(step) && get().line[step]) edit(updateNote(get().line, step, patch));
    },
    nudgeLength: (step, dir) => {
      if (inLine(step) && get().line[step]) edit(nudgeLength(get().line, step, dir * cell()));
    },
    remove: (step) => {
      if (inLine(step) && get().line[step]) edit(removeNote(get().line, step));
    },
    setBars: (n) => {
      const bars = clampBars(n);
      if (bars === get().bars) return;
      set({ bars, line: capLengths(resizeLoop(get().line, bars, null)) });
    },
    setGrid: (grid) => set({ grid }),
    generate: (id, input) => {
      const line = generateBassLine(id, {
        bars: get().bars,
        cell: cell(),
        kicks: input.kicks,
        rng: input.rng ?? Math.random,
      });
      set({ line, edited: true, how: id });
    },
    modify: (id, input) => {
      const rng = input.rng ?? Math.random;
      let line = get().line;
      if (id === 'ghosts') line = addGhostNotes(line, { cell: cell(), kicks: input.kicks, rng });
      else if (id === 'walk') line = walkToNextChord(line, input.changeEvery, cell());
      else if (id === 'clear') line = emptyLine(STEPS_PER_BAR * get().bars);
      else {
        // A fill needs a bar to answer: a one-bar loop becomes two, and only bar 2 varies.
        if (get().bars === 1) {
          get().setBars(2);
          line = get().line;
        }
        line = varyLastBar(line, rng, cell());
      }
      set({ line, edited: true, how: id });
    },
  };
});
