import { midiToFreq } from '@/theory/notes';

/**
 * Small synthesised voices. Everything is built from oscillators and filtered
 * noise, so the site needs no audio files.
 */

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
  g.gain.exponentialRampToValueAtTime(0.001, t + k.length);
  o.connect(g).connect(dest);
  o.start(t);
  o.stop(t + k.length + 0.05);
}

/** Filtered noise burst: snares, claps and hats. */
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
export const snare = (ac: BaseAudioContext, t: number, v: number, d: AudioNode) =>
  noiseHit(ac, t, SNARE.filter, SNARE.freq, SNARE.length, 0.6 * v, d);
export const closedHat = (ac: BaseAudioContext, t: number, v: number, d: AudioNode) =>
  noiseHit(ac, t, CLOSED.filter, CLOSED.freq, CLOSED.length, 0.4 * v, d);
export const openHat = (ac: BaseAudioContext, t: number, v: number, d: AudioNode) =>
  noiseHit(ac, t, OPEN.filter, OPEN.freq, OPEN.length, 0.4 * v, d);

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
  if (opts.filter === 'lowpass')
    f.frequency.exponentialRampToValueAtTime(Math.max(120, opts.cutoff * 0.35), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(opts.vol, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(f).connect(g).connect(dest);
  o.start(t);
  o.stop(t + dur + 0.05);
}
