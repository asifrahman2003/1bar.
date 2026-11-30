import { describe, expect, it } from 'vitest';
import {
  DEFAULT_SYNTH,
  adsrPoints,
  biquadMagnitude,
  cutoffHz,
  envSeconds,
  envelopeLevel,
  filterPath,
  filterPoints,
  filteredHarmonics,
  formatHz,
  formatSeconds,
  harmonics,
  lfoHz,
  lfoPoints,
  logPosition,
  sampleWave,
  wavePath,
  wavePoints,
} from './synth';

const db = (m: number) => 20 * Math.log10(m);

describe('synth control curves', () => {
  it('maps knobs to seconds and hertz', () => {
    expect(envSeconds(0)).toBeCloseTo(0.005);
    expect(envSeconds(100)).toBeCloseTo(2.005);
    expect(cutoffHz(0)).toBeCloseTo(60);
    expect(cutoffHz(100)).toBeCloseTo(12000);
    expect(lfoHz(0)).toBeCloseTo(0.2);
    expect(lfoHz(100)).toBeCloseTo(12);
  });

  it('formats readouts', () => {
    expect(formatSeconds(0.008)).toBe('8 ms');
    expect(formatSeconds(1.25)).toBe('1.25 s');
    expect(formatHz(450.4)).toBe('450 Hz');
    expect(formatHz(1640)).toBe('1.6 kHz');
  });
});

