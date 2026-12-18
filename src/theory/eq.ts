/**
 * @file src/theory/eq.ts
 * @author Asifur Rahman
 * @description Real filter maths for the EQ drawings: the magnitude response of the standard biquad
 * filters from Robert Bristow-Johnson's "Audio EQ Cookbook", the formulas most digital EQs start
 * from. A band is one biquad, or four in a row for the 48 dB per octave cuts, and an EQ's curve is
 * the sum of its bands in dB.
 *
 * These are the textbook filters, not Ableton's code: EQ Eight's curves will be close, not
 * identical. Good enough to draw what a setting really does.
 *
 * Also here: how the note writes hertz, dB and the filter types, so a drawing that runs in the
 * browser can label itself without loading the note's content data.
 */

/** The six cookbook shapes. */
export type BiquadShape = 'peaking' | 'lowshelf' | 'highshelf' | 'highpass' | 'lowpass' | 'notch';

/** A biquad's coefficients: y = (b0·x + b1·x₁ + b2·x₂ − a1·y₁ − a2·y₂) / a0. */
export interface Biquad {
  b0: number;
  b1: number;
  b2: number;
  a0: number;
  a1: number;
  a2: number;
}

/** Q of a 12 dB per octave filter with the flattest passband (Butterworth): 1/√2, about 0.71. */
export const FLAT_Q = Math.SQRT1_2;

/**
 * The drawings' sample rate. 96 kHz is a 48 kHz Set with 2× oversampling, so shapes near
 * 20 kHz are not squeezed against half the sample rate.
 */
export const EQ_SAMPLE_RATE = 96000;

/**
 * Cookbook coefficients for one filter. `q` is the width of a peak or notch (higher is
 * narrower), the resonance of a high-pass or low-pass (above 0.71 it peaks at the cutoff) and
 * the steepness of a shelf. `gainDb` only matters for peaks and shelves.
 */
export function biquad(
  shape: BiquadShape,
  freq: number,
  sampleRate: number,
  q = FLAT_Q,
  gainDb = 0,
): Biquad {
  const w0 = (2 * Math.PI * freq) / sampleRate;
  const cos = Math.cos(w0);
  const alpha = Math.sin(w0) / (2 * q);
  // The cookbook's A is the square root of the linear gain: a peak or shelf reaches A², gainDb.
  const A = Math.pow(10, gainDb / 40);
  const pass = { a0: 1 + alpha, a1: -2 * cos, a2: 1 - alpha };
  switch (shape) {
    case 'highpass':
      return { b0: (1 + cos) / 2, b1: -(1 + cos), b2: (1 + cos) / 2, ...pass };
    case 'lowpass':
      return { b0: (1 - cos) / 2, b1: 1 - cos, b2: (1 - cos) / 2, ...pass };
    case 'notch':
      return { b0: 1, b1: -2 * cos, b2: 1, ...pass };
    case 'peaking':
      return {
        b0: 1 + alpha * A,
        b1: -2 * cos,
        b2: 1 - alpha * A,
        a0: 1 + alpha / A,
        a1: -2 * cos,
        a2: 1 - alpha / A,
      };
    case 'lowshelf': {
      const k = 2 * Math.sqrt(A) * alpha;
      return {
        b0: A * (A + 1 - (A - 1) * cos + k),
        b1: 2 * A * (A - 1 - (A + 1) * cos),
        b2: A * (A + 1 - (A - 1) * cos - k),
        a0: A + 1 + (A - 1) * cos + k,
        a1: -2 * (A - 1 + (A + 1) * cos),
        a2: A + 1 + (A - 1) * cos - k,
      };
    }
    case 'highshelf': {
      const k = 2 * Math.sqrt(A) * alpha;
      return {
        b0: A * (A + 1 + (A - 1) * cos + k),
        b1: -2 * A * (A - 1 + (A + 1) * cos),
        b2: A * (A + 1 + (A - 1) * cos - k),
        a0: A + 1 - (A - 1) * cos + k,
        a1: 2 * (A - 1 - (A + 1) * cos),
        a2: A + 1 - (A - 1) * cos - k,
      };
    }
  }
}

/** The quietest level the maths reports: the bottom of a notch is silence, not minus infinity. */
const FLOOR_DB = -120;

