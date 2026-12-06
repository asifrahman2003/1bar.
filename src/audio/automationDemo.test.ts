/**
 * @file src/audio/automationDemo.test.ts
 * @author Asifur Rahman
 * @description Unit tests for `automationDemo`: the pure maths (length, cutoff and gain
 * mapping, curve, kick times, progress) and the player (what it writes onto the filter or volume,
 * claiming and releasing playback, stopping itself, toggling and the playhead).
 *
 * The AudioContext is a small fake (no real audio), and timers are faked so the tests can step
 * through a run.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

/* A tiny fake AudioContext: enough nodes and params for the player to build its sound. */
function param() {
  return {
    value: 1,
    setValueAtTime: vi.fn(),
    setTargetAtTime: vi.fn(),
    linearRampToValueAtTime: vi.fn(),
    exponentialRampToValueAtTime: vi.fn(),
    setValueCurveAtTime: vi.fn(),
    cancelScheduledValues: vi.fn(),
  };
}
type FakeNode = ReturnType<typeof node>;
const oscillators: FakeNode[] = [];
const filters: FakeNode[] = [];
const gains: FakeNode[] = [];
function node() {
  return {
    gain: param(),
    frequency: param(),
    detune: param(),
    Q: param(),
    type: '',
    onended: null as null | (() => void),
    connect: vi.fn((n: unknown) => n),
    disconnect: vi.fn(),
    start: vi.fn(),
    stop: vi.fn(),
  };
}
const made = (list: FakeNode[]) => () => {
  const n = node();
  list.push(n);
  return n;
};
const fakeAc = {
  currentTime: 0,
  state: 'running',
  createGain: made(gains),
  createBiquadFilter: made(filters),
  createOscillator: made(oscillators),
};
const master = node();

// vi.mock is hoisted, but its factory only runs on first import. The modules under test are
// loaded with `await import()` after the fakes above exist, so the factory can return them.
vi.mock('./context', () => ({
  getAudioContext: () => fakeAc,
  masterBus: () => master,
}));

const demo = await import('./automationDemo');
const { claimPlayback, playbackOwner, stopAllPlayback } = await import('./exclusive');
const { useTransport } = await import('@/store/transport');
const { fall, gate, lateRush, ramp, spike } = await import('@/theory/automation');
const { CURVE_POINTS, CUTOFF_MAX, CUTOFF_MIN, CUTOFF_OPEN, DEMO_CHORD, LEAD, TAIL } = demo;

/** The saws of the chord. The kicks are sines. */
const saws = () => oscillators.filter((o) => o.type === 'sawtooth');
const kicks = () => oscillators.filter((o) => o.type === 'sine');
/** The curve written onto a param: [values, start, seconds]. */
const curveOn = (p: ReturnType<typeof param>) =>
  p.setValueCurveAtTime.mock.calls[0] as [Float32Array, number, number] | undefined;

beforeEach(() => {
  vi.useFakeTimers();
  fakeAc.currentTime = 0;
  oscillators.length = 0;
  filters.length = 0;
  gains.length = 0;
  useTransport.setState({ bpm: 120 });
});

afterEach(() => {
  stopAllPlayback();
  demo.stopAutomationDemo();
  vi.runOnlyPendingTimers();
  vi.useRealTimers();
});