describe('waveforms', () => {
  it('samples each shape at known phases', () => {
    expect(sampleWave('sine', 0.25)).toBeCloseTo(1);
    expect(sampleWave('square', 0.1)).toBe(1);
    expect(sampleWave('square', 0.6)).toBe(-1);
    expect(sampleWave('sawtooth', 0)).toBe(-1);
    expect(sampleWave('sawtooth', 0.5)).toBe(0);
    expect(sampleWave('triangle', 0.25)).toBe(1);
    expect(sampleWave('triangle', 0.75)).toBe(-1);
  });

  it('draws two cycles inside the 400×120 box', () => {
    for (const w of ['sine', 'triangle', 'square', 'sawtooth'] as const) {
      const pts = wavePoints(w);
      expect(pts[0]![0]).toBe(0);
      expect(pts.at(-1)![0]).toBe(400);
      for (const [, y] of pts) {
        expect(y).toBeGreaterThanOrEqual(14);
        expect(y).toBeLessThanOrEqual(106);
      }
    }
    expect(wavePath('sine').startsWith('M0 ')).toBe(true);
  });

  it('draws square and saw edges exactly vertical, with no stray edge at the end', () => {
    for (const w of ['square', 'sawtooth'] as const) {
      const pts = wavePoints(w);
      // The last segment is not a vertical edge.
      expect(pts.at(-1)![0]).not.toBe(pts.at(-2)![0]);
    }
    expect(wavePath('square')).toBe(
      'M0 14 L100 14 L100 106 L200 106 L200 14 L300 14 L300 106 L400 106',
    );
    expect(wavePath('sawtooth')).toBe('M0 106 L200 14 L200 106 L400 14');
    expect(wavePath('triangle')).toBe('M0 60 L50 14 L150 106 L200 60 L250 14 L350 106 L400 60');
  });

  it('gives each wave its harmonic recipe', () => {
    expect(harmonics('sine')).toEqual([1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
    expect(harmonics('sawtooth')[2]).toBeCloseTo(1 / 3);
    expect(harmonics('square')[1]).toBe(0);
    expect(harmonics('square')[2]).toBeCloseTo(1 / 3);
    expect(harmonics('triangle')[2]).toBeCloseTo(1 / 9);
  });
});

describe('biquad response', () => {
  it('low-pass passes lows and cuts highs', () => {
    expect(db(biquadMagnitude('lowpass', 1000, Math.SQRT1_2, 50))).toBeCloseTo(0, 1);
    expect(db(biquadMagnitude('lowpass', 1000, Math.SQRT1_2, 1000))).toBeCloseTo(-3, 0);
    // 12 dB per octave well above the cutoff.
    expect(db(biquadMagnitude('lowpass', 1000, Math.SQRT1_2, 8000))).toBeLessThan(-30);
  });

  it('high-pass is the mirror image', () => {
    expect(db(biquadMagnitude('highpass', 1000, Math.SQRT1_2, 10000))).toBeCloseTo(0, 0);
    expect(db(biquadMagnitude('highpass', 1000, Math.SQRT1_2, 125))).toBeLessThan(-30);
  });

  it('band-pass peaks at 0 dB at the centre', () => {
    expect(biquadMagnitude('bandpass', 1000, 2, 1000)).toBeCloseTo(1, 2);
    expect(biquadMagnitude('bandpass', 1000, 2, 100)).toBeLessThan(0.1);
  });

  it('resonance boosts the cutoff by about the resonance in dB', () => {
    const peak = db(biquadMagnitude('lowpass', 1000, Math.pow(10, 12 / 20), 1000));
    expect(peak).toBeCloseTo(12, 0);
  });

  it('draws the response inside the box and moves with the cutoff', () => {
    const low = filterPoints({ ft: 'lowpass', cut: 20, res: 0 });
    const high = filterPoints({ ft: 'lowpass', cut: 90, res: 0 });
    expect(low).toHaveLength(101);
    for (const [, y] of low) expect(y).toBeGreaterThanOrEqual(4);
    // At 2 kHz the darker setting is lower on the graph (larger y).
    expect(low[67]![1]).toBeGreaterThan(high[67]![1]);
    expect(filterPath({ ft: 'bandpass', cut: 50, res: 6 })).toMatch(/^M0 /);
  });

  it('filters the harmonics of the note', () => {
    const open = filteredHarmonics({ ...DEFAULT_SYNTH, cut: 100, res: 0 });
    const shut = filteredHarmonics({ ...DEFAULT_SYNTH, cut: 0, res: 0 });
    expect(open[0]).toBeCloseTo(1, 1);
    expect(shut[11]!).toBeLessThan(open[11]!);
  });
});

describe('envelope and LFO', () => {
  it('draws attack, decay, sustain and release in order', () => {
    const [p0, p1, p2, p3, p4] = adsrPoints({ a: 4, d: 34, s: 55, r: 32 });
    expect(p0).toEqual([10, 110]);
    expect(p1![1]).toBe(14);
    expect(p2![1]).toBeCloseTo(14 + 0.45 * 96);
    expect(p3![1]).toBe(p2![1]);
    expect(p4).toEqual([390, 110]);
    expect(p1![0]).toBeLessThan(p2![0]);
    expect(p2![0]).toBeLessThan(p3![0]);
  });

  it('knows the level at any moment while the key is held', () => {
    expect(envelopeLevel(0, 0.1, 0.2, 0.5)).toBe(0);
    expect(envelopeLevel(0.05, 0.1, 0.2, 0.5)).toBeCloseTo(0.5);
    expect(envelopeLevel(0.2, 0.1, 0.2, 0.5)).toBeCloseTo(0.75);
    expect(envelopeLevel(5, 0.1, 0.2, 0.5)).toBe(0.5);
  });

  it('flattens the LFO when it is off', () => {
    expect(lfoPoints({ lfo: 'off', rate: 50, depth: 100 }).every(([, y]) => y === 60)).toBe(true);
    const on = lfoPoints({ lfo: 'filter', rate: 50, depth: 100 });
    expect(Math.min(...on.map(([, y]) => y))).toBeLessThan(20);
  });
});

describe('frequency axis', () => {
  it('places frequencies on a log scale', () => {
    expect(logPosition(20)).toBe(0);
    expect(logPosition(20000)).toBeCloseTo(1);
    expect(logPosition(60)).toBeCloseTo(0.159, 3);
    expect(logPosition(200)).toBeCloseTo(1 / 3);
  });
});
