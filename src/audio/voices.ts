/**
 * @file src/audio/voices.ts
 * @author Asifur Rahman
 * @description Small synthesised voices: kick, snare, hats, clap, shaker, perc, chord stabs and
 * single synth notes.
 *
 * Everything is built from oscillators and filtered noise, so the site needs no audio files.
 */
import { midiToFreq } from '@/theory/notes';
import type { DrumRow } from '@/content/drumPatterns';

/** A drum voice: play one hit at `t` at `velocity` (0–1) into `dest`. */
export type DrumVoice = (
  ac: BaseAudioContext,
  t: number,
  velocity: number,
  dest: AudioNode,
) => void;

/** One second of white noise per context, made once and shared by every noise voice. */
const noiseBuffers = new WeakMap<BaseAudioContext, AudioBuffer>();

function noiseBuffer(ac: BaseAudioContext): AudioBuffer {
  let b = noiseBuffers.get(ac);
  if (!b) {
    b = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const ch = b.getChannelData(0);
    for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
    noiseBuffers.set(ac, b);
  }
  return b;
}

/**
 * The recipe for each drum voice: times in seconds, frequencies in hertz. The voices below are
 * built from these, and the "what each drum is made of" drawing in My notes reads them too, so
 * the picture always matches the sound.
 */
export const DRUM_RECIPES = {
  /** A sine whose pitch falls from `from` to `to` in `sweep`, fading over `length`. */
  kick: { from: 150, to: 45, sweep: 0.12, length: 0.35 },
  /** Noise through a filter, fading over `length`. */
  snare: { filter: 'bandpass', freq: 1800, length: 0.18 },
  closedHat: { filter: 'highpass', freq: 7000, length: 0.05 },
  openHat: { filter: 'highpass', freq: 6000, length: 0.3 },
  /** `bursts` short noise bursts `gap` apart, then a tail: the whole hit lasts `length`. */
  clap: { filter: 'bandpass', freq: 1200, bursts: 3, gap: 0.011, length: 0.2 },
  /** Bright noise that swells in over `attack` before it fades, so it has no click. */
  shaker: { filter: 'bandpass', freq: 6500, attack: 0.012, length: 0.08 },
  /** A sine whose pitch falls from `from` to `to` in `sweep`: a conga-like hit. */
  perc: { from: 520, to: 300, sweep: 0.04, length: 0.16 },
} as const;

/** Sine kick with a fast pitch drop. */
export function kick(ac: BaseAudioContext, t: number, velocity: number, dest: AudioNode): void {
  if (velocity <= 0) return;
  const o = ac.createOscillator();
  const g = ac.createGain();
  const k = DRUM_RECIPES.kick;
  o.frequency.setValueAtTime(k.from, t);
  o.frequency.exponentialRampToValueAtTime(k.to, t + k.sweep);
  g.gain.setValueAtTime(0.9 * velocity, t);
  // Exponential decay sounds natural; it ends at 0.001 (-60 dB) because it cannot reach 0.
  g.gain.exponentialRampToValueAtTime(0.001, t + k.length);
  o.connect(g).connect(dest);
  o.start(t);
  o.stop(t + k.length + 0.05);
}

/** Filtered noise burst: snares and hats. */
export function noiseHit(
  ac: BaseAudioContext,
  t: number,
  type: BiquadFilterType,
  freq: number,
  dur: number,
  vol: number,
  dest: AudioNode,
): void {
  if (vol <= 0) return;
  const s = ac.createBufferSource();
  const f = ac.createBiquadFilter();
  const g = ac.createGain();
  s.buffer = noiseBuffer(ac);
  f.type = type;
  f.frequency.value = freq;
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  s.connect(f).connect(g).connect(dest);
  s.start(t);
  s.stop(t + dur + 0.02);
}

const { snare: SNARE, closedHat: CLOSED, openHat: OPEN } = DRUM_RECIPES;
/** Snare, closed hat and open hat: noise hits shaped by their recipes. */
export const snare = (ac: BaseAudioContext, t: number, v: number, d: AudioNode) =>
  noiseHit(ac, t, SNARE.filter, SNARE.freq, SNARE.length, 0.6 * v, d);
export const closedHat = (ac: BaseAudioContext, t: number, v: number, d: AudioNode) =>
  noiseHit(ac, t, CLOSED.filter, CLOSED.freq, CLOSED.length, 0.4 * v, d);
export const openHat = (ac: BaseAudioContext, t: number, v: number, d: AudioNode) =>
  noiseHit(ac, t, OPEN.filter, OPEN.freq, OPEN.length, 0.4 * v, d);

