/**
 * @file src/audio/filterDemo.test.ts
 * @author Asifur Rahman
 * @description Unit tests for `filterDemo`: the pulse timing, the resonance level
 * compensation, the chord and sub notes, and the player (start, live control changes, stopping
 * itself and for another player).
 *
 * The AudioContext is a small fake (no real audio), and timers are faked so the tests can step
 * through a run.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

/* A tiny fake AudioContext: enough nodes and params for the demo to build its graph. */
function param() {
  return {
    value: 1,
    setValueAtTime: vi.fn(),
    setTargetAtTime: vi.fn(),
    linearRampToValueAtTime: vi.fn(),
    cancelScheduledValues: vi.fn(),
  };
}
interface FakeNode {
  gain: ReturnType<typeof param>;
  frequency: ReturnType<typeof param>;
  Q: ReturnType<typeof param>;
  type: string;
  buffer: unknown;
  loop: boolean;
  connect: ReturnType<typeof vi.fn>;
  disconnect: ReturnType<typeof vi.fn>;
  start: ReturnType<typeof vi.fn>;
  stop: ReturnType<typeof vi.fn>;
}
const made: FakeNode[] = [];
function node(): FakeNode {
  const n: FakeNode = {
    gain: param(),
    frequency: param(),
    Q: param(),
    type: '',
    buffer: null as unknown,
    loop: false,
    connect: vi.fn((to: unknown) => to),
    disconnect: vi.fn(),
    start: vi.fn(),
    stop: vi.fn(),
  };
  made.push(n);
  return n;
}
const fakeAc = {
  currentTime: 0,
  sampleRate: 100,
  createGain: node,
  createBiquadFilter: node,
  createOscillator: node,
  createBufferSource: node,
  createBuffer: (_c: number, len: number) => ({ getChannelData: () => new Float32Array(len) }),
};

// vi.mock is hoisted, but its factory only runs on first import. The modules under test are
// loaded with `await import()` after the fakes above exist, so the factory can return them.
vi.mock('./context', () => ({ getAudioContext: () => fakeAc, masterBus: () => node() }));

const demo = await import('./filterDemo');
const { claimPlayback, playbackOwner, stopAllPlayback } = await import('./exclusive');

const settings = { type: 'lowpass', hz: 800, qDb: 0 } as const;

describe('filter demo timing and level', () => {
  it('pulses once a beat for the length of the sound', () => {
    const pulses = demo.filterDemoPulses();
    expect(pulses).toHaveLength(demo.FILTER_DEMO_SECONDS / demo.FILTER_DEMO_BEAT);
    expect(pulses[1]! - pulses[0]!).toBe(demo.FILTER_DEMO_BEAT);
  });

  it('turns a resonant peak down, so more resonance is sharper, not just louder', () => {
    expect(demo.filterDemoGain(0)).toBeCloseTo(0.9);
    expect(demo.filterDemoGain(18)).toBeLessThan(demo.filterDemoGain(6));
    expect(demo.filterDemoGain(-6)).toBeCloseTo(0.9);
  });

  it('plays a chord with a sub under it, in Live octaves', () => {
    // A0 sub (MIDI 33) under A1, A2, C3, E3, A3.
    expect(demo.FILTER_DEMO_SUB).toBe(33);
    expect(Math.min(...demo.FILTER_DEMO_CHORD)).toBeGreaterThan(demo.FILTER_DEMO_SUB);
  });
});

describe('filter demo player', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    made.length = 0;
  });
  afterEach(() => {
    demo.stopFilterDemo();
    stopAllPlayback();
    vi.useRealTimers();
  });

  it('starts with the filter set, claims playback and stops itself', () => {
    const changes = vi.fn();
    const off = demo.subscribeFilterDemo(changes);
    demo.toggleFilterDemo(settings);
    expect(demo.filterDemoPlaying()).toBe(true);
    expect(playbackOwner()).toBe('filter-demo');
    const filter = made.find((n) => n.type === 'lowpass')!;
    expect(filter.frequency.setValueAtTime).toHaveBeenCalledWith(800, 0);
    vi.advanceTimersByTime((demo.FILTER_DEMO_SECONDS + 1) * 1000);
    expect(demo.filterDemoPlaying()).toBe(false);
    expect(playbackOwner()).toBeNull();
    expect(changes).toHaveBeenCalledTimes(2);
    off();
  });

  it('follows the controls while it plays', () => {
    demo.startFilterDemo(settings);
    const filter = made.find((n) => n.type === 'lowpass')!;
    demo.setFilterDemo({ type: 'highpass', hz: 300, qDb: 12 });
    expect(filter.type).toBe('highpass');
    expect(filter.frequency.setTargetAtTime).toHaveBeenCalledWith(300, 0, 0.02);
    expect(filter.Q.setTargetAtTime).toHaveBeenCalledWith(12, 0, 0.02);
  });

  it('does nothing to the controls when it is not playing, and stops for another player', () => {
    demo.setFilterDemo(settings);
    expect(made).toHaveLength(0);
    demo.startFilterDemo(settings);
    claimPlayback('drums', () => {});
    expect(demo.filterDemoPlaying()).toBe(false);
  });
});
