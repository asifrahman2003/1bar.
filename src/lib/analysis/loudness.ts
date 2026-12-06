/**
 * @file src/lib/analysis/loudness.ts
 * @author Asifur Rahman
 * @description Loudness as ITU-R BS.1770-4 and EBU R128 define it: integrated loudness (LUFS),
 * loudness range (LRA, EBU Tech 3342), sample peak and an approximate true peak.
 *
 * Pure maths on Float32Arrays, so it runs in a Web Worker and in Node tests.
 */

/**
 * Coefficients of one biquad filter stage, normalised so a0 = 1:
 * y[n] = b0·x[n] + b1·x[n-1] + b2·x[n-2] - a1·y[n-1] - a2·y[n-2].
 */
export interface Biquad {
  b0: number;
  b1: number;
  b2: number;
  a1: number;
  a2: number;
}

/** The two K-weighting stages exactly as BS.1770-4 publishes them for 48 kHz. */
const K_48K: readonly [Biquad, Biquad] = [
  {
    b0: 1.53512485958697,
    b1: -2.69169618940638,
    b2: 1.19839281085285,
    a1: -1.69065929318241,
    a2: 0.73248077421585,
  },
  { b0: 1, b1: -2, b2: 1, a1: -1.99004745483398, a2: 0.99007225036621 },
];

/**
 * K-weighting for any sample rate: a high shelf (+4 dB above about 1.7 kHz, the head)
 * then the RLB high-pass (about 38 Hz). At 48 kHz the published coefficients are used;
 * at other rates the same analogue prototypes are re-derived with the bilinear transform.
 */
export function kWeighting(sampleRate: number): readonly [Biquad, Biquad] {
  return sampleRate === 48000 ? K_48K : deriveKWeighting(sampleRate);
}

/**
 * The K-weighting stages derived for `sampleRate`, from the analogue prototypes that
 * reproduce the published 48 kHz coefficients (the method libebur128 uses).
 */
export function deriveKWeighting(sampleRate: number): [Biquad, Biquad] {
  // Shelf: +4 dB above about 1.7 kHz.
  const f0 = 1681.974450955533;
  const G = 3.999843853973347;
  const Q = 0.7071752369554196;
  // Bilinear transform with the cutoff pre-warped, so it lands on the same frequency.
  const K = Math.tan((Math.PI * f0) / sampleRate);
  const Vh = Math.pow(10, G / 20);
  const Vb = Math.pow(Vh, 0.4996667741545416);
  const a0 = 1 + K / Q + K * K;
  const shelf: Biquad = {
    b0: (Vh + (Vb * K) / Q + K * K) / a0,
    b1: (2 * (K * K - Vh)) / a0,
    b2: (Vh - (Vb * K) / Q + K * K) / a0,
    a1: (2 * (K * K - 1)) / a0,
    a2: (1 - K / Q + K * K) / a0,
  };
  // RLB high-pass at about 38 Hz, numerator 1, −2, 1 like the published stage.
  const f1 = 38.13547087602444;
  const Q1 = 0.5003270373238773;
  const K1 = Math.tan((Math.PI * f1) / sampleRate);
  const h0 = 1 + K1 / Q1 + K1 * K1;
  const hp: Biquad = {
    b0: 1,
    b1: -2,
    b2: 1,
    a1: (2 * (K1 * K1 - 1)) / h0,
    a2: (1 - K1 / Q1 + K1 * K1) / h0,
  };
  return [shelf, hp];
}

/** What `measureLoudness` reports. */
export interface LoudnessResult {
  /** Integrated loudness in LUFS; -Infinity when everything is below the -70 LUFS gate. */
  integrated: number;
  /** Loudness range in LU (EBU Tech 3342), or null when the track is too short (under 3 s). */
  lra: number | null;
  /** Loudest short-term (3 s) loudness in LUFS. */
  shortTermMax: number;
  /** Highest sample in dBFS. */
  samplePeak: number;
  /** Approximate true peak in dBTP, from 4× oversampling. */
  truePeak: number;
}

