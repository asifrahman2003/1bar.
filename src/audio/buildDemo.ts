/**
 * @file src/audio/buildDemo.ts
 * @author Asifur Rahman
 * @description The Arrange page's "build and drop" demo, ported from `playBuild` in the
 * prototype: four bars of build-up (snare roll doubling in speed, a riser, a
 * filter opening on the drums, reverb send rising, kick out for the last bar)
 * and then one bar of drop.
 *
 * The timing maths is pure and tested. Playback runs on the look-ahead
 * StepScheduler; long sweeps (riser, filter, send) are ramps on the audio clock.
 */
import { claimPlayback, releasePlayback } from './exclusive';
import { getAudioContext, masterBus } from './context';
import { StepScheduler, sixteenth } from './scheduler';
import { chordStab, kick, noiseHit, synthNote } from './voices';
import { useTransport } from '@/store/transport';
import { diatonicChord } from '@/theory/chords';
import { midiToFreq, pc } from '@/theory/notes';
import { SCALES } from '@/theory/scales';

/** The demo's fixed tempo. It does not follow the site tempo. */
export const BUILD_BPM = 124;
/** Bars of build-up before the drop. */
export const BUILD_BARS = 4;
/** Build plus one bar of drop. */
export const DEMO_BARS = BUILD_BARS + 1;
/** 16ths in a bar of 4/4. */
export const STEPS_PER_BAR = 16;
export const DEMO_STEPS = DEMO_BARS * STEPS_PER_BAR;

/** The demo's timing at one tempo, in seconds. */
export interface BuildTiming {
  /** Seconds per bar. */
  bar: number;
  /** Seconds per beat. */
  beat: number;
  /** Seconds from the start to beat 1 of the drop. */
  dropAt: number;
  /** Length of the whole demo in seconds. */
  total: number;
}

/** Bar, beat, drop and total lengths at `bpm`. */
export function buildTiming(bpm: number = BUILD_BPM): BuildTiming {
  // Four beats of 60 / bpm seconds each.
  const bar = 240 / bpm;
  return { bar, beat: bar / 4, dropAt: BUILD_BARS * bar, total: DEMO_BARS * bar };
}

/** The sounds the demo uses. */
export type BuildVoice = 'kick' | 'snare' | 'crash' | 'hat' | 'clap' | 'stab' | 'bass';

/** One one-shot sound in the demo. */
export interface BuildHit {
  voice: BuildVoice;
  /** Position in bars from the start: 0 is bar 1, 4 is beat 1 of the drop. */
  at: number;
  vol: number;
  /** Filter frequency in Hz, for noise voices. */
  freq?: number;
  /** Length in seconds. */
  dur?: number;
}

/**
 * The snare roll: quarter notes in bar 1, 8ths in bar 2, 16ths in bar 3, then
 * 16ths and 32nds in bar 4, climbing in pitch and stopping just short of the
 * drop to leave a gap.
 */
export function snareRoll(): BuildHit[] {
  const hits: BuildHit[] = [];
  const perBar = [4, 8, 16];
  perBar.forEach((n, b) => {
    for (let i = 0; i < n; i++)
      hits.push({ voice: 'snare', at: b + i / n, vol: 0.12 + 0.1 * b, freq: 1800, dur: 0.09 });
  });
  for (let i = 0; i < 8; i++)
    hits.push({ voice: 'snare', at: 3 + i / 16, vol: 0.42, freq: 1800 + i * 60, dur: 0.07 });
  // 14 of 16 possible 32nds: the last two are left out for the gap before the drop.
  for (let i = 0; i < 14; i++)
    hits.push({ voice: 'snare', at: 3.5 + i / 32, vol: 0.5, freq: 2400 + i * 120, dur: 0.05 });
  return hits;
}

