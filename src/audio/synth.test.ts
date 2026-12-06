/**
 * @file src/audio/synth.test.ts
 * @author Asifur Rahman
 * @description Unit tests for `synth`: how a voice is built from the controls (detune,
 * sub, filter envelope, key tracking, LFO sync), live changes to a sounding note, release, and
 * silencing the loop's notes.
 *
 * The AudioContext is a fake that remembers every node, so the tests can look inside a voice.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

/* A tiny fake AudioContext that remembers every node, so the tests can look inside a voice. */
function param() {
  return {
    value: 0,
    setValueAtTime: vi.fn(),
    setTargetAtTime: vi.fn(),
    linearRampToValueAtTime: vi.fn(),
    cancelScheduledValues: vi.fn(),
  };
}
type FakeParam = ReturnType<typeof param>;
type FakeNode = ReturnType<typeof node>;
function node() {
  return {
    gain: param(),
    frequency: param(),
    detune: param(),
    offset: param(),
    Q: param(),
    type: '',
    onended: null as null | (() => void),
    connect: vi.fn((n: unknown) => n),
    disconnect: vi.fn(),
    start: vi.fn(),
    stop: vi.fn(),
  };
}
const made = {
  osc: [] as FakeNode[],
  gain: [] as FakeNode[],
  filter: [] as FakeNode[],
  constant: [] as FakeNode[],
};
const make = (list: FakeNode[]) => () => {
  const n = node();
  list.push(n);
  return n;
};
const fakeAc = {
  currentTime: 0,
  state: 'running',
  createGain: make(made.gain),
  createBiquadFilter: make(made.filter),
  createOscillator: make(made.osc),
  createConstantSource: make(made.constant),
};

// vi.mock is hoisted, but its factory only runs on first import. The modules under test are
// loaded with `await import()` after the fakes above exist, so the factory can return them.
vi.mock('./context', () => ({
  getAudioContext: () => fakeAc,
  masterBus: () => node(),
}));

const synth = await import('./synth');
const { useSynth } = await import('@/store/synth');
const { useTransport } = await import('@/store/transport');
const { DETUNE_MIX, DEFAULT_SYNTH, cutoffHz, lfoHz } = await import('@/theory/synth');

/** The value a param was set to when the voice started. */
const startValue = (p: FakeParam): unknown => p.setValueAtTime.mock.calls[0]?.[0];
/** The last value a param was smoothed towards. */
const liveValue = (p: FakeParam): unknown => p.setTargetAtTime.mock.calls.at(-1)?.[0];

/**
 * The nodes of the only voice, in the order the synth creates them:
 * oscillators are note, copy, sub, LFO; gains are note, copy, sub, envelope amount, …
 */
function voice() {
  const [osc, osc2, sub, lfo] = made.osc;
  const [oscGain, osc2Gain, subGain, envAmount] = made.gain;
  const filter = made.filter[0];
  const env = made.constant[0];
  if (!osc || !osc2 || !sub || !lfo || !oscGain || !osc2Gain || !subGain || !envAmount)
    throw new Error('no voice');
  if (!filter || !env) throw new Error('no voice');
  return { osc, osc2, sub, lfo, oscGain, osc2Gain, subGain, envAmount, filter, env };
}

/** End the voice the way the browser would, so the next test starts clean. */
function endAll() {
  synth.synthAllNotesOff();
  for (const o of made.osc) o.onended?.();
}

beforeEach(() => {
  fakeAc.currentTime = 0;
  for (const list of Object.values(made)) list.length = 0;
  useSynth.getState().reset();
  useTransport.getState().setBpm(120);
});
afterEach(endAll);

