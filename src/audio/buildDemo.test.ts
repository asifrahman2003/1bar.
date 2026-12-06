/**
 * @file src/audio/buildDemo.test.ts
 * @author Asifur Rahman
 * @description Unit tests for `buildDemo`: the build-and-drop timing, the kick, snare roll
 * and drop hits, the riser envelope, the tonic chord and bass range, and playback (claiming,
 * releasing and notifying subscribers).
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
    linearRampToValueAtTime: vi.fn(),
    exponentialRampToValueAtTime: vi.fn(),
    cancelScheduledValues: vi.fn(),
  };
}
function node() {
  return {
    gain: param(),
    frequency: param(),
    Q: param(),
    type: '',
    buffer: null as unknown,
    loop: false,
    connect: vi.fn((n: unknown) => n),
    disconnect: vi.fn(),
    start: vi.fn(),
    stop: vi.fn(),
  };
}
const fakeAc = {
  currentTime: 0,
  sampleRate: 100,
  state: 'running',
  createGain: node,
  createBiquadFilter: node,
  createOscillator: node,
  createBufferSource: node,
  createConvolver: node,
  createBuffer: (_c: number, len: number) => ({ getChannelData: () => new Float32Array(len) }),
};

// vi.mock is hoisted, but its factory only runs on first import. The modules under test are
// loaded with `await import()` after the fakes above exist, so the factory can return them.
vi.mock('./context', () => ({
  getAudioContext: () => fakeAc,
  masterBus: () => node(),
}));

const demo = await import('./buildDemo');
const { claimPlayback, playbackOwner, stopAllPlayback } = await import('./exclusive');
const {
  BUILD_BARS,
  DEMO_STEPS,
  bassMidiFor,
  buildHits,
  buildTiming,
  hitsByStep,
  offsetInStep,
  snareRoll,
  sweeps,
  tonicChord,
} = demo;

const inBar = (at: number, bar: number) => at >= bar && at < bar + 1;

describe('build demo timing', () => {
  it('is four bars of build and one bar of drop at 124 BPM', () => {
    const t = buildTiming(124);
    expect(t.bar).toBeCloseTo(1.9355, 4);
    expect(t.beat).toBeCloseTo(t.bar / 4);
    expect(t.dropAt).toBeCloseTo(4 * t.bar);
    expect(t.total).toBeCloseTo(9.677, 3);
  });

  it('keeps the kick on every beat, pulls it for bar 4 and brings it back on the drop', () => {
    const kicks = buildHits().filter((h) => h.voice === 'kick');
    expect(kicks.filter((h) => h.at < 3).map((h) => h.at * 4)).toEqual([
      0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11,
    ]);
    expect(kicks.filter((h) => inBar(h.at, 3))).toHaveLength(0);
    expect(kicks.filter((h) => inBar(h.at, BUILD_BARS)).map((h) => h.at)).toEqual([
      4, 4.25, 4.5, 4.75,
    ]);
  });

  it('doubles the snare roll each bar and leaves a gap before the drop', () => {
    const roll = snareRoll();
    const perBar = [0, 1, 2, 3].map((b) => roll.filter((h) => inBar(h.at, b)).length);
    expect(perBar).toEqual([4, 8, 16, 22]);
    const last = Math.max(...roll.map((h) => h.at));
    expect(last).toBeLessThan(BUILD_BARS - 1 / 32);
    // It climbs in pitch through bar 4.
    const bar4 = roll.filter((h) => inBar(h.at, 3)).map((h) => h.freq!);
    expect([...bar4].sort((a, b) => a - b)).toEqual(bar4);
  });

  it('lands the crash, kick, bass and stab together on the drop', () => {
    const onDrop = buildHits().filter((h) => h.at === BUILD_BARS);
    expect(onDrop.map((h) => h.voice).sort()).toEqual(['crash', 'kick']);
    const offbeats = buildHits().filter((h) => h.voice === 'bass' || h.voice === 'stab');
    expect(offbeats.every((h) => (h.at * 8) % 2 === 1)).toBe(true);
  });

  it('puts every hit in exactly one 16th step, inside the demo', () => {
    const hits = buildHits();
    const byStep = hitsByStep(hits);
    expect(byStep).toHaveLength(DEMO_STEPS);
    expect(byStep.flat()).toHaveLength(hits.length);
    for (const h of hits) {
      const o = offsetInStep(h);
      expect(o).toBeGreaterThanOrEqual(0);
      expect(o).toBeLessThan(1);
    }
    // 32nd notes sit halfway through a step.
    expect(byStep[57]!.map(offsetInStep)).toContain(0.5);
  });

  it('peaks the riser, then cuts it before the drop', () => {
    const t = buildTiming();
    const s = sweeps(t);
    expect(s.riser.peakAt).toBeLessThan(s.riser.cutAt);
    expect(s.riser.cutAt).toBeLessThan(t.dropAt);
    expect(s.riser.toHz).toBeGreaterThan(s.riser.fromHz);
    expect(s.send.peakAt).toBeLessThan(t.dropAt);
    expect(s.filter.openAt).toBeCloseTo(t.dropAt);
  });
});

describe('build demo notes', () => {
  it('uses the tonic chord of the key, with the root doubled', () => {
    expect(tonicChord(9, 4)).toEqual([57, 60, 64, 69]); // A minor
    expect(tonicChord(0, 1)).toEqual([48, 52, 55, 60]); // C major
  });

  it('keeps the bass between MIDI 28 and 39', () => {
    expect(bassMidiFor(9)).toBe(33); // A
    for (let r = 0; r < 12; r++) {
      expect(bassMidiFor(r)).toBeGreaterThanOrEqual(28);
      expect(bassMidiFor(r)).toBeLessThanOrEqual(39);
      expect(bassMidiFor(r) % 12).toBe(r);
    }
  });
});

describe('build demo playback', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    stopAllPlayback();
    vi.useRealTimers();
  });

  it('claims playback on start and releases it on stop', () => {
    demo.startBuildDemo();
    expect(playbackOwner()).toBe('build');
    expect(demo.getBuildDemoState().playing).toBe(true);
    demo.stopBuildDemo();
    expect(playbackOwner()).toBeNull();
    expect(demo.getBuildDemoState().playing).toBe(false);
  });

  it('stops when another player claims playback', () => {
    demo.startBuildDemo();
    claimPlayback('engine', () => {});
    expect(demo.getBuildDemoState().playing).toBe(false);
    expect(playbackOwner()).toBe('engine');
  });

  it('notifies subscribers and bumps the run counter', () => {
    const seen: boolean[] = [];
    const off = demo.subscribeBuildDemo(() => seen.push(demo.getBuildDemoState().playing));
    const before = demo.getBuildDemoState().run;
    demo.toggleBuildDemo();
    demo.toggleBuildDemo();
    off();
    expect(seen).toEqual([true, false]);
    expect(demo.getBuildDemoState().run).toBe(before + 1);
  });
});
