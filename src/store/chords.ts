/**
 * @file src/store/chords.ts
 * @author Asifur Rahman
 * @description Zustand store for the Chords page: the chord grid options, the editable chord loop
 * (progression and rhythm) and the melody sketch with its A, B, C slots. Actions wrap the pure
 * edits in `theory/loop.ts`.
 */

import { create } from 'zustand';
import { DEFAULT_MELODY, REST, type Melody } from '@/theory/melody';
import { clampBars, resizeLoop, stepsPerCell, type Bars, type GridRes } from '@/theory/grid';
import { progressionsFor } from '@/theory/progressions';
import { CHORD_RHYTHMS } from '@/theory/rhythms';
import type { ChordType } from '@/theory/chords';
import { SCALES, type Scale } from '@/theory/scales';
import {
  addSlot,
  nudgeHit,
  progressionPresetIndex,
  removeHit,
  removeSlot,
  rhythmPresetIndex,
  rhythmSteps,
  sameDegrees,
  sameSteps,
  setSlot,
  stretchHit,
  toggleHit,
} from '@/theory/loop';
import { useTransport } from './transport';

/** A melody kept in one of the A, B, C slots, with what made it. */
export interface MelodySlot {
  melody: Melody;
  bars: Bars;
  /** Which idea wrote it, or -1. */
  how: number;
  /** The melody a Counter-melody answers, so "Another one" can answer it again. */
  call: Melody | null;
}

/** How many melodies can be kept side by side. */
export const MELODY_SLOTS = 3;

/** Fields only the loop actions may change, so `degrees` and `rhythm` stay in step with the flags. */
type LoopFields =
  'progIndex' | 'rhythmIndex' | 'degrees' | 'rhythm' | 'progEdited' | 'rhythmEdited';

type Actions =
  | 'set'
  | 'setMelodyBars'
  | 'setMelodyGrid'
  | 'loadProgression'
  | 'loadRhythm'
  | 'resetLoopToPreset'
  | 'setChord'
  | 'addChord'
  | 'removeChord'
  | 'setRhythmGrid'
  | 'strike'
  | 'stretchHit'
  | 'nudgeHit'
  | 'removeHit'
  | 'followScale'
  | 'keepMelody'
  | 'loadMelody';

export interface ChordsState {
  /** Selected scale degree (0–6). */
  degree: number;
  /** What the chord grid and the loop build on each degree: triad, 7th, add9, sus2, sus4 or 9th. */
  chordType: ChordType;
  /** Double the root an octave up. */
  doubleRoot: boolean;
  /**
   * Voice-lead the chord loop: each chord takes the inversion closest to the one
   * before. Off, every loop chord is stacked from its root like the chord cards.
   */
  smoothVoicing: boolean;
  /** The preset progression loaded last: an index into the progressions for the current scale. */
  progIndex: number;
  /** The preset rhythm loaded last: an index into CHORD_RHYTHMS. */
  rhythmIndex: number;
  /** The progression that plays, as scale degrees. Presets load into it. */
  degrees: number[];
  /** The chord rhythm that plays: one bar, how long a chord struck at each 16th rings (0 = none). */
  rhythm: number[];
  /** True while `degrees` differs from every preset for the current scale. */
  progEdited: boolean;
  /** True while `rhythm` differs from every preset rhythm. */
  rhythmEdited: boolean;
  /** Chord rhythm edit resolution: 16 = 1/16 cells, 8 = 1/8 cells. */
  rhythmGrid: GridRes;
  /** "Change chord every", in 16th steps. */
  changeEvery: number;
  /** 16 × melodyBars steps. */
  melody: Melody;
  /** Melody length in bars (1–4). */
  melodyBars: Bars;
  /** Melody edit resolution: 16 = 1/16 cells, 8 = 1/8 cells. */
  melodyGrid: GridRes;
  /** Which generator made the current melody, or -1. */
  melodyHow: number;
  /** New ideas are as long as the chord loop (1–4 bars), so they cover every chord. */
  melodyMatchLoop: boolean;
  /** The melody the current Counter-melody answers, or null. */
  melodyCall: Melody | null;
  /** Melodies kept side by side (A, B, C). Null is an empty slot. */
  melodySlots: readonly (MelodySlot | null)[];
  /** Play the drums under the loop. */
  drumsInLoop: boolean;

  set: (patch: Partial<Omit<ChordsState, Actions | LoopFields>>) => void;
  /** Change the melody length. New bars start as a copy, like Duplicate Loop in Live. */
  setMelodyBars: (bars: number) => void;
  setMelodyGrid: (grid: GridRes) => void;

  /** Load a preset progression (for the current scale) into the loop. */
  loadProgression: (i: number) => void;
  /** Load a preset chord rhythm into the loop. */
  loadRhythm: (i: number) => void;
  /** Reload the last preset progression and rhythm. */
  resetLoopToPreset: () => void;
  /** Put a scale degree in one slot of the progression. */
  setChord: (slot: number, degree: number) => void;
  /** Add a chord at the end (2–8 chords). The home chord unless you say otherwise. */
  addChord: (degree?: number) => void;
  removeChord: (slot: number) => void;
  setRhythmGrid: (grid: GridRes) => void;
  /** A click on the rhythm: strike a chord (one cell long) or clear the hit there. */
  strike: (step: number) => void;
  /** A shift-click: lengthen the hit here, or stretch the hit before it to end here. */
  stretchHit: (step: number) => void;
  /** Longer (+1) or shorter (−1), by one grid cell. */
  nudgeHit: (step: number, dir: 1 | -1) => void;
  removeHit: (step: number) => void;
  /** Called when the scale changes: an unedited progression switches to that scale's preset. */
  followScale: (scale: Scale) => void;
  /** Keep the melody in slot `i` (0 = A), replacing what was there. */
  keepMelody: (i: number) => void;
  /** Put the melody kept in slot `i` back in the grid, with its length. */
  loadMelody: (i: number) => void;
}

