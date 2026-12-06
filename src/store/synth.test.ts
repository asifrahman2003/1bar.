/**
 * @file src/store/synth.test.ts
 * @author Asifur Rahman
 * @description Unit tests for `store/synth.ts`: the default patch, partial presets, the newer knobs
 * and `synthParams()`.
 */

import { afterEach, describe, expect, it } from 'vitest';
import { synthParams, useSynth } from './synth';
import { DEFAULT_SYNTH } from '@/theory/synth';
import { SYNTH_PRESETS } from '@/content/synths';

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

  it('sets the newer knobs and keeps them in the plain parameters', () => {
    const st = useSynth.getState();
    st.setKnob('detune', 12);
    st.setKnob('sub', 40);
    st.setKnob('fenv', 55);
    st.setKnob('ktrack', 100);
    st.setKnob('div', 4);
    st.apply({ shape: 'square', sync: true });
    expect(synthParams()).toEqual({
      ...DEFAULT_SYNTH,
      detune: 12,
      sub: 40,
      fenv: 55,
      ktrack: 100,
      div: 4,
      shape: 'square',
      sync: true,
    });
  });

  it('a preset names every control, so it fully defines the sound', () => {
    const keys = Object.keys(DEFAULT_SYNTH).sort();
    for (const p of SYNTH_PRESETS) {
      expect(Object.keys(p.params).sort(), p.name).toEqual(keys);
      // Whatever was set before, the preset wins.
      useSynth.getState().apply({ detune: 50, sub: 100, fenv: 100, ktrack: 100, sync: true });
      useSynth.getState().apply(p.params);
      expect(synthParams(), p.name).toEqual(p.params);
    }
  });

  it('resets', () => {
    useSynth.getState().setKnob('cut', 1);
    useSynth.getState().reset();
    expect(useSynth.getState().cut).toBe(DEFAULT_SYNTH.cut);
  });
});
