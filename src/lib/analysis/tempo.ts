/**
 * @file src/lib/analysis/tempo.ts
 * @author Asifur Rahman
 * @description Tempo: a spectral-flux onset envelope, its autocorrelation, and a comb over
 * 70–180 BPM that prefers 115–135 BPM (most dance music). Also finds where the beats fall.
 */
import { PowerSpectrum, nextPowerOfTwo } from './fft';

/** The tempo range searched, in BPM. */
export const BPM_MIN = 70;
export const BPM_MAX = 180;
/** The range a dance-music track most likely sits in. */
export const PREFERRED: readonly [number, number] = [115, 135];

/** The onset strength over time, sampled at `rate` frames per second. */
export interface OnsetEnvelope {
  env: Float32Array;
  /** Envelope frames per second. */
  rate: number;
}

/**
 * Spectral flux: how much the log-magnitude spectrum rises from one 10 ms frame to the
 * next, summed over bins. Peaks where notes and drums start. The slow trend is removed so
 * only the onsets remain.
 */
export function onsetEnvelope(
  mono: Float32Array,
  sampleRate: number,
  onProgress?: (fraction: number) => void,
): OnsetEnvelope {
  // A hop of 10 ms gives 100 envelope frames per second.
  const hop = Math.max(1, Math.round(sampleRate / 100));
  const size = nextPowerOfTwo(sampleRate * 0.02); // about 21 ms
  const ps = new PowerSpectrum(size);
  const count = Math.max(0, Math.floor((mono.length - size) / hop) + 1);
  const raw = new Float32Array(count);
  const prev = new Float64Array(ps.bins);
  const maxBin = Math.min(ps.bins, Math.ceil(16000 / (sampleRate / size)));
  const report = Math.max(1, Math.floor(count / 50));
  for (let f = 0; f < count; f++) {
    const p = ps.compute(mono, f * hop);
    let flux = 0;
    for (let k = 1; k < maxBin; k++) {
      // Log-compressed magnitude, so quiet onsets count as well as loud ones. Only rises count
      // (half-wave rectified): a note starting, not one fading.
      const v = Math.log1p(1000 * Math.sqrt(p[k]!));
      const d = v - prev[k]!;
      if (f > 0 && d > 0) flux += d;
      prev[k] = v;
    }
    raw[f] = flux;
    if (f % report === 0) onProgress?.(f / count);
  }
  // Subtract a 0.5 s moving average, keep what pokes above it.
  const env = new Float32Array(count);
  // 25 frames either side at 100 frames per second: a 0.5 s window.
  const half = 25;
  let run = 0;
  let lo = 0;
  let hi = -1;
  for (let i = 0; i < count; i++) {
    while (hi < Math.min(count - 1, i + half)) run += raw[++hi]!;
    while (lo < i - half) run -= raw[lo++]!;
    env[i] = Math.max(0, raw[i]! - run / (hi - lo + 1));
  }
  onProgress?.(1);
  return { env: smooth(env), rate: sampleRate / hop };
}

/** A light [1, 2, 1] blur, so onset peaks are a few frames wide. */
function smooth(x: Float32Array): Float32Array {
  const y = new Float32Array(x.length);
  for (let i = 0; i < x.length; i++) {
    y[i] = ((x[i - 1] ?? x[i]!) + 2 * x[i]! + (x[i + 1] ?? x[i]!)) / 4;
  }
  return y;
}

/** Unbiased autocorrelation for lags 0…maxLag, normalised so lag 0 is 1. */
export function autocorrelate(x: Float32Array, maxLag: number): Float64Array {
  const n = x.length;
  let mean = 0;
  for (let i = 0; i < n; i++) mean += x[i]!;
  mean /= n || 1;
  const d = new Float64Array(n);
  for (let i = 0; i < n; i++) d[i] = x[i]! - mean;
  const ac = new Float64Array(maxLag + 1);
  for (let lag = 0; lag <= maxLag && lag < n; lag++) {
    let s = 0;
    for (let i = 0; i + lag < n; i++) s += d[i]! * d[i + lag]!;
    // Divide by the number of products, not n, so long lags are not penalised (unbiased).
    ac[lag] = s / (n - lag);
  }
  const zero = ac[0]! || 1;
  for (let i = 0; i < ac.length; i++) ac[i] = ac[i]! / zero;
  return ac;
}

/** The autocorrelation at a fractional lag, linearly interpolated. */
const at = (ac: Float64Array, lag: number): number => {
  const i = Math.floor(lag);
  const a = ac[i] ?? 0;
  const b = ac[i + 1] ?? 0;
  return a + (b - a) * (lag - i);
};