// Reads the scale when an action runs, not when the store is made: the scale can change any time.
const scaleNow = () => SCALES[useTransport.getState().scaleIndex]!;
/** The rhythm the loop opens on: index 2 in CHORD_RHYTHMS, Off-beat stabs. */
const START_RHYTHM = 2;

/** The Chords page store. The engine reads it with getState() on every step. */
export const useChords = create<ChordsState>()((set, get) => {
  /** A new progression. When it is one of the presets, it counts as that preset. */
  const editDegrees = (degrees: number[]) => {
    const pi = progressionPresetIndex(degrees, progressionsFor(scaleNow()));
    set(pi >= 0 ? { degrees, progIndex: pi, progEdited: false } : { degrees, progEdited: true });
  };
  /** A new rhythm. Like a progression, it counts as a preset when it matches one. */
  const editRhythm = (rhythm: number[]) => {
    if (sameSteps(rhythm, get().rhythm)) return;
    const ri = rhythmPresetIndex(rhythm);
    set(
      ri >= 0 ? { rhythm, rhythmIndex: ri, rhythmEdited: false } : { rhythm, rhythmEdited: true },
    );
  };
  const cell = () => stepsPerCell(get().rhythmGrid);

  return {
    degree: 0,
    chordType: 'triad',
    doubleRoot: true,
    smoothVoicing: true,
    progIndex: 0,
    rhythmIndex: START_RHYTHM,
    degrees: [...(progressionsFor(scaleNow())[0]?.degrees ?? [0, 3])],
    rhythm: rhythmSteps(CHORD_RHYTHMS[START_RHYTHM]!),
    progEdited: false,
    rhythmEdited: false,
    rhythmGrid: 16,
    changeEvery: 16,
    melody: DEFAULT_MELODY,
    melodyBars: 1,
    melodyGrid: 16,
    melodyHow: -1,
    melodyMatchLoop: true,
    melodyCall: null,
    melodySlots: Array.from({ length: MELODY_SLOTS }, () => null),
    drumsInLoop: true,
    set: (patch) => set(patch),
    setMelodyBars: (n) => {
      const melodyBars = clampBars(n);
      if (melodyBars === get().melodyBars) return;
      set({ melodyBars, melody: resizeLoop(get().melody, melodyBars, REST) });
    },
    setMelodyGrid: (melodyGrid) => set({ melodyGrid }),

    loadProgression: (i) => {
      const p = progressionsFor(scaleNow())[i];
      if (p) set({ progIndex: i, degrees: [...p.degrees], progEdited: false });
    },
    loadRhythm: (i) => {
      const r = CHORD_RHYTHMS[i];
      if (r) set({ rhythmIndex: i, rhythm: rhythmSteps(r), rhythmEdited: false });
    },
    resetLoopToPreset: () => {
      const presets = progressionsFor(scaleNow());
      if (presets.length) get().loadProgression(Math.min(get().progIndex, presets.length - 1));
      get().loadRhythm(get().rhythmIndex);
    },
    setChord: (slot, degree) => {
      const next = setSlot(get().degrees, slot, degree);
      if (!sameDegrees(next, get().degrees)) editDegrees(next);
    },
    addChord: (degree = 0) => {
      const next = addSlot(get().degrees, degree);
      if (next.length !== get().degrees.length) editDegrees(next);
    },
    removeChord: (slot) => {
      const next = removeSlot(get().degrees, slot);
      if (next.length !== get().degrees.length) editDegrees(next);
    },
    setRhythmGrid: (rhythmGrid) => set({ rhythmGrid }),
    strike: (step) => editRhythm(toggleHit(get().rhythm, step, cell())),
    stretchHit: (step) => editRhythm(stretchHit(get().rhythm, step, cell())),
    nudgeHit: (step, dir) => editRhythm(nudgeHit(get().rhythm, step, dir * cell())),
    removeHit: (step) => editRhythm(removeHit(get().rhythm, step)),
    followScale: (scale) => {
      const presets = progressionsFor(scale);
      // A scale without chords keeps the progression for when you come back.
      if (presets.length === 0) return;
      const c = get();
      if (!c.progEdited) {
        const pi = Math.min(c.progIndex, presets.length - 1);
        set({ progIndex: pi, degrees: [...presets[pi]!.degrees] });
        return;
      }
      // Your own progression stays. It may now be one of this scale's presets.
      const pi = progressionPresetIndex(c.degrees, presets);
      if (pi >= 0) set({ progIndex: pi, progEdited: false });
    },
    keepMelody: (i) => {
      const c = get();
      if (i < 0 || i >= MELODY_SLOTS) return;
      const melodySlots = [...c.melodySlots];
      melodySlots[i] = {
        melody: [...c.melody],
        bars: c.melodyBars,
        how: c.melodyHow,
        call: c.melodyCall,
      };
      set({ melodySlots });
    },
    loadMelody: (i) => {
      const slot = get().melodySlots[i];
      if (!slot) return;
      set({
        melody: [...slot.melody],
        melodyBars: slot.bars,
        melodyHow: slot.how,
        melodyCall: slot.call,
      });
    },
  };
});

// The progression is stored as scale degrees, so it follows the root by itself.
// A scale change can swap the preset list (major-type or minor-type), so an
// unedited progression reloads the same preset from the new list.
useTransport.subscribe((t, prev) => {
  if (t.scaleIndex === prev.scaleIndex) return;
  const scale = SCALES[t.scaleIndex];
  if (scale) useChords.getState().followScale(scale);
});
