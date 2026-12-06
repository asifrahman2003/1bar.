/**
 * @file src/audio/recorder.test.ts
 * @author Asifur Rahman
 * @description Unit tests for `src/audio/recorder.ts`: count-in and metronome clicks, notes
 * placed in 16ths on the audio clock, stopping early, another player taking over, and playing the
 * take back quantized.
 *
 * The AudioContext is a small fake, timers are faked so the tests can step through a run, and
 * the instrument is a captured `onMidiEvent` listener.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { MidiEvent } from '@/lib/midiInput';

function param() {
  return { value: 1, setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() };
}
function node() {
  return {
    gain: param(),
    frequency: param(),
    type: '',
    connect: vi.fn((n: unknown) => n),
    start: vi.fn(),
    stop: vi.fn(),
  };
}
/** Metronome clicks are the only oscillators the recorder makes itself. */
const clicks: ReturnType<typeof node>[] = [];
/** The performance clock runs 5 s ahead of the audio clock in these tests. */
const PERF_OFFSET_MS = 5000;
const fakeAc = {
  currentTime: 0,
  createGain: node,
  createOscillator: () => {
    const o = node();
    clicks.push(o);
    return o;
  },
  getOutputTimestamp: () => ({
    contextTime: fakeAc.currentTime,
    performanceTime: fakeAc.currentTime * 1000 + PERF_OFFSET_MS,
  }),
};

let listener: ((e: MidiEvent, timeMs: number) => void) | null = null;

vi.mock('./context', () => ({ getAudioContext: () => fakeAc, masterBus: () => node() }));
vi.mock('./synth', () => ({ scheduleSynthNote: vi.fn(), silenceScheduledNotes: vi.fn() }));
vi.mock('@/lib/midiConnection', () => ({
  onMidiEvent: (fn: (e: MidiEvent, t: number) => void) => {
    listener = fn;
    return () => {
      listener = null;
    };
  },
}));

const rec = await import('./recorder');
const { claimPlayback, playbackOwner, stopAllPlayback } = await import('./exclusive');
const { scheduleSynthNote, silenceScheduledNotes } = await import('./synth');
const { useRecorder } = await import('@/store/recorder');
const { useTransport } = await import('@/store/transport');

/** Move the audio clock on, letting the scheduler's 25 ms timer run. */
function advance(seconds: number) {
  const end = fakeAc.currentTime + seconds;
  while (fakeAc.currentTime < end - 1e-9) {
    fakeAc.currentTime = Math.min(end, fakeAc.currentTime + 0.025);
    vi.advanceTimersByTime(25);
  }
}

/** Play an event `at` seconds on the audio clock, stamped on the performance clock. */
const play = (e: MidiEvent, at: number) => listener?.(e, at * 1000 + PERF_OFFSET_MS);
const on = (note: number): MidiEvent => ({ type: 'noteon', channel: 0, note, velocity: 100 });
const off = (note: number): MidiEvent => ({ type: 'noteoff', channel: 0, note });

// 120 BPM: a 16th is 0.125 s and a bar 2 s. The scheduler starts 0.08 s after Record.
const STEP = 0.125;
const START = 0.08;

beforeEach(() => {
  vi.useFakeTimers();
  fakeAc.currentTime = 0;
  clicks.length = 0;
  vi.mocked(scheduleSynthNote).mockClear();
  vi.mocked(silenceScheduledNotes).mockClear();
  useTransport.setState({ bpm: 120 });
  useRecorder.setState({
    phase: 'idle',
    bars: 1,
    countIn: true,
    click: true,
    grid: 1,
    take: null,
    run: null,
    live: null,
  });
});

afterEach(() => {
  stopAllPlayback();
  vi.useRealTimers();
});

