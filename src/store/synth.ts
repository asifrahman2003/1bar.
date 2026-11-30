import { create } from 'zustand';
import { DEFAULT_SYNTH, type SynthParams } from '@/theory/synth';

export type SynthKnob = 'cut' | 'res' | 'a' | 'd' | 's' | 'r' | 'rate' | 'depth';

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
  const { wave, ft, cut, res, a, d, s: sus, r, lfo, rate, depth, oct } = s;
  return { wave, ft, cut, res, a, d, s: sus, r, lfo, rate, depth, oct };
}