describe('synth voice', () => {
  it('with every new control off, only the one oscillator reaches the filter untouched', () => {
    synth.synthNoteOn('k', 60);
    const v = voice();
    expect(startValue(v.oscGain.gain)).toBe(1);
    expect(startValue(v.osc.detune)).toBe(0);
    expect(startValue(v.osc2Gain.gain)).toBe(0);
    expect(startValue(v.subGain.gain)).toBe(0);
    expect(startValue(v.envAmount.gain)).toBe(0);
    expect(startValue(v.filter.detune)).toBe(0);
    expect(startValue(v.filter.frequency)).toBeCloseTo(cutoffHz(DEFAULT_SYNTH.cut));
    expect(startValue(v.lfo.frequency)).toBeCloseTo(lfoHz(DEFAULT_SYNTH.rate));
    expect(v.lfo.type).toBe('sine');
  });

  it('starts the copy at the same pitch and the sub one octave below', () => {
    synth.synthNoteOn('k', 69);
    const v = voice();
    expect(v.osc.frequency.value).toBeCloseTo(440);
    expect(v.osc2.frequency.value).toBeCloseTo(440);
    expect(v.sub.frequency.value).toBeCloseTo(220);
    expect(v.sub.type).toBe('sine');
    for (const n of [v.osc, v.osc2, v.sub, v.lfo, v.env]) expect(n.start).toHaveBeenCalledTimes(1);
  });

  it('reads detune, sub, envelope amount, key tracking and shape when a note starts', () => {
    useSynth.getState().apply({
      detune: 20,
      sub: 50,
      fenv: 50,
      ktrack: 100,
      shape: 'square',
      wave: 'square',
    });
    // An octave above C2, the key-tracking pivot.
    synth.synthNoteOn('k', 60);
    const v = voice();
    expect(startValue(v.osc.detune)).toBe(-10);
    expect(startValue(v.osc2.detune)).toBe(10);
    expect(startValue(v.oscGain.gain)).toBe(DETUNE_MIX);
    expect(startValue(v.osc2Gain.gain)).toBe(DETUNE_MIX);
    expect(startValue(v.subGain.gain)).toBeCloseTo(0.5);
    expect(startValue(v.envAmount.gain)).toBe(2400);
    expect(startValue(v.filter.detune)).toBe(1200);
    expect(v.osc2.type).toBe('square');
    expect(v.lfo.type).toBe('square');
  });

  it('key tracking follows the octave switch', () => {
    useSynth.getState().apply({ ktrack: 50, oct: 1 });
    synth.synthNoteOn('k', 48);
    expect(startValue(voice().filter.detune)).toBe(600);
  });

  it('runs the filter envelope from 0 up to 1 and down to the sustain level', () => {
    useSynth.getState().apply({ s: 40 });
    synth.synthNoteOn('k', 60);
    const e = voice().env.offset;
    expect(e.setValueAtTime.mock.calls[0]?.[0]).toBe(0);
    expect(e.linearRampToValueAtTime.mock.calls.map((c) => c[0])).toEqual([1, 0.4]);
  });

  it('applies changes to a sounding note', () => {
    synth.synthNoteOn('k', 60);
    const v = voice();
    useSynth.getState().setKnob('detune', 30);
    expect(liveValue(v.osc2.detune)).toBe(15);
    expect(liveValue(v.osc2Gain.gain)).toBe(DETUNE_MIX);
    useSynth.getState().setKnob('sub', 100);
    expect(liveValue(v.subGain.gain)).toBe(1);
    useSynth.getState().setKnob('fenv', 100);
    expect(liveValue(v.envAmount.gain)).toBe(4800);
    useSynth.getState().setKnob('ktrack', 50);
    expect(liveValue(v.filter.detune)).toBe(600);
    useSynth.getState().apply({ shape: 'sawtooth' });
    expect(v.lfo.type).toBe('sawtooth');
  });

  it('a synced LFO takes its rate from the tempo, and follows it while a note sounds', () => {
    // 1/8 at 120 BPM is 4 Hz.
    useSynth.getState().apply({ sync: true, div: 3 });
    synth.synthNoteOn('k', 60);
    const v = voice();
    expect(startValue(v.lfo.frequency)).toBeCloseTo(4);
    useTransport.getState().setBpm(150);
    expect(liveValue(v.lfo.frequency)).toBeCloseTo(5);
    useSynth.getState().setKnob('div', 2);
    expect(liveValue(v.lfo.frequency)).toBeCloseTo(2.5);
    // Free again: back to the knob.
    useSynth.getState().apply({ sync: false });
    expect(liveValue(v.lfo.frequency)).toBeCloseTo(lfoHz(DEFAULT_SYNTH.rate));
  });

  it('a free LFO ignores the tempo', () => {
    synth.synthNoteOn('k', 60);
    const v = voice();
    useTransport.getState().setBpm(90);
    expect(liveValue(v.lfo.frequency)).toBeCloseTo(lfoHz(DEFAULT_SYNTH.rate));
  });

  it('releasing stops every source and lets the filter envelope fall to 0', () => {
    synth.synthNoteOn('k', 60);
    const v = voice();
    synth.synthNoteOff('k');
    for (const n of [v.osc, v.osc2, v.sub, v.lfo, v.env]) expect(n.stop).toHaveBeenCalledTimes(1);
    expect(v.env.offset.cancelScheduledValues).toHaveBeenCalled();
    expect(v.env.offset.linearRampToValueAtTime.mock.calls.at(-1)?.[0]).toBe(0);
  });

  it('silencing a loop note stops every source, and the end disconnects them', () => {
    synth.scheduleSynthNote(60, 1, 0.5);
    const v = voice();
    synth.silenceScheduledNotes();
    for (const n of [v.osc, v.osc2, v.sub, v.lfo, v.env]) {
      // Once for its planned release, once for the choke.
      expect(n.stop).toHaveBeenCalledTimes(2);
    }
    v.osc.onended?.();
    for (const n of [v.osc, v.osc2, v.sub, v.lfo, v.env]) expect(n.disconnect).toHaveBeenCalled();
  });
});
