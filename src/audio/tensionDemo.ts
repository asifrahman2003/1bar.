/**
 * @file src/audio/tensionDemo.ts
 * @author Asifur Rahman
 * @description The Arrange page's "What creates tension" examples: each technique on its own.
 * Four bars of a simple groove with one technique doing the work, then one bar of drop so you
 * hear what it leads to. Everything is in A minor at the page tempo.
 *
 * `tensionEvents` is pure and says what plays when (tested); the player puts those events and
 * the two long sweeps (riser, filter) on the audio clock up front and stops itself.
 */
import { getAudioContext, masterBus } from './context';
import { claimPlayback, releasePlayback } from './exclusive';
import { chordStab, kick, noiseHit, synthNote } from './voices';
import { BUILD_BARS, buildTiming, snareRoll } from './buildDemo';
import { useTransport } from '@/store/transport';

/** The tension techniques, one example each. */
export type TensionKind = 'riser' | 'filter' | 'roll' | 'repeat' | 'remove' | 'silence';

/** Four bars of build and one bar of drop. */
export const TENSION_BARS = BUILD_BARS + 1;

/** The sounds the examples use. */
export type TensionVoice = 'kick' | 'hat' | 'bass' | 'stab' | 'lead' | 'snare';

/** One sound in an example. */
export interface TensionEvent {
  voice: TensionVoice;
  /** Position in bars from the start: 4 is beat 1 of the drop. */
  at: number;
  vol: number;
  /** Length in bars, for pitched voices. For the snare, its length in seconds. */
  len?: number;
  /** MIDI note for the lead (60 = C3, as in Live). */
  midi?: number;
  /** Filter frequency for the snare. */
  freq?: number;
}

/** A minor: the stab, the bass note (A0 in Live) and the notes of the repeating melody. */
export const TENSION_CHORD: readonly number[] = [57, 60, 64, 69];
const BASS = 33;
const MOTIF = [69, 72, 76, 72, 69, 72, 74, 72];

/** Which parts of the groove play in a bar, and how loud. */
interface Layers {
  kick?: boolean;
  hat?: boolean;
  bass?: boolean;
  stab?: boolean;
  /** Only the first `beats` beats of the bar play. */
  beats?: number;
  level?: number;
}

/** One bar of the groove: kick on the beat; hat, bass and chord stab between the beats. */
function grooveBar(bar: number, l: Layers): TensionEvent[] {
  const out: TensionEvent[] = [];
  const level = l.level ?? 1;
  for (let i = 0; i < (l.beats ?? 4); i++) {
    const beat = bar + i / 4;
    if (l.kick) out.push({ voice: 'kick', at: beat, vol: 0.8 * level });
    if (l.hat) out.push({ voice: 'hat', at: beat + 1 / 8, vol: 0.28 * level });
    if (l.bass) out.push({ voice: 'bass', at: beat + 1 / 8, vol: 0.5 * level, len: 1 / 10 });
    if (l.stab) out.push({ voice: 'stab', at: beat + 1 / 8, vol: 0.7 * level, len: 1 / 12 });
  }
  return out;
}

const FULL: Layers = { kick: true, hat: true, bass: true, stab: true };

/** Everything that is struck in an example, in time order. The sweeps are separate. */
export function tensionEvents(kind: TensionKind): TensionEvent[] {
  const out: TensionEvent[] = [];
  const bars = (from: number, to: number, l: Layers) => {
    for (let b = from; b < to; b++) out.push(...grooveBar(b, l));
  };
  switch (kind) {
    case 'riser':
      // A quiet beat to count against; the riser itself is a sweep.
      bars(0, BUILD_BARS, { kick: true, hat: true, level: 0.6 });
      break;
    case 'filter':
      // The same stabs all the way: only the filter on them changes.
      bars(0, BUILD_BARS, { kick: true, stab: true });
      break;
    case 'roll':
      bars(0, 3, { kick: true, level: 0.6 });
      for (const h of snareRoll())
        out.push({ voice: 'snare', at: h.at, vol: h.vol, len: h.dur, freq: h.freq });
      break;
    case 'repeat': {
      bars(0, BUILD_BARS, { kick: true, hat: true, level: 0.6 });
      // The same phrase, then half of it twice, then a quarter of it four times.
      const lead = (at: number, i: number) =>
        out.push({ voice: 'lead', at, vol: 0.32, midi: MOTIF[i]!, len: 1 / 10 });
      for (let b = 0; b < 2; b++) for (let i = 0; i < 8; i++) lead(b + i / 8, i);
      for (let i = 0; i < 8; i++) lead(2 + i / 8, i % 4);
      for (let i = 0; i < 8; i++) lead(3 + i / 8, i % 2);
      break;
    }
    case 'remove':
      bars(0, 3, FULL);
      // Bar 4: no kick and no bass.
      bars(3, BUILD_BARS, { hat: true, stab: true });
      break;
    case 'silence':
      bars(0, 3, FULL);
      // Bar 4: three beats, then nothing at all.
      bars(3, BUILD_BARS, { ...FULL, beats: 3 });
      break;
  }
  // The drop: the full groove, louder, whatever came before.
  bars(BUILD_BARS, TENSION_BARS, { ...FULL, level: 1.15 });
  return out.sort((a, b) => a.at - b.at);
}

