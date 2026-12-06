/**
 * @file src/audio/filterDemo.ts
 * @author Asifur Rahman
 * @description The sound behind the filter explorer in the "Synth words" note: a held A minor
 * chord of saw waves with a sub under it and a little noise on top, so there is something in
 * every part of the spectrum, played through one low-pass or high-pass filter.
 *
 * The filter follows the explorer's controls while it plays, and the sound stops itself after a
 * few bars.
 */
import { getAudioContext, masterBus } from './context';
import { claimPlayback, releasePlayback } from './exclusive';
import { midiToFreq } from '@/theory/notes';

/** The explorer's controls, as the player reads them. */
export interface FilterDemoSettings {
  type: 'lowpass' | 'highpass';
  /** Cutoff, in hertz. */
  hz: number;
  /** Resonance as Web Audio reads it for these two filters: Q in decibels. */
  qDb: number;
}

/** How long the sound plays before it stops itself, in seconds. */
export const FILTER_DEMO_SECONDS = 16;
/** The chord pulses once a beat at 120 BPM: one beat in seconds. */
export const FILTER_DEMO_BEAT = 0.5;

/** A0 as a sine, for the sub. MIDI 60 is C3, as in Live. */
export const FILTER_DEMO_SUB = 33;
/** A minor from A1, as saws: A1, A2, C3, E3, A3. */
export const FILTER_DEMO_CHORD: readonly number[] = [45, 57, 60, 64, 69];

/** When each pulse of the chord starts, in seconds from the start. */
export function filterDemoPulses(seconds = FILTER_DEMO_SECONDS, beat = FILTER_DEMO_BEAT): number[] {
  return Array.from({ length: Math.floor(seconds / beat) }, (_, i) => i * beat);
}

/**
 * The level after the filter. A resonant peak is a boost, so the level comes down by half the
 * peak's height in dB: a lot of resonance sounds sharper, not simply louder.
 */
// Half the peak in dB is a factor of 10^(-qDb / 40) in amplitude (dB = 20·log10 of the gain).
export const filterDemoGain = (qDb: number): number => 0.9 * Math.pow(10, -Math.max(0, qDb) / 40);

// ---------------------------------------------------------------------------
// Player
// ---------------------------------------------------------------------------

const ID = 'filter-demo';

interface Run {
  ac: AudioContext;
  filter: BiquadFilterNode;
  out: GainNode;
  sources: AudioScheduledSourceNode[];
}

let run: Run | null = null;
let endTimer: ReturnType<typeof setTimeout> | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

/** Two seconds of white noise, looped for the "air" on top. */
function noiseLoop(ac: AudioContext): AudioBuffer {
  const b = ac.createBuffer(1, Math.floor(ac.sampleRate * 2), ac.sampleRate);
  const d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return b;
}

/** Stops the sound with a short fade. */
export function stopFilterDemo(): void {
  releasePlayback(ID);
  if (endTimer) clearTimeout(endTimer);
  endTimer = null;
  const was = run;
  run = null;
  if (!was) return;
  const now = was.ac.currentTime;
  // Drop the fade-in if it is still running, so the fade-out wins.
  was.out.gain.cancelScheduledValues(now);
  was.out.gain.setTargetAtTime(0, now, 0.015);
  for (const s of was.sources) {
    try {
      s.stop(now + 0.12);
    } catch {
      // Already stopped.
    }
  }
  setTimeout(() => was.out.disconnect(), 300);
  emit();
}

/** Starts the sound with the explorer's current settings. */
export function startFilterDemo(settings: FilterDemoSettings): void {
  // Audio may only start from a gesture: this runs in a click handler.
  const ac = getAudioContext();
  if (!ac) return;
  stopFilterDemo();
  claimPlayback(ID, stopFilterDemo);
  const start = ac.currentTime + 0.05;
  const end = start + FILTER_DEMO_SECONDS;

  const out = ac.createGain();
  // A 30 ms fade-in, so the start does not click.
  out.gain.setValueAtTime(0, ac.currentTime);
  out.gain.linearRampToValueAtTime(filterDemoGain(settings.qDb), start + 0.03);
  out.connect(masterBus(ac));

  const filter = ac.createBiquadFilter();
  filter.type = settings.type;
  filter.frequency.setValueAtTime(settings.hz, ac.currentTime);
  filter.Q.setValueAtTime(settings.qDb, ac.currentTime);
  filter.connect(out);

  // The chord swells on every beat and sinks a little between, so it has a pulse to follow.
  const pulse = ac.createGain();
  pulse.gain.setValueAtTime(0.5, start);
  for (const at of filterDemoPulses()) {
    pulse.gain.linearRampToValueAtTime(1, start + at + 0.012);
    pulse.gain.linearRampToValueAtTime(0.5, start + at + FILTER_DEMO_BEAT * 0.9);
  }
  pulse.connect(filter);

  const current: Run = { ac, filter, out, sources: [] };
  const voice = (type: OscillatorType, midi: number, level: number, to: AudioNode) => {
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = type;
    o.frequency.value = midiToFreq(midi);
    g.gain.value = level;
    o.connect(g).connect(to);
    o.start(start);
    o.stop(end);
    current.sources.push(o);
  };
  // The sub is held steady; the chord pulses.
  voice('sine', FILTER_DEMO_SUB, 0.16, filter);
  for (const midi of FILTER_DEMO_CHORD) voice('sawtooth', midi, 0.075, pulse);

  const noise = ac.createBufferSource();
  noise.buffer = noiseLoop(ac);
  noise.loop = true;
  const air = ac.createGain();
  air.gain.value = 0.02;
  noise.connect(air).connect(pulse);
  noise.start(start);
  noise.stop(end);
  current.sources.push(noise);

  run = current;
  endTimer = setTimeout(
    () => {
      endTimer = null;
      if (run === current) stopFilterDemo();
    },
    (0.05 + FILTER_DEMO_SECONDS) * 1000,
  );
  emit();
}

/** Start the sound, or stop it if it is playing. */
export function toggleFilterDemo(settings: FilterDemoSettings): void {
  if (run) stopFilterDemo();
  else startFilterDemo(settings);
}

/** Move the filter while the sound plays. Does nothing when it is not playing. */
export function setFilterDemo(settings: FilterDemoSettings): void {
  if (!run) return;
  const now = run.ac.currentTime;
  if (run.filter.type !== settings.type) run.filter.type = settings.type;
  // setTargetAtTime glides to the new value (20 ms time constant), so dragging a control does
  // not zipper or click, and a new target simply replaces the old one.
  run.filter.frequency.setTargetAtTime(settings.hz, now, 0.02);
  run.filter.Q.setTargetAtTime(settings.qDb, now, 0.02);
  run.out.gain.setTargetAtTime(filterDemoGain(settings.qDb), now, 0.03);
}

/** Whether the sound is playing. Stable between changes, for useSyncExternalStore. */
export const filterDemoPlaying = (): boolean => run !== null;

/** Subscribe to start and stop, for useSyncExternalStore. Returns the unsubscribe function. */
export function subscribeFilterDemo(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
