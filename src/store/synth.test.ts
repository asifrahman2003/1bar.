import { afterEach, describe, expect, it } from 'vitest';
import { synthParams, useSynth } from './synth';
import { DEFAULT_SYNTH } from '@/theory/synth';

afterEach(() => useSynth.getState().reset());

describe('synth store', () => {
  it('starts on the prototype defaults', () => {
    expect(synthParams()).toEqual(DEFAULT_SYNTH);
  });

  it('applies a preset without touching what it leaves out', () => {
    useSynth.getState().setKnob('rate', 77);
    useSynth.getState().apply({ wave: 'square', cut: 38, lfo: 'off', oct: -1 });
    const s = useSynth.getState();
    expect(s.wave).toBe('square');
    expect(s.oct).toBe(-1);
    expect(s.rate).toBe(77);
  });

  it('resets', () => {
    useSynth.getState().setKnob('cut', 1);
    useSynth.getState().reset();
    expect(useSynth.getState().cut).toBe(DEFAULT_SYNTH.cut);
  });
});
