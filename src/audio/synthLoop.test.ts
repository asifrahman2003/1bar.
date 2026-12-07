/**
 * @file src/audio/synthLoop.test.ts
 * @author Asifur Rahman
 * @description Unit tests for `synthLoop`: the patterns, note timing helpers, the drums
 * and bass that play along, and the player (scheduling, live tempo and pattern edits, swing,
 * stopping and toggling).
 *
 * The AudioContext is a small fake (no real audio), and timers are faked so the tests can step
 * through a run.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

/* A tiny fake AudioContext: enough nodes and params for the synth to build a voice. */
function param() {
  return {
    value: 1,
    setValueAtTime: vi.fn(),
    setTargetAtTime: vi.fn(),
    linearRampToValueAtTime: vi.fn(),
    exponentialRampToValueAtTime: vi.fn(),
    cancelScheduledValues: vi.fn(),
  };
}
type FakeNode = ReturnType<typeof node>;
const oscillators: FakeNode[] = [];
/** Noise bursts: the snare, the clap, the hats and the shaker. */
const noises: FakeNode[] = [];
/** Every gain node, in the order made. The loop's drums-and-bass bus is among them. */
const gains: FakeNode[] = [];
function node() {
  return {
    gain: param(),
    frequency: param(),
    detune: param(),
    offset: param(),
    Q: param(),
    type: '',
    buffer: null as unknown,
    onended: null as null | (() => void),
    connect: vi.fn((n: unknown) => n),
    disconnect: vi.fn(),
    start: vi.fn(),
    stop: vi.fn(),
  };
}
const fakeAc = {
  currentTime: 0,
  state: 'running',
  sampleRate: 8,
  createGain: () => {
    const g = node();
    gains.push(g);
    return g;
  },
  createBuffer: () => ({ getChannelData: () => new Float32Array(8) }),
  createBufferSource: () => {
    const n = node();
    noises.push(n);
    return n;
  },
  createBiquadFilter: node,
  createConstantSource: node,
  createOscillator: () => {
    const o = node();
    oscillators.push(o);
    return o;
  },
};

// vi.mock is hoisted, but its factory only runs on first import. The modules under test are
// loaded with `await import()` after the fakes above exist, so the factory can return them.
vi.mock('./context', () => ({
  getAudioContext: () => fakeAc,
  masterBus: () => node(),
}));

const loop = await import('./synthLoop');
const { claimPlayback, playbackOwner, stopAllPlayback } = await import('./exclusive');
const { sixteenth } = await import('./scheduler');
const { useSynthLoop } = await import('@/store/synthLoop');
const { useTransport } = await import('@/store/transport');
const { useDrums } = await import('@/store/drums');
const { PLAY_KEY_COUNT, playKeys, SYNTH_LOOPS } = await import('@/content/synths');
const { DRUM_PATTERNS, patternToHits } = await import('@/content/drumPatterns');
const { GATE, holdSeconds, keysDownAt, notesStartingAt, stepAt } = loop;
const { BACKING_BASS, BACKING_LEVEL, backingBassAt, drumRowsAt } = loop;

const arp = SYNTH_LOOPS[0]!;
const bass = SYNTH_LOOPS.find((l) => l.name === 'Offbeat bass')!;
const long = SYNTH_LOOPS.find((l) => l.name === 'Long note')!;

/** The scheduler starts its first step this long after the click. */
const LEAD = 0.08;
/** When a step of the first bar plays, at 120 BPM. */
const at = (step: number) => LEAD + step * 0.125;

/** Each voice makes four oscillators (the note, its detuned copy, the sub and the LFO). */
const PER_VOICE = 4;
/** The note itself is the first of each four. */
const noteStarts = () =>
  oscillators.filter((_, i) => i % PER_VOICE === 0).map((o) => o.start.mock.calls);

describe('synth loop patterns', () => {
  it('every pattern stays inside one bar and on the eight keys', () => {
    expect(SYNTH_LOOPS.length).toBeGreaterThanOrEqual(4);
    for (const l of SYNTH_LOOPS) {
      expect(l.notes.length, l.name).toBeGreaterThan(0);
      for (const n of l.notes) {
        expect(Number.isInteger(n.step) && n.step >= 0 && n.step < 16, l.name).toBe(true);
        expect(n.step + n.len, l.name).toBeLessThanOrEqual(16);
        expect(n.key >= 0 && n.key < PLAY_KEY_COUNT, l.name).toBe(true);
      }
      expect(l.hint.endsWith('.'), l.name).toBe(true);
    }
  });

  it('the arp plays a note on every sixteenth; the bass sits between the beats', () => {
    expect(arp.notes.map((n) => n.step)).toEqual(Array.from({ length: 16 }, (_, i) => i));
    expect(bass.notes.map((n) => n.step)).toEqual([2, 6, 10, 14]);
  });
});