describe('recording', () => {
  it('counts in for a bar, then records notes in 16ths from the downbeat', () => {
    rec.startRecording();
    expect(useRecorder.getState().phase).toBe('countin');
    expect(playbackOwner()).toBe('recorder');
    const downbeat = START + 16 * STEP;
    expect(useRecorder.getState().run).toMatchObject({ delay: downbeat, duration: 2 });

    advance(downbeat + 0.01);
    expect(useRecorder.getState().phase).toBe('recording');
    play(on(60), downbeat + 4 * STEP);
    play(off(60), downbeat + 8 * STEP);
    play(on(67), downbeat + 12 * STEP);

    // While recording, the roll shows the take so far, the held G growing with the take.
    advance(downbeat + 14 * STEP - fakeAc.currentTime);
    const live = useRecorder.getState().live;
    expect(live?.map((n) => n.pitch)).toEqual([60, 67]);
    expect(live?.[1]?.length).toBeGreaterThan(1);

    advance(2.5);
    const r = useRecorder.getState();
    expect(r.phase).toBe('idle');
    expect(r.live).toBeNull();
    expect(playbackOwner()).toBeNull();
    expect(r.take?.bpm).toBe(120);
    const notes = r.take!.notes.map((n) => [n.pitch, +n.start.toFixed(3), +n.length.toFixed(3)]);
    // The held G ends at the end of the bar.
    expect(notes).toEqual([
      [60, 4, 4],
      [67, 12, 4],
    ]);
    // Four clicks in the count-in and four in the bar, accented on each downbeat.
    expect(clicks).toHaveLength(8);
    expect(clicks.map((c) => c.frequency.value)).toEqual([
      1760, 1320, 1320, 1320, 1760, 1320, 1320, 1320,
    ]);
  });

  it('records straight away without a count-in, and clicks only in the count-in with the metronome off', () => {
    useRecorder.setState({ countIn: false, click: false });
    rec.startRecording();
    expect(useRecorder.getState().phase).toBe('recording');
    play(on(60), START + 2 * STEP);
    advance(2.5);
    expect(useRecorder.getState().take?.notes[0]?.start).toBeCloseTo(2);
    expect(clicks).toHaveLength(0);
  });

  it('without a count-in, keeps a note played right after Record', () => {
    useRecorder.setState({ countIn: false });
    rec.startRecording();
    play(on(60), 0.01);
    advance(2.5);
    expect(useRecorder.getState().take?.notes[0]).toMatchObject({ pitch: 60, start: 0 });
  });

  it('throws away a take stopped during the count-in and keeps the last one', () => {
    const last = { notes: [{ pitch: 60, start: 0, length: 4 }], bpm: 100, bars: 1 as const };
    useRecorder.setState({ take: last });
    rec.startRecording();
    advance(0.5);
    rec.stopRecording();
    expect(useRecorder.getState().phase).toBe('idle');
    expect(useRecorder.getState().take).toBe(last);
    expect(listener).toBeNull();
  });

  it('keeps what was played when another player takes over', () => {
    useRecorder.setState({ countIn: false });
    rec.startRecording();
    play(on(64), START + STEP);
    advance(0.5);
    claimPlayback('drums', () => {});
    const r = useRecorder.getState();
    expect(r.phase).toBe('idle');
    expect(r.take?.notes.map((n) => n.pitch)).toEqual([64]);
  });

  it('reads the tempo once, so a tempo change mid-take does not move the steps', () => {
    useRecorder.setState({ countIn: false });
    rec.startRecording();
    useTransport.setState({ bpm: 90 });
    play(on(60), START + 8 * STEP);
    advance(2.5);
    expect(useRecorder.getState().take?.notes[0]?.start).toBeCloseTo(8);
    expect(useRecorder.getState().take?.bpm).toBe(120);
  });
});

describe('playing the take back', () => {
  it('plays the notes quantized through the synth, once, then stops', () => {
    useRecorder.setState({
      take: {
        notes: [
          { pitch: 60, start: 0.2, length: 2, velocity: 100 },
          { pitch: 64, start: 7.7, length: 1, velocity: 100 },
        ],
        bpm: 120,
        bars: 1,
      },
    });
    rec.playTake();
    expect(useRecorder.getState().phase).toBe('playing');
    expect(playbackOwner()).toBe('recorder-playback');
    advance(2.5);
    const calls = vi.mocked(scheduleSynthNote).mock.calls;
    expect(calls.map(([p, at, hold]) => [p, +at.toFixed(3), +hold.toFixed(3)])).toEqual([
      [60, START, 2 * STEP],
      [64, +(START + 8 * STEP).toFixed(3), STEP],
    ]);
    expect(useRecorder.getState().phase).toBe('idle');
    expect(playbackOwner()).toBeNull();
  });

  it('stops and silences on Stop', () => {
    useRecorder.setState({
      take: { notes: [{ pitch: 60, start: 0, length: 16 }], bpm: 120, bars: 1 },
    });
    rec.playTake();
    advance(0.3);
    rec.stopTake();
    expect(silenceScheduledNotes).toHaveBeenCalled();
    expect(useRecorder.getState().phase).toBe('idle');
  });
});