/** Every one-shot hit in the demo, in time order. */
export function buildHits(): BuildHit[] {
  const hits: BuildHit[] = [];
  // Kick on every beat for three bars, then out for bar 4.
  for (let k = 0; k < 12; k++) hits.push({ voice: 'kick', at: k / 4, vol: 0.8 });
  hits.push(...snareRoll());

  // The drop: crash on beat 1, kick on every beat, off-beat hats, stabs and bass, claps on 2 and 4.
  const D = BUILD_BARS;
  hits.push({ voice: 'crash', at: D, vol: 0.45, freq: 5000, dur: 1.3 });
  for (let k = 0; k < 4; k++) {
    const beat = D + k / 4;
    hits.push({ voice: 'kick', at: beat, vol: 1 });
    hits.push({ voice: 'hat', at: beat + 1 / 8, vol: 0.3, freq: 6000, dur: 0.25 });
    hits.push({ voice: 'stab', at: beat + 1 / 8, vol: 0.8, dur: 0.16 });
    hits.push({ voice: 'bass', at: beat + 1 / 8, vol: 0.5, dur: 0.2 });
  }
  hits.push({ voice: 'clap', at: D + 1 / 4, vol: 0.5, freq: 1800, dur: 0.18 });
  hits.push({ voice: 'clap', at: D + 3 / 4, vol: 0.5, freq: 1800, dur: 0.18 });
  return hits.sort((a, b) => a.at - b.at);
}

/** The 16th step (0–79) a hit falls in. */
// The epsilon stops a float like 2.9999999 from landing a step early.
export const stepOf = (hit: BuildHit): number => Math.floor(hit.at * STEPS_PER_BAR + 1e-9);

/** How far into its step a hit sits, from 0 up to (not including) 1. */
export const offsetInStep = (hit: BuildHit): number => hit.at * STEPS_PER_BAR - stepOf(hit);

/** Hits grouped by step, so the scheduler can look them up once per step. */
export function hitsByStep(hits: readonly BuildHit[] = buildHits()): BuildHit[][] {
  const out: BuildHit[][] = Array.from({ length: DEMO_STEPS }, () => []);
  for (const h of hits) out[stepOf(h)]?.push(h);
  return out;
}

/** The riser and send envelopes, as times in seconds from the start. */
export function sweeps(t: BuildTiming = buildTiming()) {
  return {
    riser: {
      fromHz: 350,
      toHz: 9000,
      q: 1.5,
      peak: 0.4,
      /** Loudest just before the drop… */
      peakAt: t.dropAt - 0.12,
      /** …then cut, leaving a short gap of silence. */
      cutAt: t.dropAt - 0.06,
    },
    /** Low-pass on the drums, opening across the build. */
    filter: { fromHz: 1200, toHz: 18000, openAt: t.dropAt },
    /** Reverb send: slow for three bars, fast in bar 4, dead on the bar line. */
    send: { start: 0.06, bar3: 0.16, peak: 0.6, bar3At: 3 * t.bar, peakAt: t.dropAt - 0.06 },
  };
}

/** Tonic chord of the key with the root doubled, or A minor for scales without seven notes. */
export function tonicChord(root: number, scaleIndex: number): number[] {
  const scale = SCALES[scaleIndex];
  if (!scale || scale.intervals.length !== 7) return [57, 60, 64, 69];
  return diatonicChord(root, scale, 0, { doubleRoot: true }).midi;
}

/** A bass note for the key between E0 and D♯1 in Live's naming (MIDI 28–39). */
export const bassMidiFor = (rootPc: number): number => 28 + pc(rootPc - 4);

/* ------------------------------------------------------------------ */
/* UI state                                                            */
/* ------------------------------------------------------------------ */

/** What the UI shows about the demo. */
export interface BuildDemoState {
  playing: boolean;
  /** Bar being heard, 0–4 (4 is the drop), or -1. */
  bar: number;
  /** Increments on every start, so the UI can restart its CSS animations. */
  run: number;
  /** Seconds between the click and the first beat. */
  leadIn: number;
}

const IDLE: BuildDemoState = { playing: false, bar: -1, run: 0, leadIn: 0 };
let state: BuildDemoState = IDLE;
const listeners = new Set<() => void>();

function setState(next: Partial<BuildDemoState>): void {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
}