describe('synth loop timing', () => {
  it('holds a note for most of its length, by the tempo', () => {
    // At 120 BPM a sixteenth is 125 ms.
    expect(holdSeconds(1, 120)).toBeCloseTo(0.125 * GATE);
    expect(holdSeconds(2, 120)).toBeCloseTo(0.25 * GATE);
    expect(holdSeconds(14, 60)).toBeCloseTo(14 * 0.25 * GATE);
  });

  it('finds the notes that start on a step, as MIDI, on the keys of the key', () => {
    const cMinor = playKeys(0, [0, 2, 3, 5, 7, 8, 10]);
    expect(notesStartingAt(bass, 2, cMinor)).toEqual([{ midi: 48, len: 2 }]);
    expect(notesStartingAt(bass, 3, cMinor)).toEqual([]);
    // The arp starts on C and reaches the top C on its fourth sixteenth.
    expect(notesStartingAt(arp, 0, cMinor)[0]?.midi).toBe(48);
    expect(notesStartingAt(arp, 3, cMinor)[0]?.midi).toBe(60);
    // In A minor the same arp plays A2 and A3: the loops follow the key.
    const aMinor = playKeys(9, [0, 2, 3, 5, 7, 8, 10]);
    expect(notesStartingAt(arp, 0, aMinor)[0]?.midi).toBe(57);
    expect(notesStartingAt(arp, 3, aMinor)[0]?.midi).toBe(69);
  });

  it('knows which keys are down on a step', () => {
    expect(keysDownAt(bass, 2)).toEqual([0]);
    expect(keysDownAt(bass, 3)).toEqual([0]);
    expect(keysDownAt(bass, 4)).toEqual([]);
    expect(keysDownAt(long, 13)).toEqual([0]);
    expect(keysDownAt(long, 14)).toEqual([]);
  });

  it('reads the current step from the audio clock', () => {
    const marks = [
      { step: 14, time: 1.0 },
      { step: 15, time: 1.125 },
      { step: 0, time: 1.25 },
    ];
    expect(stepAt(0.9, marks)).toBeNull();
    expect(stepAt(1.0, marks)).toBe(14);
    expect(stepAt(1.2, marks)).toBe(15);
    expect(stepAt(1.3, marks)).toBe(0);
  });
});

describe('playing along', () => {
  const house = patternToHits(DRUM_PATTERNS[0]!);

  it('finds the drum rows that hit on a step', () => {
    // House: kick and closed hat on beat 1, kick, clap and hat on beat 2, open hat at the end,
    // and a shaker on the 16ths between.
    expect(drumRowsAt(house, 1, 0, 0)).toEqual(['k', 'c']);
    expect(drumRowsAt(house, 1, 0, 4)).toEqual(['k', 'cl', 'c']);
    expect(drumRowsAt(house, 1, 0, 14)).toEqual(['o']);
    expect(drumRowsAt(house, 1, 0, 1)).toEqual(['sh']);
    // The clap has its own row: nothing is left on the snare row.
    expect(house.s.some(Boolean)).toBe(false);
    // A one-bar drum loop repeats under every bar.
    expect(drumRowsAt(house, 1, 3, 0)).toEqual(['k', 'c']);
  });

  it('finds the clap, shaker and perc rows, in mixer order', () => {
    const afro = patternToHits(DRUM_PATTERNS.find((p) => p.name === 'Afro house')!);
    // Afro house, the "a" of beat 1: clap and shaker (the hat is on the 8ths).
    expect(drumRowsAt(afro, 1, 0, 3)).toEqual(['cl', 'sh']);
    // The "a" of beat 2: shaker and perc.
    expect(drumRowsAt(afro, 1, 0, 7)).toEqual(['sh', 'pc']);
    const all = patternToHits(DRUM_PATTERNS[0]!);
    for (const row of ['k', 's', 'cl', 'c', 'o', 'sh', 'pc'] as const) all[row][5] = true;
    expect(drumRowsAt(all, 1, 0, 5)).toEqual(['k', 's', 'cl', 'c', 'o', 'sh', 'pc']);
  });

  it('follows a longer drum loop bar by bar', () => {
    const two = patternToHits(DRUM_PATTERNS[0]!, 2);
    two.k[16] = false;
    expect(drumRowsAt(two, 2, 0, 0)).toEqual(['k', 'c']);
    expect(drumRowsAt(two, 2, 1, 0)).toEqual(['c']);
    expect(drumRowsAt(two, 2, 2, 0)).toEqual(['k', 'c']);
  });

  it('the bass is the root of the key between the beats, under the keys and inside the bar', () => {
    const keys = playKeys(9, [0, 2, 3, 5, 7, 8, 10]);
    const starts = Array.from({ length: 16 }, (_, i) => i).filter((i) => backingBassAt(i, keys));
    expect(starts).toEqual([2, 6, 10, 14]);
    const n = backingBassAt(2, keys)!;
    // A, an octave under the lowest key (A2): A1.
    expect(n.midi % 12).toBe(9);
    expect(n.midi).toBe(keys[0]!.midi - 12);
    for (const s of BACKING_BASS.steps) expect(s + n.len).toBeLessThanOrEqual(16);
  });

  it('sits under the synth', () => {
    expect(BACKING_LEVEL).toBeGreaterThan(0);
    expect(BACKING_LEVEL).toBeLessThan(1);
  });
});

