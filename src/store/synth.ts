/**
 * @file src/store/synth.ts
 * @author Asifur Rahman
 * @description Zustand store for the Synths page synth: every parameter in `SynthParams` plus
 * actions to set a knob, apply a preset or reset. `synthParams()` returns the plain parameters for
 * the audio code.
 */

import { create } from 'zustand';
import { DEFAULT_SYNTH, type SynthParams } from '@/theory/synth';

/** The numeric parameters a knob or slider sets. */
export type SynthKnob =
  | 'cut'
  | 'res'
  | 'a'
  | 'd'
  | 's'
  | 'r'
  | 'rate'
  | 'depth'
  | 'detune'
  | 'sub'
  | 'fenv'
  | 'ktrack'
  | 'div';

export interface SynthState extends SynthParams {
  /** Set one or more parameters. Presets only set what they name, like the prototype. */
  apply: (p: Partial<SynthParams>) => void;
  setKnob: (key: SynthKnob, value: number) => void;
  reset: () => void;
}

/** The Synths page synth. Audio reads it with getState() when a note starts. */
export const useSynth = create<SynthState>()((set) => ({
  ...DEFAULT_SYNTH,
  apply: (p) => set(p),
  setKnob: (key, value) => set({ [key]: value } as Pick<SynthParams, SynthKnob>),
  reset: () => set(DEFAULT_SYNTH),
}));

/** The plain parameters, without the actions. */
export function synthParams(s: SynthState = useSynth.getState()): SynthParams {
  return {
    wave: s.wave,
    ft: s.ft,
    cut: s.cut,
    res: s.res,
    a: s.a,
    d: s.d,
    s: s.s,
    r: s.r,
    lfo: s.lfo,
    rate: s.rate,
    depth: s.depth,
    oct: s.oct,
    detune: s.detune,
    sub: s.sub,
    fenv: s.fenv,
    ktrack: s.ktrack,
    shape: s.shape,
    sync: s.sync,
    div: s.div,
  };
}
