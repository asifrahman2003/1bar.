/**
 * @file src/theory/engineering.ts
 * @author Asifur Rahman
 * @description The curves behind the Audio engineering notes: a compressor's transfer curve and
 * gain reduction, EQ filter shapes, saturation, delay echoes and microphone polar patterns. They
 * are textbook approximations, good enough to draw the idea correctly, not models of any one
 * device.
 */

/** Compressor output level for an input level, both in dBFS, with a hard knee. */
export function compress(inputDb: number, thresholdDb: number, ratio: number): number {
  if (inputDb <= thresholdDb) return inputDb;
  if (!Number.isFinite(ratio)) return thresholdDb;
  return thresholdDb + (inputDb - thresholdDb) / ratio;
}

/**
 * Gain reduction over time, in dB (0 or less), for a level envelope sampled every `dt` seconds.
 * The detector moves towards the target reduction at the attack speed when reducing more, and at
 * the release speed when letting go: a one-pole smoother, like most compressors.
 */
export function gainReduction(
  levelsDb: readonly number[],
  dt: number,
  thresholdDb: number,
  ratio: number,
  attack: number,
  release: number,
): number[] {
  const out: number[] = [];
  let gr = 0;
  for (const level of levelsDb) {
    const target = compress(level, thresholdDb, ratio) - level;
    const time = target < gr ? attack : release;
    gr += (target - gr) * (1 - Math.exp(-dt / time));
    out.push(gr);
  }
  return out;
}

export type EqShape = 'highpass' | 'lowshelf' | 'bell' | 'notch' | 'highshelf' | 'lowpass';

/**
 * Gain in dB at frequency `f` for an EQ band. `q` sets the width of bells and notches (higher is
 * narrower); filters use a 12 dB per octave slope, and shelves turn over just as steeply.
 */
export function eqGain(shape: EqShape, f: number, freq: number, gainDb = 0, q = 1): number {
  const octaves = Math.log2(f / freq);
  // A bell's width in octaves at about half its gain, from Q.
  const width = 1 / q;
  switch (shape) {
    // Second-order Butterworth power response, 1 / (1 + (fc/f)⁴) for the high-pass and its mirror
    // for the low-pass: 12 dB per octave past the corner.
    case 'highpass':
      return -10 * Math.log10(1 + Math.pow(freq / f, 4));
    case 'lowpass':
      return -10 * Math.log10(1 + Math.pow(f / freq, 4));
    case 'lowshelf':
      return gainDb / (1 + Math.pow(f / freq, 4));
    case 'highshelf':
      return gainDb / (1 + Math.pow(freq / f, 4));
    case 'bell':
      // A Gaussian over octaves: 2.355 turns its full width at half height into a standard
      // deviation.
      return gainDb * Math.exp(-(octaves * octaves) / (2 * (width / 2.355) ** 2));
    case 'notch':
      return -30 * Math.exp(-(octaves * octaves) / (2 * (width / 2.355) ** 2));
  }
}

export type Saturation = 'clean' | 'soft' | 'hard';

/** A saturation transfer curve, input and output from -1 to 1, with the same drive for both. */
export function saturate(kind: Saturation, x: number, drive = 2.2): number {
  if (kind === 'clean') return x;
  if (kind === 'soft') return Math.tanh(drive * x) / Math.tanh(drive);
  return Math.max(-1, Math.min(1, drive * x * 0.75));
}

/** Echo levels (0…1) of a delay: the dry hit, then each repeat lowered by the feedback. */
export function echoes(feedback: number, count: number): number[] {
  return Array.from({ length: count }, (_, i) => Math.pow(feedback, i));
}

export type NoteValue = '1/4' | '1/8' | '1/8 dotted' | '1/16' | '1/32' | '1/64';

/** Seconds per note value at a tempo: 1/4 is one beat, 1/8 half of one, 1/8 dotted three 16ths. */
export function noteSeconds(bpm: number, value: NoteValue): number {
  const beat = 60 / bpm;
  return {
    '1/4': beat,
    '1/8': beat / 2,
    '1/8 dotted': (beat * 3) / 4,
    '1/16': beat / 4,
    '1/32': beat / 8,
    '1/64': beat / 16,
  }[value];
}

export type PolarPattern = 'omni' | 'cardioid' | 'supercardioid' | 'figure-8';

/**
 * A microphone's sensitivity at an angle from its front (0 is straight ahead, in radians), 0…1.
 * First-order patterns: a mix of omni and figure-8, A + (1 - A)·cos θ. The figure-8's rear lobe
 * picks up as much as the front, with opposite polarity, so its absolute value is drawn.
 */
