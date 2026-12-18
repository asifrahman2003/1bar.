/**
 * @file src/theory/eq.test.ts
 * @author Asifur Rahman
 * @description Unit tests for `theory/eq.ts`: bells, cuts, shelves and notches against known
 * cookbook values, summing bands, the biquad itself, the stylised spectra, and how hertz, dB and
 * the filter types are written.
 */

import { describe, expect, it } from 'vitest';
import {
  bandDb,
  bandSections,
  bellWidthOctaves,
  biquad,
  biquadDb,
  eqDb,
  EQ_TYPE_NAMES,
  FLAT_Q,
  formatDb,
  formatHz,
  hasGain,
  logFrequencies,
  scaleBands,
  shortHz,
  spectrumDb,
  spectrumPeakHz,
  type EqBand,
} from './eq';

const SR = 48000;
const db = (band: EqBand, f: number) => bandDb(band, f, SR);

describe('bell (peaking biquad)', () => {
  it('reads its gain at its centre and about 0 dB far away', () => {
    const bell: EqBand = { type: 'bell', freq: 1000, gain: 6, q: 1 };
    expect(db(bell, 1000)).toBeCloseTo(6, 5);
    expect(db(bell, 30)).toBeCloseTo(0, 1);
    expect(db(bell, 16000)).toBeCloseTo(0, 1);
    expect(db({ ...bell, gain: -9 }, 1000)).toBeCloseTo(-9, 5);
  });

  it('is narrower with a higher Q', () => {
    const at = (q: number) => db({ type: 'bell', freq: 1000, gain: 6, q }, 1500);
    expect(at(0.5)).toBeGreaterThan(at(1.4));
    expect(at(1.4)).toBeGreaterThan(at(8));
    expect(at(8)).toBeLessThan(0.5);
  });

  it('reaches half its gain half a width either side of the centre', () => {
    // Q 1.41 is one octave wide, so half an octave up and down reads 3 of its 6 dB.
    expect(bellWidthOctaves(Math.SQRT2)).toBeCloseTo(1, 2);
    const bell: EqBand = { type: 'bell', freq: 400, gain: 6, q: Math.SQRT2 };
    expect(db(bell, 400 * 2 ** 0.5)).toBeCloseTo(3, 1);
    expect(db(bell, 400 / 2 ** 0.5)).toBeCloseTo(3, 1);
    expect(bellWidthOctaves(FLAT_Q)).toBeCloseTo(1.9, 1);
    expect(bellWidthOctaves(8)).toBeLessThan(0.2);
  });

  it('a boost and the same cut cancel', () => {
    const up: EqBand = { type: 'bell', freq: 2500, gain: 5, q: 2 };
    for (const f of [300, 2000, 2500, 3200, 9000]) {
      expect(eqDb([up, { ...up, gain: -5 }], f, SR)).toBeCloseTo(0, 6);
    }
  });
});