/** Snapshot, server snapshot and subscribe, for useSyncExternalStore. */
export const getBuildDemoState = (): BuildDemoState => state;
export const getBuildDemoServerState = (): BuildDemoState => IDLE;
export function subscribeBuildDemo(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/* ------------------------------------------------------------------ */
/* Playback                                                            */
/* ------------------------------------------------------------------ */

/** Seconds between the click and the first step. */
const LEAD_IN = 0.08;

/** Two seconds of white noise per context, looped under the riser. */
const noiseLoops = new WeakMap<BaseAudioContext, AudioBuffer>();
function noiseLoop(ac: BaseAudioContext): AudioBuffer {
  let b = noiseLoops.get(ac);
  if (!b) {
    b = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    noiseLoops.set(ac, b);
  }
  return b;
}

/**
 * A synthetic reverb impulse response: 2.2 s of stereo noise that decays along a curve.
 * Different noise in each channel gives the reverb its width.
 */
const impulses = new WeakMap<BaseAudioContext, AudioBuffer>();
function impulse(ac: BaseAudioContext): AudioBuffer {
  let b = impulses.get(ac);
  if (!b) {
    const len = Math.floor(ac.sampleRate * 2.2);
    b = ac.createBuffer(2, len, ac.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = b.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.4);
    }
    impulses.set(ac, b);
  }
  return b;
}

interface Run {
  ac: AudioContext;
  out: GainNode;
  scheduler: StepScheduler;
  sources: AudioScheduledSourceNode[];
  timers: Set<ReturnType<typeof setTimeout>>;
}

let run: Run | null = null;

/** Runs `fn` when audio time `at` is heard, for UI updates. Cleared on stop. */
function later(r: Run, at: number, fn: () => void): void {
  const id = setTimeout(
    () => {
      r.timers.delete(id);
      fn();
    },
    Math.max(0, (at - r.ac.currentTime) * 1000),
  );
  r.timers.add(id);
}