export function polar(pattern: PolarPattern, angle: number): number {
  const a = { omni: 1, cardioid: 0.5, supercardioid: 0.37, 'figure-8': 0 }[pattern];
  return Math.abs(a + (1 - a) * Math.cos(angle));
}

/* ------------------------------------------------------------------ phase and mics */

/** How far out of step a copy delayed by `delay` seconds is at frequency `f`, in degrees 0…360. */
export function phaseDegrees(f: number, delay: number): number {
  return (((360 * f * delay) % 360) + 360) % 360;
}

/**
 * Level in dB when a sound is mixed with a copy of itself delayed by `delay` seconds, the copy at
 * `mix` times the level (1 = as loud). Peaks where the two line up, notches halfway between:
 * a comb. The first notch is at 1 / (2 · delay).
 */
export function combGain(f: number, delay: number, mix = 1): number {
  const w = 2 * Math.PI * f * delay;
  const re = 1 + mix * Math.cos(w);
  const im = -mix * Math.sin(w);
  return 10 * Math.log10(Math.max(re * re + im * im, 1e-6));
}

/** How much quieter a source is in a mic `ratio` times further away: the inverse-square law. */
export function bleedDb(ratio: number): number {
  return -20 * Math.log10(ratio);
}

/**
 * The bass boost of a directional mic close to a source, in dB, at frequency `f` and distance
 * `distance` metres. The pressure-gradient part of the mic gains 1/(kr) in the near field; omni
 * has none, figure-8 the most. A textbook point-source model: real mics differ in the detail.
 */
export function proximityBoost(pattern: PolarPattern, f: number, distance: number): number {
  const a = { omni: 1, cardioid: 0.5, supercardioid: 0.37, 'figure-8': 0 }[pattern];
  // k·r: the wavenumber (sound travels at 343 m/s) times the distance.
  const kr = ((2 * Math.PI * f) / 343) * distance;
  return 10 * Math.log10(1 + ((1 - a) / kr) ** 2);
}

/** Left and right to mid (what both share) and side (what differs). */
export function toMidSide(left: number, right: number): { mid: number; side: number } {
  return { mid: (left + right) / 2, side: (left - right) / 2 };
}

/** Mid and side back to left and right. */
export function fromMidSide(mid: number, side: number): { left: number; right: number } {
  return { left: mid + side, right: mid - side };
}

/* ------------------------------------------------------------------ levels and the finish */

/**
 * How far a sine's real peak sits above its highest sample, in dB, when it is sampled
 * `perCycle` times a cycle starting at `phase` radians. Normalise the samples to 0 dBFS and
 * the wave between them goes this far over: the true peak.
 */
export function intersampleOver(perCycle: number, phase: number): number {
  let top = 0;
  for (let k = 0; k < perCycle; k++) {
    top = Math.max(top, Math.abs(Math.sin(phase + (2 * Math.PI * k) / perCycle)));
  }
  return -20 * Math.log10(top);
}

/** Rounds -1…1 to the nearest step of a `bits`-bit file. */
export function quantize(x: number, bits: number): number {
  // -1…1 spans 2, cut into 2^bits levels.
  const step = 2 / 2 ** bits;
  return Math.round(x / step) * step;
}

/**
 * Equal-loudness contours: the level in dB SPL that sounds as loud as a 1 kHz tone at 40 and
 * 80 phon. Values rounded from ISO 226:2003, the modern version of the Fletcher-Munson curves.
 */
export const EQUAL_LOUDNESS: Readonly<Record<40 | 80, readonly (readonly [number, number])[]>> = {
  40: [
    [20, 99.9],
    [31.5, 88.2],
    [50, 77.8],
    [80, 68.5],
    [125, 60.6],
    [200, 53.4],
    [315, 47.6],
    [500, 43.1],
    [800, 40.1],
    [1000, 40],
    [1600, 42.5],
    [2500, 36.5],
    [3150, 35.6],
    [4000, 36.7],
    [6300, 45.8],
    [8000, 51.8],
    [10000, 54.3],
    [12500, 51.5],
  ],
  80: [
    [20, 119],
    [31.5, 109.7],
    [50, 101.7],
    [80, 95.2],
    [125, 90.1],
    [200, 85.9],
    [315, 82.9],
    [500, 80.9],
    [800, 79.7],
    [1000, 80],
    [1600, 83.7],
    [2500, 77.9],
    [3150, 77.1],
    [4000, 78.3],
    [6300, 86.8],
    [8000, 91.4],
    [10000, 91.7],
    [12500, 85.4],
  ],
};