describe('low cut and high cut', () => {
  it('a 12 dB low cut with Q 0.71 is 3 dB down at its frequency', () => {
    const cut: EqBand = { type: 'lowcut12', freq: 100, q: FLAT_Q };
    expect(db(cut, 100)).toBeCloseTo(-3.01, 1);
    expect(db(cut, 2000)).toBeCloseTo(0, 1);
  });

  it('falls about 12 dB for every octave below it', () => {
    const cut: EqBand = { type: 'lowcut12', freq: 400 };
    const perOctave = db(cut, 50) - db(cut, 25);
    expect(perOctave).toBeCloseTo(12, 0);
    expect(db(cut, 100) - db(cut, 50)).toBeCloseTo(12, 0);
    expect(db(cut, 100)).toBeCloseTo(-24, 0);
  });

  it('the 48 dB cut is also 3 dB down at its frequency and four times as steep', () => {
    const cut: EqBand = { type: 'lowcut48', freq: 400 };
    expect(bandSections(cut, SR)).toHaveLength(4);
    expect(db(cut, 400)).toBeCloseTo(-3.01, 1);
    expect(db(cut, 200) - db(cut, 100)).toBeCloseTo(48, 0);
    // Flat above: no bump in the passband.
    for (const f of [500, 600, 800, 3000]) expect(db(cut, f)).toBeLessThanOrEqual(0.01);
    expect(db(cut, 800)).toBeGreaterThan(-0.1);
  });

  it('a resonant low cut peaks at the cutoff', () => {
    const flat: EqBand = { type: 'lowcut12', freq: 200, q: FLAT_Q };
    const resonant: EqBand = { type: 'lowcut12', freq: 200, q: 3 };
    // At the cutoff a 12 dB filter reads 20·log10(Q).
    expect(db(resonant, 200)).toBeCloseTo(20 * Math.log10(3), 1);
    expect(db(resonant, 200)).toBeGreaterThan(db(resonant, 400));
    expect(db(resonant, 200)).toBeGreaterThan(db(resonant, 120));
    for (const f of [20, 80, 200, 500, 5000]) expect(db(flat, f)).toBeLessThanOrEqual(0.001);
    // The steep cut resonates too.
    expect(db({ type: 'lowcut48', freq: 200, q: 3 }, 200)).toBeGreaterThan(6);
  });

  it('high cuts mirror the low cuts', () => {
    const cut: EqBand = { type: 'highcut12', freq: 2000 };
    expect(db(cut, 2000)).toBeCloseTo(-3.01, 1);
    expect(db(cut, 100)).toBeCloseTo(0, 2);
    expect(db(cut, 4000) - db(cut, 8000)).toBeGreaterThan(11.5);
    const steep: EqBand = { type: 'highcut48', freq: 2000 };
    expect(db(steep, 2000)).toBeCloseTo(-3.01, 1);
    expect(db(steep, 4000)).toBeLessThan(-45);
  });
});

describe('shelves', () => {
  it('reach their gain at the far end and nothing at the other', () => {
    const low: EqBand = { type: 'lowshelf', freq: 150, gain: 6 };
    expect(db(low, 10)).toBeCloseTo(6, 1);
    expect(db(low, 8000)).toBeCloseTo(0, 1);
    const high: EqBand = { type: 'highshelf', freq: 4000, gain: -5 };
    expect(db(high, 20000)).toBeCloseTo(-5, 1);
    expect(db(high, 100)).toBeCloseTo(0, 1);
  });

  it('are half way, in dB, at their frequency', () => {
    expect(db({ type: 'lowshelf', freq: 150, gain: 6 }, 150)).toBeCloseTo(3, 1);
    expect(db({ type: 'highshelf', freq: 4000, gain: 8 }, 4000)).toBeCloseTo(4, 1);
  });
});

describe('notch', () => {
  it('removes its frequency and leaves the rest', () => {
    const notch: EqBand = { type: 'notch', freq: 1000, q: 8 };
    expect(db(notch, 1000)).toBeLessThan(-60);
    expect(db(notch, 500)).toBeGreaterThan(-0.2);
    expect(db(notch, 2000)).toBeGreaterThan(-0.2);
    // A lower Q takes a wider slice.
    expect(db({ ...notch, q: 1 }, 800)).toBeLessThan(db(notch, 800));
  });
});

describe('summing bands', () => {
  const bands: EqBand[] = [
    { type: 'lowcut12', freq: 90 },
    { type: 'bell', freq: 300, gain: -3, q: 1.2 },
    { type: 'bell', freq: 4500, gain: 2.5, q: 0.8 },
    { type: 'highshelf', freq: 11000, gain: 3 },
  ];

  it('adds the bands in dB', () => {
    for (const f of [40, 300, 1000, 4500, 12000]) {
      const sum = bands.reduce((total, b) => total + bandDb(b, f, SR), 0);
      expect(eqDb(bands, f, SR)).toBeCloseTo(sum, 9);
    }
    expect(eqDb([], 1000, SR)).toBe(0);
  });

  it('two bells on one frequency read the sum of their gains', () => {
    const bell: EqBand = { type: 'bell', freq: 700, gain: 4, q: 1 };
    expect(eqDb([bell, { ...bell, gain: -1.5, q: 5 }], 700, SR)).toBeCloseTo(2.5, 5);
  });

  it('Scale multiplies every gain and leaves cuts alone', () => {
    const half = scaleBands(bands, 50);
    expect(half.map((b) => b.gain)).toEqual([undefined, -1.5, 1.25, 1.5]);
    expect(eqDb(half, 300, SR)).toBeGreaterThan(eqDb(bands, 300, SR));
    expect(bandDb(half[0]!, 40, SR)).toBe(bandDb(bands[0]!, 40, SR));
    expect(hasGain('bell')).toBe(true);
    expect(hasGain('notch')).toBe(false);
    expect(hasGain('lowcut48')).toBe(false);
  });
});