/** Starts the demo. Call from a click: the AudioContext is created here on first use. */
export function startBuildDemo(): void {
  if (run) return;
  const ac = getAudioContext();
  if (!ac) return;
  claimPlayback('build', stopBuildDemo);

  const { root, scaleIndex } = useTransport.getState();
  const chord = tonicChord(root, scaleIndex);
  const bass = bassMidiFor(root);
  const timing = buildTiming(BUILD_BPM);
  const sw = sweeps(timing);
  const byStep = hitsByStep();
  const sd = sixteenth(BUILD_BPM);

  // Graph: everything into `out`, so stopping is one fade.
  const out = ac.createGain();
  out.connect(masterBus(ac));
  const drums = ac.createBiquadFilter();
  drums.type = 'lowpass';
  drums.Q.value = 1.2;
  drums.connect(out);
  const send = ac.createGain();
  const verb = ac.createConvolver();
  verb.buffer = impulse(ac);
  const verbReturn = ac.createGain();
  send.connect(verb).connect(verbReturn).connect(out);
  const snareBus = ac.createGain();
  snareBus.connect(drums);
  snareBus.connect(send);
  const padBus = ac.createGain();
  padBus.connect(out);
  padBus.connect(send);

  const sources: AudioScheduledSourceNode[] = [];

  /** The long sweeps, all set up once on the audio clock at the first step. */
  const startSweeps = (t0: number) => {
    const tD = t0 + timing.dropAt;
    const R = sw.riser;

    // Riser: looped noise and a saw climbing an octave, through a rising band-pass.
    const noise = ac.createBufferSource();
    noise.buffer = noiseLoop(ac);
    noise.loop = true;
    const saw = ac.createOscillator();
    saw.type = 'sawtooth';
    saw.frequency.setValueAtTime(midiToFreq(chord[0]! + 12), t0);
    saw.frequency.exponentialRampToValueAtTime(midiToFreq(chord[0]! + 24), t0 + R.cutAt);
    const sawGain = ac.createGain();
    sawGain.gain.value = 0.18;
    const bp = ac.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = R.q;
    bp.frequency.setValueAtTime(R.fromHz, t0);
    bp.frequency.exponentialRampToValueAtTime(R.toHz, tD);
    const env = ac.createGain();
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.exponentialRampToValueAtTime(R.peak, t0 + R.peakAt);
    // Linear to reach 0 exactly: an exponential ramp cannot end at 0.
    env.gain.linearRampToValueAtTime(0, t0 + R.cutAt);
    noise.connect(bp);
    saw.connect(sawGain).connect(bp);
    bp.connect(env).connect(out);
    noise.start(t0);
    saw.start(t0);
    noise.stop(tD);
    saw.stop(tD);
    sources.push(noise, saw);

    // Drum filter opens across the build and is fully open on the drop.
    drums.frequency.setValueAtTime(sw.filter.fromHz, t0);
    drums.frequency.exponentialRampToValueAtTime(sw.filter.toHz, t0 + sw.filter.openAt);

    // Reverb send rises, then the wash is cut dead on the bar line.
    send.gain.setValueAtTime(sw.send.start, t0);
    send.gain.linearRampToValueAtTime(sw.send.bar3, t0 + sw.send.bar3At);
    send.gain.linearRampToValueAtTime(sw.send.peak, t0 + sw.send.peakAt);
    send.gain.linearRampToValueAtTime(0, tD);
    // Kill the reverb tail too, in the last 60 ms, so the drop lands on silence.
    verbReturn.gain.setValueAtTime(1, tD - 0.06);
    verbReturn.gain.linearRampToValueAtTime(0, tD);

    // A held tonic chord under the first three bars.
    chordStab(ac, t0, chord, 3 * timing.bar, 0.8, padBus);
  };

  const play = (h: BuildHit, t: number) => {
    const freq = h.freq ?? 1800;
    const dur = h.dur ?? 0.1;
    switch (h.voice) {
      case 'kick':
        return kick(ac, t, h.vol, drums);
      case 'snare':
        return noiseHit(ac, t, 'bandpass', freq, dur, h.vol, snareBus);
      case 'crash':
      case 'hat':
        return noiseHit(ac, t, 'highpass', freq, dur, h.vol, out);
      case 'clap':
        return noiseHit(ac, t, 'bandpass', freq, dur, h.vol, out);
      case 'stab':
        return chordStab(ac, t, chord, dur, h.vol, out);
      case 'bass':
        return synthNote(
          ac,
          t,
          bass,
          dur,
          { wave: 'sawtooth', filter: 'lowpass', cutoff: 700, q: 2, vol: h.vol },
          out,
        );
    }
  };

  let done = false;
  const scheduler = new StepScheduler({
    now: () => ac.currentTime,
    stepDuration: () => sd,
    stepsPerBar: STEPS_PER_BAR,
    onStep: (step, bar, time) => {
      if (done) return;
      // Global step from the start (0–79); the scheduler itself only counts within a bar.
      const gs = bar * STEPS_PER_BAR + step;
      if (gs >= DEMO_STEPS) {
        done = true;
        scheduler.stop();
        later(r, time, () => finish(r));
        return;
      }
      try {
        if (gs === 0) startSweeps(time);
        for (const h of byStep[gs] ?? []) play(h, time + offsetInStep(h) * sd);
      } catch (e) {
        console.error(e);
      }
      if (step === 0) later(r, time, () => setState({ bar }));
    },
  });

  const r: Run = { ac, out, sources, scheduler, timers: new Set() };
  run = r;
  setState({ playing: true, bar: -1, run: state.run + 1, leadIn: LEAD_IN });
  scheduler.start(LEAD_IN);
}

/** Stops scheduling, fades `out` over `fade` seconds and frees the nodes. */
function teardown(r: Run, fade: number): void {
  r.scheduler.stop();
  r.timers.forEach(clearTimeout);
  r.timers.clear();
  const now = r.ac.currentTime;
  const g = r.out.gain;
  // Pin the current value first, so the fade starts from where the gain is now.
  g.cancelScheduledValues(now);
  g.setValueAtTime(g.value, now);
  g.linearRampToValueAtTime(0, now + fade);
  for (const s of r.sources) {
    try {
      s.stop(now + fade + 0.01);
    } catch {
      // Already stopped.
    }
  }
  setTimeout(() => r.out.disconnect(), (fade + 0.1) * 1000);
}

/** The demo reached its last bar line. */
function finish(r: Run): void {
  if (run !== r) return;
  run = null;
  releasePlayback('build');
  teardown(r, 0.05);
  setState({ playing: false, bar: -1 });
}

/** Stops the demo early, with a short fade. */
export function stopBuildDemo(): void {
  releasePlayback('build');
  const r = run;
  if (!r) return;
  run = null;
  teardown(r, 0.04);
  setState({ playing: false, bar: -1 });
}

/** Starts the demo, or stops it if it is playing. */
export function toggleBuildDemo(): void {
  if (run) stopBuildDemo();
  else startBuildDemo();
}