/**
 * Hand clap: a few noise bursts a few milliseconds apart (several hands landing), then a
 * short tail. One noise source; the gain envelope makes the bursts.
 */
export function clap(ac: BaseAudioContext, t: number, velocity: number, dest: AudioNode): void {
  if (velocity <= 0) return;
  const c = DRUM_RECIPES.clap;
  const vol = 0.6 * velocity;
  const s = ac.createBufferSource();
  const f = ac.createBiquadFilter();
  const g = ac.createGain();
  s.buffer = noiseBuffer(ac);
  f.type = c.filter;
  f.frequency.value = c.freq;
  f.Q.value = 1.2;
  // Each burst jumps to full level and drops fast; the last one is left to ring out.
  for (let i = 0; i < c.bursts; i++) {
    const at = t + i * c.gap;
    g.gain.setValueAtTime(vol, at);
    if (i < c.bursts - 1) g.gain.exponentialRampToValueAtTime(vol * 0.15, at + c.gap * 0.9);
  }
  g.gain.exponentialRampToValueAtTime(0.001, t + c.length);
  s.connect(f).connect(g).connect(dest);
  s.start(t);
  s.stop(t + c.length + 0.02);
}

/** Shaker: bright noise with a soft attack, so it brushes in where a hat would tick. */
export function shaker(ac: BaseAudioContext, t: number, velocity: number, dest: AudioNode): void {
  if (velocity <= 0) return;
  const r = DRUM_RECIPES.shaker;
  const s = ac.createBufferSource();
  const f = ac.createBiquadFilter();
  const g = ac.createGain();
  s.buffer = noiseBuffer(ac);
  f.type = r.filter;
  f.frequency.value = r.freq;
  f.Q.value = 0.9;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.32 * velocity, t + r.attack);
  g.gain.exponentialRampToValueAtTime(0.001, t + r.length);
  s.connect(f).connect(g).connect(dest);
  s.start(t);
  s.stop(t + r.length + 0.02);
}

/** Perc: a short sine with a fast pitch drop, like a conga. */
export function perc(ac: BaseAudioContext, t: number, velocity: number, dest: AudioNode): void {
  if (velocity <= 0) return;
  const p = DRUM_RECIPES.perc;
  const o = ac.createOscillator();
  const g = ac.createGain();
  o.frequency.setValueAtTime(p.from, t);
  o.frequency.exponentialRampToValueAtTime(p.to, t + p.sweep);
  g.gain.setValueAtTime(0.6 * velocity, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + p.length);
  o.connect(g).connect(dest);
  o.start(t);
  o.stop(t + p.length + 0.05);
}

/** The voice each drum-machine row plays. */
export const DRUM_VOICES: Readonly<Record<DrumRow, DrumVoice>> = {
  k: kick,
  s: snare,
  cl: clap,
  c: closedHat,
  o: openHat,
  sh: shaker,
  pc: perc,
};

/** A soft sawtooth chord with a closing low-pass, used for every chord preview. */
export function chordStab(
  ac: BaseAudioContext,
  t: number,
  midis: readonly number[],
  dur: number,
  vol: number,
  dest: AudioNode,
): void {
  if (vol <= 0 || midis.length === 0) return;
  const out = ac.createGain();
  // Share the level between notes so a big chord is no louder than a triad.
  out.gain.value = (0.5 / Math.max(3, midis.length)) * vol;
  const lp = ac.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(2600, t);
  lp.frequency.exponentialRampToValueAtTime(700, t + dur);
  out.connect(lp).connect(dest);
  for (const m of midis) {
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = 'sawtooth';
    o.frequency.value = midiToFreq(m);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(1, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + dur + 0.05);
  }
}

/** One synth note through a filter: bass, leads and the vocal-ish part in the mixer demo. */
export function synthNote(
  ac: BaseAudioContext,
  t: number,
  midi: number,
  dur: number,
  opts: { wave: OscillatorType; filter: BiquadFilterType; cutoff: number; q: number; vol: number },
  dest: AudioNode,
): void {
  const o = ac.createOscillator();
  const f = ac.createBiquadFilter();
  const g = ac.createGain();
  o.type = opts.wave;
  o.frequency.value = midiToFreq(midi);
  f.type = opts.filter;
  f.Q.value = opts.q;
  f.frequency.setValueAtTime(opts.cutoff, t);
  // A low-pass closes over the note for a plucky shape; other filter types stay fixed.
  if (opts.filter === 'lowpass')
    f.frequency.exponentialRampToValueAtTime(Math.max(120, opts.cutoff * 0.35), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(opts.vol, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(f).connect(g).connect(dest);
  o.start(t);
  o.stop(t + dur + 0.05);
}
