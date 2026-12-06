/**
 * @file src/store/transport.ts
 * @author Asifur Rahman
 * @description Zustand store for the shared transport: tempo (with tap tempo), key root, scale,
 * which player is running and the current play position.
 */

import { create } from 'zustand';
import { SCALES } from '@/theory/scales';

/** Which player has the transport, or null when nothing is playing. */
export type PlayMode = 'drums' | 'loop' | 'bass' | 'mix' | null;

export interface TransportState {
  bpm: number;
  /** Key root as a pitch class, 0 = C. */
  root: number;
  /** Index into SCALES. */
  scaleIndex: number;
  /** What is currently playing, if anything. */
  mode: PlayMode;
  /** Current 16th step (0–15) and bar, or -1 when stopped. */
  step: number;
  bar: number;
  taps: number[];

  setBpm: (bpm: number) => void;
  nudgeBpm: (delta: number) => void;
  tap: (now?: number) => void;
  setRoot: (root: number) => void;
  stepRoot: (dir: 1 | -1) => void;
  setScale: (index: number) => void;
  stepScale: (dir: 1 | -1) => void;
  setMode: (mode: PlayMode) => void;
  setPosition: (step: number, bar: number) => void;
}

/** Whole BPM between 60 and 200, the range the transport offers. */
export const clampBpm = (v: number): number => Math.max(60, Math.min(200, Math.round(v)));

/** The shared transport. Players read it with getState() and report their position back. */
export const useTransport = create<TransportState>()((set, get) => ({
  bpm: 124,
  root: 9, // A
  scaleIndex: 4, // Minor
  mode: null,
  step: -1,
  bar: 0,
  taps: [],

  setBpm: (bpm) => set({ bpm: clampBpm(bpm) }),
  nudgeBpm: (d) => set({ bpm: clampBpm(get().bpm + d) }),
  tap: (now = Date.now()) => {
    // Average the gaps between taps made within the last 2.5 seconds.
    const taps = [...get().taps.filter((t) => now - t < 2500), now];
    const next: Partial<TransportState> = { taps };
    if (taps.length >= 2) {
      const span = taps[taps.length - 1]! - taps[0]!;
      // Average gap between taps in ms; a minute has 60 000 ms, which gives beats per minute.
      next.bpm = clampBpm(60000 / (span / (taps.length - 1)));
    }
    set(next);
  },
  setRoot: (root) => set({ root: ((root % 12) + 12) % 12 }),
  stepRoot: (dir) => set({ root: (get().root + dir + 12) % 12 }),
  setScale: (scaleIndex) => set({ scaleIndex }),
  stepScale: (dir) => set({ scaleIndex: (get().scaleIndex + dir + SCALES.length) % SCALES.length }),
  setMode: (mode) => set(mode ? { mode } : { mode, step: -1, bar: 0 }),
  setPosition: (step, bar) => set({ step, bar }),
}));
