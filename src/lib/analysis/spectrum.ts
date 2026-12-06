/**
 * @file src/lib/analysis/spectrum.ts
 * @author Asifur Rahman
 * @description The long-window pass over a track: the average spectrum, the per-frame features
 * the section finder uses, and fractional-octave smoothing for the spectrum graph. Also sums
 * band levels.
 */
import { PowerSpectrum } from './fft';

/** Per-frame features from the long-window pass, one entry per hop. */
export interface FrameFeatures {
  /** Seconds between frames. */
  hop: number;
  /** Seconds each frame covers (the FFT length). */
  window: number;
  /** Mean-square level of each frame. */
  power: Float32Array;
  /** Power below 150 Hz: the kick and bass. */
  low: Float32Array;
  /** Spectral centroid in Hz (magnitude weighted, 20 Hz to 20 kHz). */
  centroid: Float32Array;
}

/** What `spectralPass` returns. */
export interface SpectralPass {
  /** Average power in each FFT bin over the whole track. */
  avgPower: Float64Array;
  /** Hz per bin. */
  binHz: number;
  frames: FrameFeatures;
}

/** Upper edge of the "low end" (kick and bass), in Hz. */
export const LOW_END_HZ = 150;

/**
 * Runs a Hann-windowed FFT over the whole signal (8192 points, 50% overlap by default),
 * averaging power per bin. `perFrame` sees each frame's power spectrum, so other analyses
 * (the chromagram) can share the work.
 */
export function spectralPass(
  mono: Float32Array,
  sampleRate: number,
  opts: {
    size?: number;
    hopSize?: number;
    perFrame?: (power: Float64Array, binHz: number) => void;
    onProgress?: (fraction: number) => void;
  } = {},
): SpectralPass {
  const size = opts.size ?? 8192;
  const hopSize = opts.hopSize ?? size / 2;
  const ps = new PowerSpectrum(size);
  const binHz = sampleRate / size;
  // Enough frames to reach the end; the last may run past it and is padded with silence.
  const count = Math.max(1, Math.ceil(Math.max(0, mono.length - size) / hopSize) + 1);
  const avg = new Float64Array(ps.bins);
  const power = new Float32Array(count);
  const low = new Float32Array(count);
  const centroid = new Float32Array(count);
  const lowBin = Math.floor(LOW_END_HZ / binHz);
  const loBin = Math.max(1, Math.ceil(20 / binHz));
  const hiBin = Math.min(ps.bins - 1, Math.floor(20000 / binHz));
  // Report progress about 50 times, not on every frame.
  const report = Math.max(1, Math.floor(count / 50));

  for (let f = 0; f < count; f++) {
    const p = ps.compute(mono, f * hopSize);
    let total = 0;
    let lowSum = 0;
    let mag = 0;
    let magF = 0;
    for (let k = 0; k < ps.bins; k++) {
      const v = p[k]!;
      avg[k] = avg[k]! + v;
      total += v;
      if (k <= lowBin) lowSum += v;
      if (k >= loBin && k <= hiBin) {
        const m = Math.sqrt(v);
        mag += m;
        magF += m * k * binHz;
      }
    }
    power[f] = total;
    low[f] = lowSum;
    centroid[f] = mag > 0 ? magF / mag : 0;
    opts.perFrame?.(p, binHz);
    if (f % report === 0) opts.onProgress?.(f / count);
  }
  for (let k = 0; k < avg.length; k++) avg[k] = avg[k]! / count;
  opts.onProgress?.(1);
  return {
    avgPower: avg,
    binHz,
    frames: { hop: hopSize / sampleRate, window: size / sampleRate, power, low, centroid },
  };
}

/** Power at frequency `f`, interpolated between bins. */
function powerAt(avg: Float64Array, binHz: number, f: number): number {
  const x = f / binHz;
  const i = Math.floor(x);
  const a = avg[i] ?? 0;
  const b = avg[i + 1] ?? a;
  return a + (b - a) * (x - i);
}

/** Log-spaced frequencies from `lo` to `hi`, `points` of them. */
export function logGrid(points: number, lo = 20, hi = 20000): number[] {
  return Array.from({ length: points }, (_, i) => lo * Math.pow(hi / lo, i / (points - 1)));
}

/**
 * Smooths an average power spectrum to 1/`fraction` octave and samples it on a log grid
 * (20 Hz to 20 kHz). Returns dB (10·log10 of power), not normalised.
 */
export function smoothSpectrum(
  avg: Float64Array,
  binHz: number,
  { points = 160, fraction = 6 }: { points?: number; fraction?: number } = {},
): { freqs: number[]; db: number[] } {
  const freqs = logGrid(points);
  // Each point averages the bins within half a band either side: f / half to f · half.
  const half = Math.pow(2, 1 / (2 * fraction));
  const db = freqs.map((f) => {
    const lo = f / half;
    const hi = f * half;
    const k0 = Math.ceil(lo / binHz);
    const k1 = Math.floor(hi / binHz);
    let sum = 0;
    let n = 0;
    for (let k = Math.max(0, k0); k <= k1 && k < avg.length; k++) {
      sum += avg[k]!;
      n++;
    }
    // Low down a sixth of an octave is narrower than one bin, so interpolate instead.
    const p = n ? sum / n : powerAt(avg, binHz, f);
    return 10 * Math.log10(Math.max(p, 1e-20));
  });
  return { freqs, db };
}

/** Total power in each band, in dB. Bands are [lo, hi) in Hz. */
export function bandLevels(
  avg: Float64Array,
  binHz: number,
  bands: readonly { lo: number; hi: number }[],
): number[] {
  return bands.map(({ lo, hi }) => {
    let sum = 0;
    for (let k = Math.max(1, Math.ceil(lo / binHz)); k * binHz < hi && k < avg.length; k++) {
      sum += avg[k]!;
    }
    return 10 * Math.log10(Math.max(sum, 1e-20));
  });
}
