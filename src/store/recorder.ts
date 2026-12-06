/**
 * @file src/store/recorder.ts
 * @author Asifur Rahman
 * @description Zustand store for the Play page recorder: its settings (length, count-in,
 * metronome, quantize grid), what it is doing, the timing of the current run for the playhead,
 * the take so far while recording, and the last take. `src/audio/recorder.ts` drives it.
 */

import { create } from 'zustand';
import type { MidiNote } from '@/lib/midi';

export type RecorderPhase = 'idle' | 'countin' | 'recording' | 'playing';
export type TakeBars = 1 | 2 | 4 | 8;
/** Quantize grid in 16th steps: 0 = as played, 1 = 16ths, 2 = 8ths. */
export type TakeGrid = 0 | 1 | 2;

export interface Take {
  /** As played, inside the take's length; quantizing happens on the way out. */
  notes: readonly MidiNote[];
  bpm: number;
  bars: TakeBars;
}

/** The current run, for the playhead: a fresh id restarts its CSS animation. */
export interface RecorderRun {
  id: number;
  /** Seconds before the playhead starts moving: the count-in, if any. */
  delay: number;
  /** Seconds the playhead takes to cross. */
  duration: number;
}

export interface RecorderState {
  phase: RecorderPhase;
  bars: TakeBars;
  countIn: boolean;
  click: boolean;
  grid: TakeGrid;
  take: Take | null;
  run: RecorderRun | null;
  /** The take so far while recording, for the piano roll; null otherwise. */
  live: readonly MidiNote[] | null;

  setBars: (bars: TakeBars) => void;
  setCountIn: (on: boolean) => void;
  setClick: (on: boolean) => void;
  setGrid: (grid: TakeGrid) => void;
  setPhase: (phase: RecorderPhase, run?: RecorderRun | null) => void;
  setTake: (take: Take | null) => void;
  setLive: (live: readonly MidiNote[] | null) => void;
}

export const useRecorder = create<RecorderState>()((set) => ({
  phase: 'idle',
  bars: 2,
  countIn: true,
  click: true,
  grid: 1,
  take: null,
  run: null,
  live: null,

  setBars: (bars) => set({ bars }),
  setCountIn: (countIn) => set({ countIn }),
  setClick: (click) => set({ click }),
  setGrid: (grid) => set({ grid }),
  setPhase: (phase, run) => set(run === undefined ? { phase } : { phase, run }),
  setTake: (take) => set({ take }),
  setLive: (live) => set({ live }),
}));
