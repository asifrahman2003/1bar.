/**
 * Pure maths for the Synths page: control curves, waveform samples, harmonics,
 * the biquad filter's frequency response, and the ADSR and LFO graphs.
 * No Web Audio here, so all of it runs in tests.
 */

export type Wave = 'sine' | 'triangle' | 'square' | 'sawtooth';
export type FilterKind = 'lowpass' | 'highpass' | 'bandpass';
export type LfoTarget = 'off' | 'vol' | 'pitch' | 'filter';

/** Everything the synth needs. Knobs are 0–100 like the sliders; `res` is 0–18 dB. */
export interface SynthParams {
  wave: Wave;
  ft: FilterKind;
  cut: number;
  res: number;
  a: number;
  d: number;
  s: number;
  r: number;
  lfo: LfoTarget;
  rate: number;
  depth: number;
  /** Octave shift: -1, 0 or 1. */
  oct: number;
}

export const DEFAULT_SYNTH: SynthParams = {
  wave: 'sawtooth',
  ft: 'lowpass',
  cut: 62,
  res: 4,
  a: 4,
  d: 34,
  s: 55,
  r: 32,
  lfo: 'off',
  rate: 38,
  depth: 50,
  oct: 0,
};

/** Peak level of one voice before the main bus. */
export const VOICE_PEAK = 0.28;
/** How long a one-shot note holds at the sustain level before it releases. */
export const ONE_SHOT_HOLD = 0.35;

/** Attack, decay and release knob (0–100) to seconds: 5 ms to about 2 s, finer at the short end. */
export const envSeconds = (v: number): number => 0.005 + Math.pow(v / 100, 2) * 2;

/** Cutoff knob (0–100) to hertz: 60 Hz to 12 kHz on a log scale. */
export const cutoffHz = (v: number): number => 60 * Math.pow(200, v / 100);

/** LFO rate knob (0–100) to hertz: 0.2 to 12 Hz. */
export const lfoHz = (v: number): number => 0.2 + (v / 100) * 11.8;

/**
 * Filter Q. Web Audio reads Q in decibels for low-pass and high-pass, and as a
 * plain ratio for band-pass, so the graph and the audio share these rules.
 */
export const filterQdB = (ft: FilterKind, res: number): number =>
  ft === 'bandpass' ? 0.7 + res / 3 : res;
export const filterQLinear = (ft: FilterKind, res: number): number =>
  ft === 'bandpass' ? 0.7 + res / 3 : Math.pow(10, res / 20);

/** One sample of a waveform at phase 0–1, in -1…1. */
export function sampleWave(type: Wave, phase: number): number {
  const ph = ((phase % 1) + 1) % 1;
  if (type === 'sine') return Math.sin(2 * Math.PI * ph);
  if (type === 'square') return ph < 0.5 ? 1 : -1;
  if (type === 'sawtooth') return 2 * ph - 1;
  return ph < 0.25 ? 4 * ph : ph < 0.75 ? 2 - 4 * ph : 4 * ph - 4;
}

const pathOf = (pts: readonly (readonly [number, number])[]): string =>
  pts.map(([x, y], i) => `${i ? 'L' : 'M'}${round(x)} ${round(y)}`).join(' ');

const round = (n: number): number => Math.round(n * 10) / 10;

/**
 * Two cycles of a waveform in a 400×120 box, centred on y = 60.
 * Sine is sampled; triangle, square and saw are drawn from their exact corners, so their
 * edges stay truly vertical at any size and the path ends without a stray edge.
 */
export function wavePoints(type: Wave): [number, number][] {
  const top = 14;
  const bottom = 106;
  if (type === 'sine') {
    const pts: [number, number][] = [];
    for (let i = 0; i <= 200; i++) pts.push([i * 2, 60 - 46 * Math.sin((2 * Math.PI * i) / 100)]);
    return pts;
  }
  const pts: [number, number][] = [];
  for (const x of [0, 200]) {
    if (type === 'square') {
      pts.push([x, top], [x + 100, top], [x + 100, bottom], [x + 200, bottom]);
    } else if (type === 'sawtooth') {
      pts.push([x, bottom], [x + 200, top]);
    } else {
      if (x === 0) pts.push([0, 60]);
      pts.push([x + 50, top], [x + 150, bottom], [x + 200, 60]);
    }
  }
  return pts;
}
export const wavePath = (type: Wave): string => pathOf(wavePoints(type));

/** Relative level of harmonics 1…n for each waveform (fundamental = 1). */
export function harmonics(type: Wave, n = 12): number[] {
  const out: number[] = [];
  for (let k = 1; k <= n; k++) {
    const odd = k % 2 === 1;
    if (type === 'sine') out.push(k === 1 ? 1 : 0);
    else if (type === 'sawtooth') out.push(1 / k);
    else if (type === 'square') out.push(odd ? 1 / k : 0);
    else out.push(odd ? 1 / (k * k) : 0);
  }
  return out;
}

/**
 * Magnitude of the Web Audio biquad (Audio EQ Cookbook) at frequency `f`.
 * Matches BiquadFilterNode for lowpass, highpass and bandpass.
 */
