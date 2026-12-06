/**
 * @file src/store/mixer.ts
 * @author Asifur Rahman
 * @description Zustand store for the Mix page demo mixer: faders, sends, mute and solo for eight
 * tracks, two returns and Main, the strip on view, and the "try this" moves applied on top of the
 * default mix.
 */

import { create } from 'zustand';

/** Number of track strips; the returns and main follow them. */
export const TRACK_COUNT = 8;
/** Index of the two returns and the main channel in `volume` and `mute`. */
export const REVERB = 8;
export const DELAY = 9;
export const MAIN = 10;
/** The strip shown in the device view when the page opens: the bass. */
export const DEFAULT_STRIP = 4;

/** A mixing move, applied on top of the default mix. Indexes are strip numbers. */
export interface MixPreset {
  volume?: Readonly<Record<number, number>>;
  sendA?: Readonly<Record<number, number>>;
  sendB?: Readonly<Record<number, number>>;
  mute?: readonly number[];
  solo?: readonly number[];
}

export interface MixerState {
  /** 0–1 fader for 8 tracks, reverb return, delay return and main. */
  volume: number[];
  /** Send A (reverb) and send B (delay) per track. */
  sendA: number[];
  sendB: number[];
  mute: Record<number, boolean>;
  solo: Record<number, boolean>;
  /** Global 16th step in the 4-bar demo (0–63), or -1. */
  step: number;
  /** Strip whose device chain is shown (0–10). */
  selected: number;
  /** Index of the last "try this" move, or -1. */
  move: number;

  setVolume: (i: number, v: number) => void;
  setSend: (which: 'A' | 'B', i: number, v: number) => void;
  toggleMute: (i: number) => void;
  toggleSolo: (i: number) => void;
  select: (i: number) => void;
  /** Go back to the default mix, apply a preset, and remember which move it was. */
  applyMove: (move: number, preset: MixPreset) => void;
  reset: () => void;
  setStep: (s: number) => void;
}

/**
 * The default mix, made fresh on every call so a reset never shares arrays with old state.
 * `volume` holds the 8 tracks, then the reverb return, the delay return and Main.
 */
const defaults = () => ({
  volume: [0.86, 0.68, 0.54, 0.5, 0.76, 0.6, 0.62, 0.72, 0.58, 0.54, 0.8],
  sendA: [0, 0.3, 0.15, 0.2, 0, 0.5, 0.4, 0.5],
  sendB: [0, 0, 0, 0.15, 0, 0.2, 0.5, 0.4],
  mute: {} as Record<number, boolean>,
  solo: {} as Record<number, boolean>,
});

/** Strip numbers as a { [strip]: true } record, for mute and solo. */
const flags = (list: readonly number[] = []): Record<number, boolean> =>
  Object.fromEntries(list.map((i) => [i, true]));

/** `base` with the values in `over` swapped in at their strip numbers. */
const patch = (base: number[], over: Readonly<Record<number, number>> = {}): number[] =>
  base.map((x, j) => over[j] ?? x);

/** The Mix page store: faders, sends, mute and solo for the demo mixer, and the strip on view. */
export const useMixer = create<MixerState>()((set, get) => ({
  ...defaults(),
  step: -1,
  selected: DEFAULT_STRIP,
  move: -1,
  setVolume: (i, v) => set({ volume: get().volume.map((x, j) => (j === i ? v : x)) }),
  setSend: (which, i, v) => {
    const key = which === 'A' ? 'sendA' : 'sendB';
    // A computed key widens to string, so the cast names one of the send arrays for TypeScript.
    set({ [key]: get()[key].map((x, j) => (j === i ? v : x)) } as Pick<MixerState, 'sendA'>);
  },
  toggleMute: (i) => set({ mute: { ...get().mute, [i]: !get().mute[i] } }),
  toggleSolo: (i) => set({ solo: { ...get().solo, [i]: !get().solo[i] } }),
  select: (selected) => set({ selected }),
  applyMove: (move, p) => {
    const d = defaults();
    set({
      volume: patch(d.volume, p.volume),
      sendA: patch(d.sendA, p.sendA),
      sendB: patch(d.sendB, p.sendB),
      mute: flags(p.mute),
      solo: flags(p.solo),
      move,
    });
  },
  reset: () => set({ ...defaults(), move: -1 }),
  setStep: (step) => set({ step }),
}));