/** Mean autocorrelation at the first `beats` multiples of one beat at `bpm`. */
function comb(ac: Float64Array, rate: number, bpm: number, beats: number): number {
  const period = (60 * rate) / bpm;
  let s = 0;
  let n = 0;
  for (let k = 1; k <= beats; k++) {
    const lag = k * period;
    if (lag >= ac.length - 1) break;
    s += at(ac, lag);
    n++;
  }
  return n ? s / n : 0;
}

/** 1 inside 115–135 BPM, falling off (Gaussian in octaves) outside it. */
export function tempoPrior(bpm: number): number {
  const [lo, hi] = PREFERRED;
  const oct = bpm < lo ? Math.log2(lo / bpm) : bpm > hi ? Math.log2(bpm / hi) : 0;
  // Standard deviation 0.35 octaves: a tempo an octave outside the range scores about 0.017.
  return Math.exp(-0.5 * (oct / 0.35) ** 2);
}

/** The tempo estimate. `bpm` is 0 when the track is too short to tell. */
export interface TempoResult {
  bpm: number;
  /** 0–1: how clearly the beat stands out. */
  confidence: number;
  /** Time of the first beat, in seconds. */
  firstBeat: number;
}

/** Doubling and halving, kept to one decimal, for the ×2 and ÷2 buttons. */
// × 2 then round to tenths is round(bpm × 20) / 10; ÷ 2 likewise is round(bpm × 5) / 10.
export const doubleTempo = (bpm: number): number => Math.round(bpm * 20) / 10;
export const halveTempo = (bpm: number): number => Math.round(bpm * 5) / 10;

/** Where the beats fall: the offset (in envelope frames) that lines up with the most onsets. */
export function beatPhase(env: Float32Array, period: number): number {
  let best = 0;
  let bestScore = -1;
  // Try offsets a quarter of a frame (2.5 ms) apart, sampling the envelope between frames.
  for (let phi = 0; phi < period; phi += 0.25) {
    let s = 0;
    for (let t = phi; t < env.length - 1; t += period) {
      const i = Math.floor(t);
      s += env[i]! + (env[i + 1]! - env[i]!) * (t - i);
    }
    if (s > bestScore) {
      bestScore = s;
      best = phi;
    }
  }
  return best;
}

/** Estimates the tempo from an onset envelope. */
export function estimateTempo({ env, rate }: OnsetEnvelope): TempoResult {
  const maxLag = Math.min(env.length - 2, Math.round(rate * 16)); // up to 16 s of lag
  if (maxLag < (60 * rate) / BPM_MIN) return { bpm: 0, confidence: 0, firstBeat: 0 };
  const ac = autocorrelate(env, maxLag);

  // Coarse search: 4 beats, weighted by the prior.
  let best = BPM_MIN;
  let bestScore = -Infinity;
  const raw: number[] = [];
  for (let bpm = BPM_MIN; bpm <= BPM_MAX; bpm += 0.25) {
    const s = comb(ac, rate, bpm, 4);
    raw.push(s);
    const w = s * tempoPrior(bpm);
    if (w > bestScore) {
      bestScore = w;
      best = bpm;
    }
  }

  // Fine search near it with every beat multiple that fits: long lags pin the tempo down.
  let fine = best;
  let fineScore = -Infinity;
  for (let bpm = best - 1; bpm <= best + 1; bpm += 0.01) {
    const s = comb(ac, rate, bpm, 64);
    if (s > fineScore) {
      fineScore = s;
      fine = bpm;
    }
  }

  // Dance tracks are almost always set to a whole BPM: snap when it is that close.
  const rounded = Math.round(fine);
  const bpm = Math.abs(fine - rounded) <= 0.2 ? rounded : Math.round(fine * 10) / 10;

  // Confidence: how far the winning peak stands above the typical comb score.
  const sorted = [...raw].sort((a, b) => a - b);
  const median = sorted[Math.floor(sorted.length / 2)] ?? 0;
  const top = comb(ac, rate, bpm, 4);
  const confidence = Math.max(0, Math.min(1, (top - median) / 0.4));

  const period = (60 * rate) / bpm;
  return { bpm, confidence, firstBeat: beatPhase(env, period) / rate };
}

/** A word for a tempo confidence (0–1). */
export const tempoConfidenceLabel = (c: number): 'High' | 'Medium' | 'Low' =>
  c >= 0.6 ? 'High' : c >= 0.3 ? 'Medium' : 'Low';
