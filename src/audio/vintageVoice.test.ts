/**
 * @file src/audio/vintageVoice.test.ts
 * @author Asifur Rahman
 * @description Unit tests for `vintageVoice`: one note is a saw and a square an octave down at
 * the right pitch, through a resonant low-pass into the master bus, and it stops and cleans up
 * by itself. Without an AudioContext it does nothing.
 *
 * The AudioContext is a fake that remembers every node.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';

function param() {
  return {
    value: 0,
    setValueAtTime: vi.fn(),
    exponentialRampToValueAtTime: vi.fn(),
  };
}
function node() {
  return {
    gain: param(),
    frequency: param(),
    detune: param(),
    Q: param(),
    type: '',
    onended: null as null | (() => void),
    connect: vi.fn(),
    disconnect: vi.fn(),
    start: vi.fn(),
    stop: vi.fn(),
  };
}
type FakeNode = ReturnType<typeof node>;
const made = { osc: [] as FakeNode[], gain: [] as FakeNode[], filter: [] as FakeNode[] };
const make = (list: FakeNode[]) => () => {
  const n = node();
  list.push(n);
  return n;
};
const fakeAc = {
  currentTime: 1,
  createGain: make(made.gain),
  createBiquadFilter: make(made.filter),
  createOscillator: make(made.osc),
};
const bus = node();
let ac: typeof fakeAc | null = fakeAc;

vi.mock('./context', () => ({
  getAudioContext: () => ac,
  masterBus: () => bus,
}));

const { playVintageNote } = await import('./vintageVoice');

beforeEach(() => {
  made.osc.length = 0;
  made.gain.length = 0;
  made.filter.length = 0;
  ac = fakeAc;
});

describe('playVintageNote', () => {
  it('plays a saw at the note and a square an octave down', () => {
    // MIDI 69 is A3 in Live's numbering: 440 Hz.
    playVintageNote(69);
    const [saw, sub] = made.osc;
    expect(saw?.type).toBe('sawtooth');
    expect(saw?.frequency.value).toBeCloseTo(440);
    expect(sub?.type).toBe('square');
    expect(sub?.frequency.value).toBeCloseTo(220);
  });

  it('goes through a resonant low-pass into the master bus', () => {
    playVintageNote(60);
    const filter = made.filter[0]!;
    const amp = made.gain[0]!;
    expect(filter.type).toBe('lowpass');
    expect(filter.Q.value).toBeGreaterThan(1);
    expect(filter.connect).toHaveBeenCalledWith(amp);
    expect(amp.connect).toHaveBeenCalledWith(bus);
    for (const osc of made.osc) expect(osc.connect).toHaveBeenCalledWith(filter);
  });

  it('stops by itself and disconnects when it ends', () => {
    playVintageNote(60);
    const [saw, sub] = made.osc;
    const end = saw!.stop.mock.calls[0]![0] as number;
    expect(end).toBeGreaterThan(fakeAc.currentTime);
    expect(sub!.stop).toHaveBeenCalledWith(end);
    saw!.onended?.();
    expect(made.filter[0]!.disconnect).toHaveBeenCalled();
    expect(made.gain[0]!.disconnect).toHaveBeenCalled();
  });

  it('does nothing without an AudioContext', () => {
    ac = null;
    playVintageNote(60);
    expect(made.osc).toHaveLength(0);
  });
});