/**
 * A biquad's gain in dB at frequency `f`. Uses sin²(ω/2), which stays accurate at 20 Hz where
 * the plain cosine form loses its digits.
 */
export function biquadDb(c: Biquad, f: number, sampleRate: number): number {
  const phi = Math.sin((Math.PI * f) / sampleRate) ** 2;
  const power = (x0: number, x1: number, x2: number) =>
    (x0 + x1 + x2) ** 2 - 4 * (x0 * x1 + 4 * x0 * x2 + x1 * x2) * phi + 16 * x0 * x2 * phi * phi;
  const num = power(c.b0, c.b1, c.b2);
  const den = power(c.a0, c.a1, c.a2);
  if (!(num > 0) || !(den > 0)) return FLOOR_DB;
  return Math.max(FLOOR_DB, 10 * Math.log10(num / den));
}

/** EQ Eight's eight filter types, top to bottom in its chooser. */
export type EqType =
  'lowcut48' | 'lowcut12' | 'lowshelf' | 'bell' | 'notch' | 'highshelf' | 'highcut12' | 'highcut48';

export interface EqBand {
  type: EqType;
  /** Hz. */
  freq: number;
  /** dB. Only bells and shelves have a gain. */
  gain?: number;
  /** Defaults to 0.71. */
  q?: number;
}

/** EQ Eight's filter types, as the "EQ in depth" note names them. */
export const EQ_TYPE_NAMES: Record<EqType, string> = {
  lowcut48: 'Low cut 48',
  lowcut12: 'Low cut 12',
  lowshelf: 'Low shelf',
  bell: 'Bell',
  notch: 'Notch',
  highshelf: 'High shelf',
  highcut12: 'High cut 12',
  highcut48: 'High cut 48',
};

/** 55 → "55 Hz", 3500 → "3.5 kHz". */
export function formatHz(hz: number): string {
  return hz >= 1000 ? `${+(hz / 1000).toFixed(2)} kHz` : `${hz} Hz`;
}

/** 3500 → "3.5k", for axes and tight labels. */
export const shortHz = (hz: number): string =>
  hz >= 1000 ? `${+(hz / 1000).toFixed(2)}k` : `${hz}`;

/** "+2.5 dB", "−4 dB", with a real minus sign. */
export function formatDb(db: number): string {
  return `${db > 0 ? '+' : db < 0 ? '−' : ''}${Math.abs(db)} dB`;
}

/** Whether a filter type has a gain: the cuts and the notch do not. */
export const hasGain = (type: EqType): boolean =>
  type === 'bell' || type === 'lowshelf' || type === 'highshelf';

/**
 * The Q of each 12 dB stage of a 48 dB per octave Butterworth filter, the flattest one. Four
 * stages in a row give 3 dB down at the cutoff and 48 dB per octave beyond it.
 */
const STEEP_STAGES = [1, 3, 5, 7].map((k) => 1 / (2 * Math.cos((k * Math.PI) / 16)));

/**
 * The biquads that make up one band. The 48 dB cuts are four 12 dB stages; the band's Q scales
 * the sharpest stage, so 0.71 is flat and more adds a resonant peak, as on the 12 dB cut. That
 * is this model's choice: Ableton does not publish how EQ Eight builds its steep filters.
 */
export function bandSections(band: EqBand, sampleRate = EQ_SAMPLE_RATE): Biquad[] {
  const q = band.q ?? FLAT_Q;
  const gain = band.gain ?? 0;
  const steep = (shape: 'highpass' | 'lowpass') =>
    STEEP_STAGES.map((stage, i) =>
      biquad(
        shape,
        band.freq,
        sampleRate,
        i === STEEP_STAGES.length - 1 ? stage * (q / FLAT_Q) : stage,
      ),
    );
  switch (band.type) {
    case 'lowcut12':
      return [biquad('highpass', band.freq, sampleRate, q)];
    case 'highcut12':
      return [biquad('lowpass', band.freq, sampleRate, q)];
    case 'lowcut48':
      return steep('highpass');
    case 'highcut48':
      return steep('lowpass');
    case 'lowshelf':
      return [biquad('lowshelf', band.freq, sampleRate, q, gain)];
    case 'highshelf':
      return [biquad('highshelf', band.freq, sampleRate, q, gain)];
    case 'bell':
      return [biquad('peaking', band.freq, sampleRate, q, gain)];
    case 'notch':
      return [biquad('notch', band.freq, sampleRate, q)];
  }
}