describe('the biquad itself', () => {
  it('does nothing as a 0 dB peak or shelf', () => {
    for (const shape of ['peaking', 'lowshelf', 'highshelf'] as const) {
      const c = biquad(shape, 1000, SR, 1, 0);
      for (const f of [20, 1000, 20000]) expect(biquadDb(c, f, SR)).toBeCloseTo(0, 9);
    }
  });

  it('stays accurate at 20 Hz and at twice the sample rate', () => {
    // 20 Hz is five and a bit octaves under 800 Hz: about 64 dB down at 12 dB per octave.
    for (const rate of [44100, 48000, 96000]) {
      expect(bandDb({ type: 'lowcut12', freq: 800 }, 20, rate)).toBeCloseTo(-64.1, 0);
    }
    // The bottom of a notch is reported as a floor, not minus infinity.
    expect(bandDb({ type: 'notch', freq: 1000 }, 1000, SR)).toBe(-120);
  });

  it('squeezes a high bell less at a higher sample rate', () => {
    // Close to half the sample rate a digital bell narrows; oversampling eases that.
    const bell: EqBand = { type: 'bell', freq: 14000, gain: 6, q: 1 };
    expect(bandDb(bell, 20000, 96000)).toBeGreaterThan(bandDb(bell, 20000, 44100));
  });
});

describe('stylised spectra', () => {
  const kick = {
    humps: [
      { f: 55, width: 0.7, db: -8 },
      { f: 3500, width: 1.6, db: -38 },
    ],
  };

  it('are loudest where the model puts the energy', () => {
    const peak = spectrumPeakHz(kick);
    expect(peak).toBeGreaterThan(45);
    expect(peak).toBeLessThan(70);
    expect(spectrumDb(kick, 55)).toBeGreaterThan(spectrumDb(kick, 400) + 20);
    expect(spectrumDb(kick, 3500)).toBeGreaterThan(spectrumDb(kick, 15000) + 10);
  });

  it('draw a note as harmonics that fall away', () => {
    const note = { notes: [{ f0: 110, db: -10, tilt: 6 }], rough: 0 };
    expect(spectrumDb(note, 110)).toBeCloseTo(-10, 0);
    expect(spectrumDb(note, 220)).toBeCloseTo(-16, 0);
    expect(spectrumDb(note, 440)).toBeCloseTo(-22, 0);
    // Between two harmonics it dips.
    expect(spectrumDb(note, 165)).toBeLessThan(spectrumDb(note, 220) - 10);
    // Nothing below the note.
    expect(spectrumDb(note, 40)).toBeLessThan(-45);
  });

  it('are the same every time', () => {
    expect(spectrumDb(kick, 1234)).toBe(spectrumDb(kick, 1234));
  });

  it('logFrequencies spans 20 Hz to 20 kHz', () => {
    const fs = logFrequencies(3);
    expect(fs).toHaveLength(4);
    expect(fs[0]).toBeCloseTo(20);
    expect(fs[1]).toBeCloseTo(200);
    expect(fs[3]).toBeCloseTo(20000);
  });
});

describe('writing a setting', () => {
  it('writes hertz and dB the way the note does', () => {
    expect(formatHz(700)).toBe('700 Hz');
    expect(formatHz(2200)).toBe('2.2 kHz');
    expect(shortHz(14000)).toBe('14k');
    expect(formatDb(-2.8)).toBe('−2.8 dB');
    expect(formatDb(4)).toBe('+4 dB');
    // Rounding can leave a negative zero: it is still "0 dB".
    expect(formatDb(-0)).toBe('0 dB');
  });

  it('has a name for every filter type', () => {
    expect(Object.keys(EQ_TYPE_NAMES)).toHaveLength(8);
    expect(EQ_TYPE_NAMES.bell).toBe('Bell');
  });
});