/** Sum of squared K-weighted samples in each 100 ms step, for one channel. */
function kWeightedSubBlocks(x: Float32Array, sampleRate: number, step: number): Float64Array {
  const [s1, s2] = kWeighting(sampleRate);
  const n = Math.floor(x.length / step);
  const out = new Float64Array(n);
  // Direct form I, in float64. The filter state carries across sub-blocks, so the whole
  // channel is filtered as one signal.
  let x1 = 0;
  let x2 = 0;
  let y1 = 0;
  let y2 = 0;
  let z1 = 0;
  let z2 = 0;
  for (let j = 0; j < n; j++) {
    let acc = 0;
    const end = (j + 1) * step;
    for (let i = j * step; i < end; i++) {
      const v = x[i]!;
      const y = s1.b0 * v + s1.b1 * x1 + s1.b2 * x2 - s1.a1 * y1 - s1.a2 * y2;
      x2 = x1;
      x1 = v;
      const z = s2.b0 * y + s2.b1 * y1 + s2.b2 * y2 - s2.a1 * z1 - s2.a2 * z2;
      y2 = y1;
      y1 = y;
      z2 = z1;
      z1 = z;
      acc += z * z;
    }
    out[j] = acc;
  }
  return out;
}

/** BS.1770 loudness of a mean-square power. The -0.691 dB cancels K-weighting's gain at 1 kHz. */
const toLufs = (meanSquare: number): number => -0.691 + 10 * Math.log10(meanSquare);

/** Mean-square power of each window of `len` sub-blocks, summed over channels (all weights 1). */
function windows(subs: readonly Float64Array[], len: number, step: number): Float64Array {
  const n = Math.max(0, (subs[0]?.length ?? 0) - len + 1);
  const out = new Float64Array(n);
  for (const s of subs) {
    // A running sum: add the sub-block entering the window, drop the one leaving it.
    let run = 0;
    for (let j = 0; j < len - 1 && j < s.length; j++) run += s[j]!;
    for (let i = 0; i < n; i++) {
      run += s[i + len - 1]!;
      out[i] = out[i]! + run / (len * step);
      run -= s[i]!;
    }
  }
  return out;
}

/** Gated integrated loudness of 400 ms block powers (BS.1770-4). */
export function gatedLoudness(blocks: Float64Array): number {
  // Two gates: an absolute one at -70 LUFS drops silence, then a relative one 10 LU under
  // the loudness of what is left drops quiet passages.
  const ABS = -70;
  let sum = 0;
  let count = 0;
  for (const z of blocks) {
    if (toLufs(z) > ABS) {
      sum += z;
      count++;
    }
  }
  if (!count) return -Infinity;
  const rel = toLufs(sum / count) - 10;
  sum = 0;
  count = 0;
  for (const z of blocks) {
    const l = toLufs(z);
    if (l > ABS && l > rel) {
      sum += z;
      count++;
    }
  }
  return count ? toLufs(sum / count) : -Infinity;
}

/** Value at percentile `p` (0–100) of sorted values, with linear interpolation. */
function percentile(sorted: readonly number[], p: number): number {
  const pos = ((sorted.length - 1) * p) / 100;
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  return sorted[lo]! + (sorted[hi]! - sorted[lo]!) * (pos - lo);
}

/** Loudness range from 3 s short-term powers (EBU Tech 3342): P95 − P10 after gating. */
export function loudnessRange(shortTerm: Float64Array): number | null {
  // Same gating idea as integrated loudness, but the relative gate is 20 LU down.
  const abs = [...shortTerm].map(toLufs).filter((l) => l > -70);
  if (!abs.length) return null;
  // Average as powers (undo toLufs), not as LUFS values.
  const mean = abs.reduce((a, l) => a + Math.pow(10, (l + 0.691) / 10), 0) / abs.length;
  const rel = toLufs(mean) - 20;
  const gated = abs.filter((l) => l > rel).sort((a, b) => a - b);
  if (gated.length < 2) return 0;
  return percentile(gated, 95) - percentile(gated, 10);
}