/** One band's gain in dB at frequency `f`. */
export function bandDb(band: EqBand, f: number, sampleRate = EQ_SAMPLE_RATE): number {
  let db = 0;
  for (const section of bandSections(band, sampleRate)) db += biquadDb(section, f, sampleRate);
  return Math.max(FLOOR_DB, db);
}

/** The whole EQ's gain in dB at `f`: filters in series multiply, so their dB values add. */
export function eqDb(bands: readonly EqBand[], f: number, sampleRate = EQ_SAMPLE_RATE): number {
  let db = 0;
  for (const band of bands) db += bandDb(band, f, sampleRate);
  return Math.max(FLOOR_DB, db);
}

/**
 * How wide a bell is, in octaves, between the two points where it reaches half its gain in dB.
 * Q 1.41 is one octave; Q 0.71 is nearly two; Q 8 is about a sixth of an octave.
 */
export function bellWidthOctaves(q: number): number {
  return (2 / Math.LN2) * Math.asinh(1 / (2 * q));
}

/** EQ Eight's Scale: every gain multiplied by `percent`/100. Cuts and notches do not change. */
export function scaleBands(bands: readonly EqBand[], percent: number): EqBand[] {
  return bands.map((b) =>
    hasGain(b.type) && b.gain !== undefined ? { ...b, gain: (b.gain * percent) / 100 } : { ...b },
  );
}

/* ------------------------------------------------------------------ a sound's spectrum */

/**
 * A stylised spectrum, as an analyser would draw it. `humps` are broad areas of energy (a
 * kick's thump, a hat's sizzle); `notes` are pitched sounds, a row of harmonics above `f0` that
 * fall by `tilt` dB per octave. Levels are in dBFS.
 */
export interface SpectrumModel {
  humps?: readonly { f: number; width: number; db: number }[];
  notes?: readonly { f0: number; db: number; tilt: number; upTo?: number }[];
  /** The level under everything. Defaults to -90. */
  floor?: number;
  /** How ragged the trace is, in dB. Defaults to 2. */
  rough?: number;
}

const toPower = (db: number) => Math.pow(10, db / 10);

/**
 * The model's level in dBFS at `f`. The raggedness comes from a fixed formula, so the picture is
 * the same every time it is drawn.
 */
export function spectrumDb(model: SpectrumModel, f: number): number {
  // Sounds add as power, not as dB: sum every part as power, then convert back once.
  let power = toPower(model.floor ?? -90);
  for (const h of model.humps ?? []) {
    const octaves = Math.log2(f / h.f);
    // 3 dB down half a width either side of the centre.
    power += toPower(h.db - 12 * (octaves / h.width) ** 2);
  }
  for (const n of model.notes ?? []) {
    const nearest = Math.round(f / n.f0);
    // An analyser's peaks are a fixed number of hertz wide, so they look broad in the bass.
    const width = Math.max(3, n.f0 * 0.07);
    // Only the harmonics either side of f are close enough to matter.
    for (const k of [nearest - 1, nearest, nearest + 1]) {
      if (k < 1 || k * n.f0 > (n.upTo ?? 20000)) continue;
      const level = n.db - n.tilt * Math.log2(k);
      power += toPower(level) / (1 + ((f - k * n.f0) / width) ** 2) ** 2;
    }
  }
  const x = Math.log(f);
  const rough = Math.sin(x * 41.3) * Math.cos(x * 17.9 + 1.3) + 0.6 * Math.sin(x * 143.7 + 0.4);
  return 10 * Math.log10(power) + (model.rough ?? 2) * rough;
}

/** Where a spectrum is loudest between `lo` and `hi` Hz, searched on a log axis. */
export function spectrumPeakHz(model: SpectrumModel, lo = 20, hi = 20000): number {
  let best = lo;
  let top = -Infinity;
  for (let i = 0; i <= 600; i++) {
    const f = lo * Math.pow(hi / lo, i / 600);
    const db = spectrumDb(model, f);
    if (db > top) {
      top = db;
      best = f;
    }
  }
  return best;
}

/** `count` + 1 frequencies evenly spaced on a log axis from 20 Hz to 20 kHz. */
export function logFrequencies(count: number): number[] {
  return Array.from({ length: count + 1 }, (_, i) => 20 * Math.pow(1000, i / count));
}