describe('automation demo maths', () => {
  it('lasts two bars at the tempo', () => {
    expect(demo.demoSeconds(120)).toBe(4);
    expect(demo.demoSeconds(60)).toBe(8);
    expect(demo.demoSeconds(124)).toBeCloseTo(3.871, 3);
  });

  it('maps the level to a cutoff, evenly in pitch', () => {
    expect(demo.cutoffHz(0)).toBeCloseTo(CUTOFF_MIN);
    expect(demo.cutoffHz(1)).toBeCloseTo(CUTOFF_MAX);
    expect(demo.cutoffHz(0.5)).toBeCloseTo(Math.sqrt(CUTOFF_MIN * CUTOFF_MAX));
    expect(demo.cutoffHz(-1)).toBeCloseTo(CUTOFF_MIN);
    expect(demo.cutoffHz(2)).toBeCloseTo(CUTOFF_MAX);
  });

  it('maps the level to a gain between silence and full', () => {
    expect(demo.volumeGain(0)).toBe(0);
    expect(demo.volumeGain(1)).toBe(1);
    expect(demo.volumeGain(0.5)).toBe(0.25);
    expect(demo.volumeGain(3)).toBe(1);
  });

  it('builds a curve for the control it drives', () => {
    const cut = demo.automationCurve(ramp, 'filter');
    expect(cut).toHaveLength(CURVE_POINTS + 1);
    expect(cut[0]).toBeCloseTo(CUTOFF_MIN);
    expect(cut.at(-1)).toBeCloseTo(CUTOFF_MAX, 0);
    for (let i = 1; i < cut.length; i++) expect(cut[i]!).toBeGreaterThan(cut[i - 1]!);

    const vol = demo.automationCurve(fall, 'volume');
    expect(vol[0]).toBe(1);
    expect(vol.at(-1)).toBe(0);
    expect([...demo.automationCurve(gate, 'volume')].every((v) => v === 0 || v === 1)).toBe(true);
  });

  it('puts a kick on every beat and one on the downbeat after', () => {
    expect(demo.beatOffsets(120)).toEqual([0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4]);
    expect(demo.beatOffsets(60).at(-1)).toBe(demo.demoSeconds(60));
  });

  it('reads how far through the shape the sound is', () => {
    expect(demo.shapeProgress(0.5, 1, 4)).toBeNull();
    expect(demo.shapeProgress(1, 1, 4)).toBe(0);
    expect(demo.shapeProgress(3, 1, 4)).toBe(0.5);
    expect(demo.shapeProgress(5, 1, 4)).toBe(1);
    expect(demo.shapeProgress(5.1, 1, 4)).toBeNull();
    expect(demo.shapeProgress(1, 1, 0)).toBeNull();
  });
});