// 4× oversampling for true peak: a windowed-sinc interpolator, 16 taps per phase. One kernel
// for each of the three points between two samples (a quarter, a half and three quarters).
const TP_TAPS = 8;
const TP_KERNELS: readonly Float64Array[] = [0.25, 0.5, 0.75].map((f) => {
  const k = new Float64Array(2 * TP_TAPS);
  for (let j = 0; j < 2 * TP_TAPS; j++) {
    const t = j - (TP_TAPS - 1) - f; // sample offset n + j - 7, evaluated at n + f
    const sinc = t === 0 ? 1 : Math.sin(Math.PI * t) / (Math.PI * t);
    // Blackman window over ±TP_TAPS samples.
    const u = (t + TP_TAPS) / (2 * TP_TAPS);
    const w = 0.42 - 0.5 * Math.cos(2 * Math.PI * u) + 0.08 * Math.cos(4 * Math.PI * u);
    k[j] = sinc * w;
  }
  return k;
});

/** Highest absolute sample. */
export function samplePeak(x: Float32Array): number {
  let p = 0;
  for (let i = 0; i < x.length; i++) {
    const v = Math.abs(x[i]!);
    if (v > p) p = v;
  }
  return p;
}

/**
 * Approximate true peak (linear): the sample peak, plus three interpolated points between
 * each pair of samples. Only pairs within 6 dB of the sample peak are interpolated, since
 * real inter-sample overs sit next to loud samples; that keeps 15-minute tracks fast.
 */
export function truePeak(x: Float32Array, peak = samplePeak(x)): number {
  let best = peak;
  // 0.5 in linear amplitude is -6 dB.
  const floor = peak * 0.5;
  const last = x.length - 1;
  for (let n = 0; n < last; n++) {
    if (Math.abs(x[n]!) < floor && Math.abs(x[n + 1]!) < floor) continue;
    for (const k of TP_KERNELS) {
      let acc = 0;
      for (let j = 0; j < 2 * TP_TAPS; j++) {
        const i = n + j - (TP_TAPS - 1);
        if (i >= 0 && i <= last) acc += x[i]! * k[j]!;
      }
      const v = Math.abs(acc);
      if (v > best) best = v;
    }
  }
  return best;
}

/** Linear amplitude to dB (dBFS when 1 is full scale). Silence is -Infinity. */
export const toDb = (linear: number): number =>
  linear > 0 ? 20 * Math.log10(linear) : Number.NEGATIVE_INFINITY;

/**
 * Integrated loudness, loudness range and peaks of one to two channels. Pass a mono file
 * twice to measure it as it plays in Live, on both speakers. `onProgress` gets 0–1.
 */
export function measureLoudness(
  channels: readonly Float32Array[],
  sampleRate: number,
  onProgress?: (fraction: number) => void,
): LoudnessResult {
  const chans = channels.slice(0, 2);
  // 100 ms sub-blocks: 4 make a 400 ms momentary block (75% overlap), 30 a 3 s short-term one.
  const step = Math.round(sampleRate * 0.1);
  const subs: Float64Array[] = [];
  let sp = 0;
  let tp = 0;
  chans.forEach((x, c) => {
    subs.push(kWeightedSubBlocks(x, sampleRate, step));
    onProgress?.((c + 0.5) / chans.length);
    const p = samplePeak(x);
    sp = Math.max(sp, p);
    tp = Math.max(tp, truePeak(x, p));
    onProgress?.((c + 1) / chans.length);
  });
  const blocks = windows(subs, 4, step);
  const short = windows(subs, 30, step);
  let stMax = -Infinity;
  for (const z of short) stMax = Math.max(stMax, toLufs(z));
  return {
    integrated: gatedLoudness(blocks),
    lra: short.length ? loudnessRange(short) : null,
    shortTermMax: stMax,
    samplePeak: toDb(sp),
    truePeak: toDb(tp),
  };
}