describe('synth loop player', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    fakeAc.currentTime = 0;
    oscillators.length = 0;
    noises.length = 0;
    gains.length = 0;
    useTransport.getState().setBpm(120);
    useSynthLoop.getState().setPattern(0);
    useSynthLoop.getState().setNoteLen(1);
    useSynthLoop.getState().setDrums(false);
    useSynthLoop.getState().setBass(false);
    useDrums.getState().selectPattern(0);
    useDrums.getState().setSwing(0);
  });
  afterEach(() => {
    loop.stopSynthLoop();
    stopAllPlayback();
    vi.useRealTimers();
  });

  it('schedules the arp a sixteenth apart on the audio clock', () => {
    loop.startSynthLoop();
    expect(useSynthLoop.getState().running).toBe(true);
    expect(playbackOwner()).toBe('synth-loop');
    // Move the clock on and let the look-ahead timer run.
    fakeAc.currentTime = 0.3;
    vi.advanceTimersByTime(30);
    const starts = noteStarts().map((c) => c[0]![0] as number);
    expect(starts.length).toBeGreaterThanOrEqual(3);
    expect(starts[1]! - starts[0]!).toBeCloseTo(sixteenth(120));
    expect(starts[2]! - starts[1]!).toBeCloseTo(sixteenth(120));
  });

  it('follows a tempo change and a pattern change while it runs', () => {
    loop.startSynthLoop();
    const before = oscillators.length;
    useSynthLoop.getState().setPattern(SYNTH_LOOPS.indexOf(bass));
    useTransport.getState().setBpm(60);
    // One second later: at 60 BPM a sixteenth is 250 ms, and the bass only plays offbeats.
    fakeAc.currentTime = 1;
    vi.advanceTimersByTime(30);
    const added = (oscillators.length - before) / PER_VOICE;
    expect(added).toBeLessThanOrEqual(2);
  });

  it('stops: no more notes, its notes are faded, playback is released', () => {
    loop.startSynthLoop();
    const voices = oscillators.length;
    loop.stopSynthLoop();
    expect(useSynthLoop.getState().running).toBe(false);
    expect(playbackOwner()).toBeNull();
    expect(loop.synthLoopStep()).toBeNull();
    fakeAc.currentTime = 2;
    vi.advanceTimersByTime(200);
    expect(oscillators.length).toBe(voices);
  });

  it('stops when another player claims playback, and toggles', () => {
    loop.toggleSynthLoop();
    expect(useSynthLoop.getState().running).toBe(true);
    claimPlayback('drums', () => {});
    expect(useSynthLoop.getState().running).toBe(false);
    loop.toggleSynthLoop();
    loop.toggleSynthLoop();
    expect(useSynthLoop.getState().running).toBe(false);
  });

  it('plays the edited notes, and an edit made while it runs', () => {
    const st = useSynthLoop.getState();
    st.clear();
    loop.startSynthLoop();
    // Nothing to play: only silence so far.
    expect(oscillators.length).toBe(0);
    // Add a note a few steps ahead of the clock while the loop runs.
    st.toggleCell(7, 2);
    fakeAc.currentTime = 0.3;
    vi.advanceTimersByTime(30);
    expect(oscillators.length).toBe(PER_VOICE);
    expect(noteStarts()[0]![0]![0]).toBeCloseTo(at(2));
  });

  it('with Drums and Bass off it makes no drum or bass sound', () => {
    loop.startSynthLoop();
    fakeAc.currentTime = 0.5;
    vi.advanceTimersByTime(30);
    expect(noises.length).toBe(0);
    expect(oscillators.length % PER_VOICE).toBe(0);
  });

  it('Drums plays the Drums page pattern from the same steps, switched on mid-loop', () => {
    useSynthLoop.getState().clear();
    loop.startSynthLoop();
    expect(oscillators.length + noises.length).toBe(0);
    useSynthLoop.getState().setDrums(true);
    // Steps 1 to 4 are scheduled next. House has a shaker on steps 1 and 3, a hat on step 2,
    // then kick, clap and hat on 4. The clap is one noise source, like the hats.
    fakeAc.currentTime = 0.5;
    vi.advanceTimersByTime(30);
    expect(oscillators.length).toBe(1);
    expect(oscillators[0]!.start.mock.calls[0]![0]).toBeCloseTo(at(4));
    expect(noises.map((n) => n.start.mock.calls[0]![0] as number)).toEqual([
      expect.closeTo(at(1)),
      expect.closeTo(at(2)),
      expect.closeTo(at(3)),
      expect.closeTo(at(4)),
      expect.closeTo(at(4)),
    ]);
    // A different pattern on the Drums page is picked up on the next step.
    const before = noises.length;
    useDrums.getState().clear();
    fakeAc.currentTime = 0.9;
    vi.advanceTimersByTime(30);
    expect(noises.length).toBe(before);
  });

  it('Drums bring their swing: the off-16ths play late, synth included', () => {
    useSynthLoop.getState().setDrums(true);
    useDrums.getState().setSwing(100);
    // No drum hits, so every oscillator here belongs to the synth.
    useDrums.getState().clear();
    loop.startSynthLoop();
    fakeAc.currentTime = 0.2;
    vi.advanceTimersByTime(30);
    const starts = noteStarts().map((c) => c[0]![0] as number);
    // The arp's second note is an off-16th: a third of a step late.
    expect(starts[1]! - starts[0]!).toBeCloseTo(sixteenth(120) * (4 / 3));
  });

  it('Bass plays the root of the key, low, between the beats', () => {
    useTransport.setState({ root: 0 });
    useSynthLoop.getState().clear();
    useSynthLoop.getState().setBass(true);
    loop.startSynthLoop();
    fakeAc.currentTime = 0.8;
    vi.advanceTimersByTime(30);
    const starts = oscillators.map((o) => o.start.mock.calls[0]![0] as number);
    expect(starts).toEqual([expect.closeTo(at(2)), expect.closeTo(at(6))]);
    // In C: C1, about 65.4 Hz.
    expect(oscillators[0]!.frequency.value).toBeCloseTo(65.41, 1);
    expect(noises.length).toBe(0);
    // The key is read on every step: change it while the loop plays and the next bass note is A1.
    useTransport.setState({ root: 9 });
    fakeAc.currentTime = 1.6;
    vi.advanceTimersByTime(30);
    expect(oscillators.at(-1)!.frequency.value).toBeCloseTo(110, 1);
  });

  it('stopping silences the drums and bass at once', () => {
    useSynthLoop.getState().setDrums(true);
    useSynthLoop.getState().setBass(true);
    loop.startSynthLoop();
    const bus = gains.find((g) => g.gain.value === BACKING_LEVEL)!;
    expect(bus).toBeDefined();
    fakeAc.currentTime = 0.3;
    vi.advanceTimersByTime(30);
    loop.stopSynthLoop();
    expect(bus.gain.setTargetAtTime).toHaveBeenCalledWith(0, 0.3, expect.any(Number));
    const made = oscillators.length + noises.length;
    fakeAc.currentTime = 2;
    vi.advanceTimersByTime(200);
    expect(oscillators.length + noises.length).toBe(made);
  });
});
