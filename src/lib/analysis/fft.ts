/**
 * @file src/lib/analysis/fft.ts
 * @author Asifur Rahman
 * @description A small radix-2 FFT and the windowed power spectrum built on it.
 *
 * Pure maths on typed arrays, so it runs in a Web Worker and in Node tests.
 */

/** Precomputed tables for one FFT size: the bit-reversal order and the twiddle factors. */
interface Plan {
  rev: Uint32Array;
  cos: Float64Array;
  sin: Float64Array;
}

// Cached by size: the analysis runs thousands of FFTs of the same length.
const plans = new Map<number, Plan>();

// A power of two has a single bit set, so clearing the lowest set bit leaves 0.
const isPowerOfTwo = (n: number): boolean => n > 0 && (n & (n - 1)) === 0;

/** The smallest power of two that is at least `n`. */
export const nextPowerOfTwo = (n: number): number => 2 ** Math.ceil(Math.log2(Math.max(1, n)));

function plan(n: number): Plan {
  const cached = plans.get(n);
  if (cached) return cached;
  const bits = Math.round(Math.log2(n));
  const rev = new Uint32Array(n);
  for (let i = 0; i < n; i++) {
    let r = 0;
    for (let b = 0; b < bits; b++) r |= ((i >> b) & 1) << (bits - 1 - b);
    rev[i] = r;
  }
  const cos = new Float64Array(n / 2);
  const sin = new Float64Array(n / 2);
  for (let k = 0; k < n / 2; k++) {
    cos[k] = Math.cos((2 * Math.PI * k) / n);
    sin[k] = Math.sin((2 * Math.PI * k) / n);
  }
  const p = { rev, cos, sin };
  plans.set(n, p);
  return p;
}

/** In-place forward FFT (e^-iωt) of a complex signal. The length must be a power of two. */
export function fft(re: Float64Array, im: Float64Array): void {
  const n = re.length;
  if (!isPowerOfTwo(n) || im.length !== n) throw new Error(`FFT size must be a power of two`);
  const { rev, cos, sin } = plan(n);
  // Reorder into bit-reversed index order, so the butterflies below can work in place.
  for (let i = 0; i < n; i++) {
    const j = rev[i]!;
    if (j > i) {
      const tr = re[i]!;
      re[i] = re[j]!;
      re[j] = tr;
      const ti = im[i]!;
      im[i] = im[j]!;
      im[j] = ti;
    }
  }
  // Butterfly passes: merge pairs of size/2 transforms into transforms of `size`.
  for (let size = 2; size <= n; size <<= 1) {
    const half = size >> 1;
    const step = n / size;
    for (let start = 0; start < n; start += size) {
      for (let j = 0, k = 0; j < half; j++, k += step) {
        const a = start + j;
        const b = a + half;
        const c = cos[k]!;
        const s = sin[k]!;
        const br = re[b]!;
        const bi = im[b]!;
        // t = x[b] · e^(-2πik/n): a complex multiply by the conjugate twiddle (c - is).
        const tr = br * c + bi * s;
        const ti = bi * c - br * s;
        const ar = re[a]!;
        const ai = im[a]!;
        re[b] = ar - tr;
        im[b] = ai - ti;
        re[a] = ar + tr;
        im[a] = ai + ti;
      }
    }
  }
}

/**
 * A periodic Hann window, the usual choice for spectral analysis. Periodic (divide by n, not
 * n - 1) is the form meant for FFT frames.
 */
export function hann(n: number): Float64Array {
  const w = new Float64Array(n);
  for (let i = 0; i < n; i++) w[i] = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / n);
  return w;
}

/**
 * Reuses buffers to turn one frame of a signal into a power spectrum (n/2 + 1 bins).
 * Scaled so a sine that sits on a bin reads its mean square there (0.5 at full scale).
 */
export class PowerSpectrum {
  readonly size: number;
  readonly bins: number;
  private readonly win: Float64Array;
  private readonly re: Float64Array;
  private readonly im: Float64Array;
  private readonly scale: number;
  readonly power: Float64Array;

  /** `size` is the frame length in samples; it must be a power of two. */
  constructor(size: number) {
    if (!isPowerOfTwo(size)) throw new Error('FFT size must be a power of two');
    this.size = size;
    this.bins = size / 2 + 1;
    this.win = hann(size);
    this.re = new Float64Array(size);
    this.im = new Float64Array(size);
    this.power = new Float64Array(this.bins);
    let sum = 0;
    for (let i = 0; i < size; i++) sum += this.win[i]!;
    // Amplitude of a sine = 2|X| / sum(w), so power = (2|X| / sum(w))² / 2.
    this.scale = 2 / (sum * sum);
  }

  /** Computes the spectrum of `signal` from `start`; samples past the end count as silence. */
  compute(signal: Float32Array, start: number): Float64Array {
    const { size, win, re, im, power, scale } = this;
    const end = Math.min(signal.length - start, size);
    for (let i = 0; i < size; i++) {
      re[i] = i < end ? signal[start + i]! * win[i]! : 0;
      im[i] = 0;
    }
    fft(re, im);
    // A real signal's spectrum is symmetric, so bins 0 to n/2 hold everything.
    for (let k = 0; k < this.bins; k++) {
      const r = re[k]!;
      const m = im[k]!;
      power[k] = (r * r + m * m) * scale;
    }
    return power;
  }
}