describe('automation demo player', () => {
  it('writes the shape onto the filter cutoff', () => {
    demo.startAutomationDemo('Ramp', ramp, 'filter');
    const filter = filters[0]!;
    const [values, start, seconds] = curveOn(filter.frequency)!;
    expect(values).toHaveLength(CURVE_POINTS + 1);
    expect(values[0]).toBeCloseTo(CUTOFF_MIN);
    expect(values.at(-1)).toBeCloseTo(CUTOFF_MAX, 0);
    expect(start).toBeCloseTo(LEAD);
    expect(seconds).toBe(4);
    // The filter starts where the shape starts, and no gain gets a curve.
    expect(filter.frequency.value).toBeCloseTo(CUTOFF_MIN);
    expect(gains.some((g) => g.gain.setValueCurveAtTime.mock.calls.length > 0)).toBe(false);
  });

  it('writes the shape onto the volume and leaves the filter open', () => {
    demo.startAutomationDemo('Fall', fall, 'volume');
    const filter = filters[0]!;
    expect(filter.frequency.setValueCurveAtTime).not.toHaveBeenCalled();
    expect(filter.frequency.value).toBe(CUTOFF_OPEN);
    const driven = gains.filter((g) => g.gain.setValueCurveAtTime.mock.calls.length > 0);
    expect(driven).toHaveLength(1);
    const [values, start, seconds] = curveOn(driven[0]!.gain)!;
    expect(values[0]).toBe(1);
    expect(values.at(-1)).toBe(0);
    expect(start).toBeCloseTo(LEAD);
    expect(seconds).toBe(4);
    expect(driven[0]!.gain.value).toBe(1);
  });

  it('reads the tempo from the transport when it starts', () => {
    useTransport.setState({ bpm: 60 });
    demo.startAutomationDemo('Ramp', ramp, 'filter');
    expect(curveOn(filters[0]!.frequency)![2]).toBe(8);
    demo.stopAutomationDemo();
    filters.length = 0;
    useTransport.setState({ bpm: 240 });
    demo.startAutomationDemo('Ramp', ramp, 'filter');
    expect(curveOn(filters[0]!.frequency)![2]).toBe(2);
  });

  it('holds a detuned saw chord for the two bars, with a kick on every beat', () => {
    demo.startAutomationDemo('Spike', spike, 'filter');
    expect(saws()).toHaveLength(DEMO_CHORD.length * 2);
    for (const o of saws()) {
      expect(o.start.mock.calls[0]![0]).toBeCloseTo(LEAD);
      expect(o.stop.mock.calls[0]![0]).toBeGreaterThan(LEAD + 4);
    }
    // MIDI 45 is A1 in Live's octave numbers: 110 Hz.
    expect(saws()[0]!.frequency.value).toBeCloseTo(110);
    const times = kicks().map((k) => k.start.mock.calls[0]![0] as number);
    expect(times).toHaveLength(9);
    times.forEach((t, i) => expect(t).toBeCloseTo(LEAD + i * 0.5));
  });

  it('claims playback, tells the UI which shape is playing and stops whoever played before', () => {
    const other = vi.fn();
    claimPlayback('other', other);
    const heard = vi.fn();
    const off = demo.subscribeAutomationDemo(heard);

    demo.startAutomationDemo('Late rush', lateRush, 'filter');
    expect(other).toHaveBeenCalledTimes(1);
    expect(playbackOwner()).toBe('automation');
    expect(demo.automationDemoId()).toBe('Late rush');
    expect(heard).toHaveBeenCalledTimes(1);

    demo.stopAutomationDemo();
    expect(playbackOwner()).toBeNull();
    expect(demo.automationDemoId()).toBeNull();
    expect(heard).toHaveBeenCalledTimes(2);
    off();
  });

  it('stops itself after the two bars and the last kick', () => {
    demo.startAutomationDemo('Ramp', ramp, 'filter');
    vi.advanceTimersByTime((LEAD + 4) * 1000);
    expect(demo.automationDemoId()).toBe('Ramp');
    vi.advanceTimersByTime(TAIL * 1000 + 1);
    expect(demo.automationDemoId()).toBeNull();
    expect(playbackOwner()).toBeNull();
  });

  it('fades out and stops every oscillator when stopped part way', () => {
    demo.startAutomationDemo('Ramp', ramp, 'filter');
    const out = gains[0]!;
    fakeAc.currentTime = 1;
    demo.stopAutomationDemo();
    expect(out.gain.setTargetAtTime).toHaveBeenCalledWith(0, 1, expect.any(Number));
    for (const o of oscillators) expect(o.stop).toHaveBeenLastCalledWith(1.1);
    vi.advanceTimersByTime(300);
    expect(out.disconnect).toHaveBeenCalled();
  });

  it('is stopped when another player claims playback', () => {
    demo.startAutomationDemo('Ramp', ramp, 'filter');
    claimPlayback('other', () => {});
    expect(demo.automationDemoId()).toBeNull();
    // The old end timer must not stop the new owner.
    vi.advanceTimersByTime(10_000);
    expect(playbackOwner()).toBe('other');
  });

  it('toggles: the same shape stops, another shape takes over', () => {
    demo.toggleAutomationDemo('Ramp', ramp, 'filter');
    expect(demo.automationDemoId()).toBe('Ramp');
    demo.toggleAutomationDemo('Fall', fall, 'filter');
    expect(demo.automationDemoId()).toBe('Fall');
    expect(playbackOwner()).toBe('automation');
    demo.toggleAutomationDemo('Fall', fall, 'filter');
    expect(demo.automationDemoId()).toBeNull();
  });

  it('reports the playhead from the audio clock', () => {
    expect(demo.automationDemoPlayhead()).toBeNull();
    demo.startAutomationDemo('Ramp', ramp, 'filter');
    expect(demo.automationDemoPlayhead()).toBeNull();
    fakeAc.currentTime = LEAD + 2;
    expect(demo.automationDemoPlayhead()).toBeCloseTo(0.5);
    fakeAc.currentTime = LEAD + 4.2;
    expect(demo.automationDemoPlayhead()).toBeNull();
  });
});
