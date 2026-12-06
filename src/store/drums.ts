/**
 * @file src/store/drums.ts
 * @author Asifur Rahman
 * @description Zustand store for the Drums page: the step grid, its length and grid, swing, and the
 * drum mixer. Also exports the gain maths (mute, solo, Main) the audio engine uses for drums and
 * chords.
 */

import { create } from 'zustand';
import {
  DRUM_PATTERNS,
  DRUM_ROW_IDS,
  patternToHits,
  type DrumHits,
  type DrumRow,
} from '@/content/drumPatterns';
import { clampSwing } from '@/audio/swing';
import { STEPS_PER_BAR, clampBars, resizeLoop, type Bars, type GridRes } from '@/theory/grid';

/** Mixer strips: the seven drum rows, the chords and the main output. */
export type StripId = DrumRow | 'ch' | 'm';
/** Strips that can be soloed. Main has only a mute. */
export type SoloId = Exclude<StripId, 'm'>;

/**
 * Fader defaults. Kick, snare, hats, chords and Main are from the prototype; clap, shaker and
 * perc were added with their rows. Main at 0.9 is the level the master bus already plays at. */
export const DEFAULT_VOLUME: Readonly<Record<StripId, number>> = {
  k: 0.9,
  s: 0.8,
  cl: 0.8,
  c: 0.6,
  o: 0.6,
  sh: 0.5,
  pc: 0.6,
  ch: 0.8,
  m: 0.9,
};

export interface DrumsState {
  patternIndex: number;
  hits: DrumHits;
  volume: Record<StripId, number>;
  mute: Partial<Record<StripId, boolean>>;
  solo: Partial<Record<SoloId, boolean>>;
  /** 16th swing in percent: 0 = straight, 100 = triplet shuffle. */
  swing: number;
  /** Loop length in bars (1–4). Each row in `hits` is 16 × bars steps. */
  bars: Bars;
  /** Edit resolution: 16 = 1/16 cells, 8 = 1/8 cells (the off-16ths stay and still play). */
  grid: GridRes;

  /** Load a one-bar preset, repeated across the current length. */
  selectPattern: (i: number) => void;
  /** Toggle a hit at an absolute 16th step (0 to 16 × bars − 1). */
  toggle: (row: DrumRow, step: number) => void;
  /** Replace one row with a one-bar rhythm (16th steps 0–15), repeated in every bar. */
  setRowRhythm: (row: DrumRow, steps: readonly number[]) => void;
  clear: () => void;
  /** Change the length. New bars start as a copy, like Duplicate Loop in Live. */
  setBars: (bars: number) => void;
  setGrid: (grid: GridRes) => void;
  setVolume: (id: StripId, v: number) => void;
  toggleMute: (id: StripId) => void;
  toggleSolo: (id: SoloId) => void;
  setSwing: (amount: number) => void;
}

const clamp01 = (v: number) => (Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : 0);
const emptyRow = (bars: number) => Array<boolean>(STEPS_PER_BAR * bars).fill(false);
/** Build every row of the grid from a function of its id. */
const eachRow = (make: (row: DrumRow) => boolean[]): DrumHits =>
  Object.fromEntries(DRUM_ROW_IDS.map((row) => [row, make(row)])) as DrumHits;

/** The Drums page store: the step grid, its length, the mixer strips and swing. */
export const useDrums = create<DrumsState>()((set, get) => ({
  patternIndex: 0,
  hits: patternToHits(DRUM_PATTERNS[0]!),
  volume: { ...DEFAULT_VOLUME },
  mute: {},
  solo: {},
  swing: 0,
  bars: 1,
  grid: 16,

  selectPattern: (i) =>
    set({ patternIndex: i, hits: patternToHits(DRUM_PATTERNS[i]!, get().bars) }),
  toggle: (row, step) => {
    const len = STEPS_PER_BAR * get().bars;
    if (!Number.isInteger(step) || step < 0 || step >= len) return;
    // resizeLoop returns a fresh, full-length copy of the row, so the flip below never mutates
    // the previous state.
    const hits = { ...get().hits, [row]: resizeLoop(get().hits[row], get().bars, false) };
    hits[row][step] = !hits[row][step];
    set({ hits });
  },
  setRowRhythm: (row, steps) => {
    const bars = get().bars;
    const one = Array.from({ length: STEPS_PER_BAR }, (_, i) => steps.includes(i));
    const line = Array.from({ length: bars }, () => one).flat();
    set({ hits: { ...get().hits, [row]: line } });
  },
  clear: () => {
    const b = get().bars;
    set({ hits: eachRow(() => emptyRow(b)) });
  },
  setBars: (n) => {
    const bars = clampBars(n);
    if (bars === get().bars) return;
    const h = get().hits;
    set({ bars, hits: eachRow((row) => resizeLoop(h[row], bars, false)) });
  },
  setGrid: (grid) => set({ grid }),
  setVolume: (id, v) => set({ volume: { ...get().volume, [id]: clamp01(v) } }),
  toggleMute: (id) => set({ mute: { ...get().mute, [id]: !get().mute[id] } }),
  toggleSolo: (id) => set({ solo: { ...get().solo, [id]: !get().solo[id] } }),
  setSwing: (amount) => set({ swing: clampSwing(amount) }),
}));

/** The parts of the store the gain maths needs. Volumes may be partial (older callers, tests). */
export interface MixLevels {
  volume: Partial<Record<StripId, number>>;
  mute: Partial<Record<StripId, boolean>>;
  solo: Partial<Record<SoloId, boolean>>;
}

/**
 * Fader level of one strip once mute and solo are applied, like Live's mixer:
 * a muted strip is silent, and while anything is soloed only soloed strips play.
 * Soloing the chords silences the drums, and the other way round.
 */
export function stripGain(s: MixLevels, id: SoloId): number {
  if (s.mute[id]) return 0;
  const anySolo = Object.values(s.solo).some(Boolean);
  if (anySolo && !s.solo[id]) return 0;
  return s.volume[id] ?? DEFAULT_VOLUME[id];
}

/** Effective gain for a drum row once mute and solo are applied. */
export const rowGain = (s: MixLevels, row: DrumRow): number => stripGain(s, row);

/** The Main fader as set, or 0 when Main is muted. */
export function mainGain(s: MixLevels): number {
  return s.mute.m ? 0 : (s.volume.m ?? DEFAULT_VOLUME.m);
}

/**
 * What the engine multiplies each note by for Main. The shared master bus
 * already plays at 0.9 (Main's default), so Main is applied relative to that:
 * the default leaves the sound as it was, 100 is a little louder, 0 is silent.
 */
export function mainScale(s: MixLevels): number {
  return mainGain(s) / DEFAULT_VOLUME.m;
}

/** Velocity for a drum hit on `row`: its strip, then Main. */
export function drumOutputGain(s: MixLevels, row: DrumRow): number {
  return rowGain(s, row) * mainScale(s);
}

/**
 * Level for chords (chord finder previews, progressions and the loop's chords):
 * the Chords strip, then Main. At the defaults this is 0.8, the level the loop's
 * chords have always played at.
 */
export function chordOutputGain(s: MixLevels): number {
  return stripGain(s, 'ch') * mainScale(s);
}