export function biquadMagnitude(
  ft: FilterKind,
  cutHz: number,
  q: number,
  f: number,
  sampleRate = 44100,
): number {
  const w0 = (2 * Math.PI * cutHz) / sampleRate;
  const cs = Math.cos(w0);
  const al = Math.sin(w0) / (2 * q);
  let b0: number;
  let b1: number;
  let b2: number;
  if (ft === 'lowpass') {
    b0 = (1 - cs) / 2;
    b1 = 1 - cs;
    b2 = b0;
  } else if (ft === 'highpass') {
    b0 = (1 + cs) / 2;
    b1 = -(1 + cs);
    b2 = b0;
  } else {
    b0 = al;
    b1 = 0;
    b2 = -al;
  }
  const a0 = 1 + al;
  const a1 = -2 * cs;
  const a2 = 1 - al;
  const w = (2 * Math.PI * Math.min(f, sampleRate / 2 - 1)) / sampleRate;
  const c1 = Math.cos(w);
  const c2 = Math.cos(2 * w);
  const num = b0 * b0 + b1 * b1 + b2 * b2 + 2 * (b0 * b1 + b1 * b2) * c1 + 2 * b0 * b2 * c2;
  const den = a0 * a0 + a1 * a1 + a2 * a2 + 2 * (a0 * a1 + a1 * a2) * c1 + 2 * a0 * a2 * c2;
  return Math.sqrt(Math.max(num, 0) / Math.max(den, 1e-12));
}

/** The synth's filter magnitude at `f`, from its knobs. */
export const filterMagnitude = (p: Pick<SynthParams, 'ft' | 'cut' | 'res'>, f: number): number =>
  biquadMagnitude(p.ft, cutoffHz(p.cut), filterQLinear(p.ft, p.res), f);

/** Lowest and highest frequency on the graphs. */
export const F_MIN = 20;
export const F_MAX = 20000;

/** Position of `f` on a log axis from 20 Hz (0) to 20 kHz (1). */
export const logPosition = (f: number, lo = F_MIN, hi = F_MAX): number =>
  Math.log(f / lo) / Math.log(hi / lo);

/** The y position of 0 dB on the filter graph. */
export const FILTER_ZERO_DB_Y = 37.5;

/** Filter response from 20 Hz to 20 kHz in a 400×120 box: +18 dB at the top, -42 dB at the bottom. */
export function filterPoints(p: Pick<SynthParams, 'ft' | 'cut' | 'res'>): [number, number][] {
  const pts: [number, number][] = [];
  for (let i = 0; i <= 100; i++) {
    const f = F_MIN * Math.pow(F_MAX / F_MIN, i / 100);
    const db = 20 * Math.log10(Math.max(filterMagnitude(p, f), 1e-6));
    pts.push([i * 4, Math.max(4, Math.min(118, 6 + ((18 - db) / 60) * 105))]);
  }
  return pts;
}
export const filterPath = (p: Pick<SynthParams, 'ft' | 'cut' | 'res'>): string =>
  pathOf(filterPoints(p));

/** The MIDI note the harmonics graph is drawn for: MIDI 48 (C2 in Live), shifted by octave. */
export const HARMONICS_BASE_MIDI = 48;

/** Harmonic levels (0–1) after the filter, for the note the harmonics graph uses. */
export function filteredHarmonics(
  p: Pick<SynthParams, 'wave' | 'oct' | 'ft' | 'cut' | 'res'>,
  n = 12,
): number[] {
  const f0 = 440 * Math.pow(2, (HARMONICS_BASE_MIDI + 12 * p.oct - 69) / 12);
  return harmonics(p.wave, n).map((a, i) => Math.min(1, a * filterMagnitude(p, f0 * (i + 1))));
}

/** ADSR outline in a 400×120 box. Sustain is drawn as a fixed hold. */
export function adsrPoints(p: Pick<SynthParams, 'a' | 'd' | 's' | 'r'>): [number, number][] {
  const at = envSeconds(p.a);
  const dt = envSeconds(p.d);
  const rt = envSeconds(p.r);
  const k = 380 / (at + dt + ONE_SHOT_HOLD + rt);
  const sy = 14 + (1 - p.s / 100) * 96;
  const x1 = 10 + at * k;
  const x2 = x1 + dt * k;
  const x3 = x2 + ONE_SHOT_HOLD * k;
  return [
    [10, 110],
    [x1, 14],
    [x2, sy],
    [x3, sy],
    [390, 110],
  ];
}
export const adsrPath = (p: Pick<SynthParams, 'a' | 'd' | 's' | 'r'>): string =>
  pathOf(adsrPoints(p));

/**
 * Envelope level (0–1) `t` seconds after the note starts, while the key is held.
 * Used to release from the right level, whenever the key comes up.
 */
export function envelopeLevel(t: number, attack: number, decay: number, sustain: number): number {
  if (t <= 0) return 0;
  if (t < attack) return t / attack;
  if (t < attack + decay) return 1 - ((t - attack) / decay) * (1 - sustain);
  return sustain;
}

/** Two seconds of the LFO (a sine) in a 400×120 box. Flat when the LFO is off. */
export function lfoPoints(p: Pick<SynthParams, 'lfo' | 'rate' | 'depth'>): [number, number][] {
  const hz = lfoHz(p.rate);
  const amt = p.lfo === 'off' ? 0 : p.depth / 100;
  const pts: [number, number][] = [];
  for (let j = 0; j <= 200; j++)
    pts.push([j * 2, 60 - 46 * amt * Math.sin((2 * Math.PI * hz * 2 * j) / 200)]);
  return pts;
}
export const lfoPath = (p: Pick<SynthParams, 'lfo' | 'rate' | 'depth'>): string =>
  pathOf(lfoPoints(p));

/** "8 ms" or "1.25 s". */
export const formatSeconds = (x: number): string =>
  x < 1 ? `${Math.round(x * 1000)} ms` : `${x.toFixed(2)} s`;

/** "450 Hz" or "1.6 kHz". */
export const formatHz = (h: number): string =>
  h >= 1000 ? `${(h / 1000).toFixed(1)} kHz` : `${Math.round(h)} Hz`;