/** Where the playhead is, 0…1 across the example, or null outside it. */
export function tensionFraction(now: number, start: number, barSeconds: number): number | null {
  const f = (now - start) / (TENSION_BARS * barSeconds);
  return f >= 0 && f <= 1 ? f : null;
}

// ---------------------------------------------------------------------------
// Player
// ---------------------------------------------------------------------------

const ID = 'tension';

interface Run {
  kind: TensionKind;
  ac: AudioContext;
  bus: GainNode;
  sources: AudioScheduledSourceNode[];
  start: number;
  bar: number;
}

let run: Run | null = null;
let endTimer: ReturnType<typeof setTimeout> | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

/** Two seconds of white noise, looped under the riser. */
function noiseLoop(ac: AudioContext): AudioBuffer {
  const b = ac.createBuffer(1, Math.floor(ac.sampleRate * 2), ac.sampleRate);
  const d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return b;
}

/** Stops the example: fades the bus so hits already scheduled are not heard. */
export function stopTensionDemo(): void {
  releasePlayback(ID);
  if (endTimer) clearTimeout(endTimer);
  endTimer = null;
  const was = run;
  run = null;
  if (!was) return;
  const now = was.ac.currentTime;
  was.bus.gain.setTargetAtTime(0, now, 0.01);
  for (const s of was.sources) {
    try {
      s.stop(now + 0.1);
    } catch {
      // Already stopped.
    }
  }
  setTimeout(() => was.bus.disconnect(), 250);
  emit();
}

/** Plays one example once from the start. Call from a user gesture. */
export function startTensionDemo(kind: TensionKind): void {
  const ac = getAudioContext();
  if (!ac) return;
  stopTensionDemo();
  claimPlayback(ID, stopTensionDemo);
  const { bar } = buildTiming(useTransport.getState().bpm);
  const start = ac.currentTime + 0.08;
  const drop = start + BUILD_BARS * bar;
  const bus = ac.createGain();
  bus.connect(masterBus(ac));
  // The chord stabs go through a low-pass, which only the filter example moves.
  const stabs = ac.createBiquadFilter();
  stabs.type = 'lowpass';
  stabs.Q.value = 1.5;
  // Exponential, so the filter opens evenly in pitch, as a cutoff knob turned by hand sounds.
  stabs.frequency.setValueAtTime(kind === 'filter' ? 260 : 18000, start);
  if (kind === 'filter') stabs.frequency.exponentialRampToValueAtTime(14000, drop);
  stabs.connect(bus);
  const current: Run = { kind, ac, bus, sources: [], start, bar };
  run = current;

  if (kind === 'riser') {
    // Noise through a band-pass that climbs, getting louder, cut just before the drop.
    const noise = ac.createBufferSource();
    noise.buffer = noiseLoop(ac);
    noise.loop = true;
    const bp = ac.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 1.5;
    bp.frequency.setValueAtTime(300, start);
    bp.frequency.exponentialRampToValueAtTime(9000, drop);
    const env = ac.createGain();
    env.gain.setValueAtTime(0.0001, start);
    env.gain.exponentialRampToValueAtTime(0.45, drop - 0.1);
    env.gain.linearRampToValueAtTime(0, drop - 0.04);
    noise.connect(bp).connect(env).connect(bus);
    noise.start(start);
    noise.stop(drop);
    current.sources.push(noise);
  }

  for (const e of tensionEvents(kind)) {
    const t = start + e.at * bar;
    const dur = (e.len ?? 0.1) * bar;
    switch (e.voice) {
      case 'kick':
        kick(ac, t, e.vol, bus);
        break;
      case 'hat':
        noiseHit(ac, t, 'highpass', 7000, 0.05, e.vol, bus);
        break;
      case 'snare':
        // The roll's `len` is already in seconds.
        noiseHit(ac, t, 'bandpass', e.freq ?? 1800, e.len ?? 0.08, e.vol, bus);
        break;
      case 'stab':
        chordStab(ac, t, TENSION_CHORD, dur, e.vol, stabs);
        break;
      case 'bass':
        synthNote(
          ac,
          t,
          BASS,
          dur,
          { wave: 'sawtooth', filter: 'lowpass', cutoff: 500, q: 2, vol: e.vol },
          bus,
        );
        break;
      case 'lead':
        synthNote(
          ac,
          t,
          e.midi ?? 69,
          dur,
          { wave: 'square', filter: 'lowpass', cutoff: 2600, q: 1, vol: e.vol },
          bus,
        );
        break;
    }
  }

  endTimer = setTimeout(
    () => {
      endTimer = null;
      if (run === current) stopTensionDemo();
    },
    // Milliseconds: the lead-in and the example, plus 250 ms for the last tail.
    (0.08 + TENSION_BARS * bar) * 1000 + 250,
  );
  emit();
}

/** Start an example, or stop it if it is the one playing. */
export function toggleTensionDemo(kind: TensionKind): void {
  if (run?.kind === kind) stopTensionDemo();
  else startTensionDemo(kind);
}

/** The example that is playing, or null. Stable between changes, for useSyncExternalStore. */
export const tensionDemoKind = (): TensionKind | null => run?.kind ?? null;

/** Subscribe to start and stop, for useSyncExternalStore. Returns the unsubscribe function. */
export function subscribeTensionDemo(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
