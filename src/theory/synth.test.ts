/**
 * @file src/theory/synth.test.ts
 * @author Asifur Rahman
 * @description Unit tests for `theory/synth.ts`: control curves, waveforms and harmonics, the
 * biquad response, envelope and LFO, the extra controls, LFO shapes on the graph and the frequency
 * axis.
 */

import { describe, expect, it } from 'vitest';
import {
  DEFAULT_SYNTH,
  DETUNE_MIX,
  KEY_TRACK_PIVOT,
  LFO_DIVISIONS,
  SYNTH_EXTRAS_OFF,
  adsrPoints,
  detuneVoices,
  filterEnvCents,
  keyTrackCents,
  lfoDivision,
  lfoRateHz,
  subGain,
  syncedLfoHz,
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
    const lfo = { ...DEFAULT_SYNTH, rate: 50, depth: 100 };
    expect(lfoPoints({ ...lfo, lfo: 'off' }).every(([, y]) => y === 60)).toBe(true);
    const on = lfoPoints({ ...lfo, lfo: 'filter' });
    expect(Math.min(...on.map(([, y]) => y))).toBeLessThan(20);
  });
});

describe('the extra controls', () => {
  it('are all off by default', () => {
    expect(DEFAULT_SYNTH).toMatchObject(SYNTH_EXTRAS_OFF);
    expect(
      DEFAULT_SYNTH.detune + DEFAULT_SYNTH.sub + DEFAULT_SYNTH.fenv + DEFAULT_SYNTH.ktrack,
    ).toBe(0);
    expect(DEFAULT_SYNTH.shape).toBe('sine');
    expect(DEFAULT_SYNTH.sync).toBe(false);
  });

  it('detune leaves one oscillator alone at 0 and spreads two around the pitch', () => {
    expect(detuneVoices(0)).toEqual({ main: 0, copy: 0, mainGain: 1, copyGain: 0 });
    expect(detuneVoices(20)).toEqual({
      main: -10,
      copy: 10,
      mainGain: DETUNE_MIX,
      copyGain: DETUNE_MIX,
    });
    // Never wider than half a semitone.
    expect(detuneVoices(500).copy).toBe(25);
    expect(detuneVoices(-5).copyGain).toBe(0);
  });

  it('maps the sub and the envelope amount', () => {
    expect(subGain(0)).toBe(0);
    expect(subGain(50)).toBeCloseTo(0.5);
    expect(subGain(100)).toBe(1);
    expect(filterEnvCents(0)).toBe(0);
    // Half way is two octaves; all the way is four.
    expect(filterEnvCents(50)).toBe(2400);
    expect(filterEnvCents(100)).toBe(4800);
  });

  it('key tracking opens the filter for higher notes, around C2', () => {
    expect(keyTrackCents(72, 0)).toBe(0);
    expect(keyTrackCents(KEY_TRACK_PIVOT, 100)).toBe(0);
    // At 100 % an octave up moves the cutoff an octave up; at 50 %, half of that.
    expect(keyTrackCents(KEY_TRACK_PIVOT + 12, 100)).toBe(1200);
    expect(keyTrackCents(KEY_TRACK_PIVOT + 12, 50)).toBe(600);
    expect(keyTrackCents(KEY_TRACK_PIVOT - 12, 100)).toBe(-1200);
  });

  it('syncs the LFO to the tempo as a note value', () => {
    // At 120 BPM a beat is half a second: a quarter note is 2 Hz, a bar is 0.5 Hz.
    expect(syncedLfoHz(120, 1)).toBeCloseTo(2);
    expect(syncedLfoHz(120, 4)).toBeCloseTo(0.5);
    expect(LFO_DIVISIONS.map((d) => d.label)).toEqual(['1/1', '1/2', '1/4', '1/8', '1/8T', '1/16']);
    // An eighth triplet: three in a beat.
    expect(syncedLfoHz(120, lfoDivision(4).beats)).toBeCloseTo(6);
    expect(lfoDivision(99).label).toBe('1/16');
    expect(lfoDivision(-1).label).toBe('1/1');
  });

  it('uses the knob when free and the tempo when synced', () => {
    const p = { rate: 50, sync: false, div: 3 };
    expect(lfoRateHz(p, 120)).toBeCloseTo(lfoHz(50));
    expect(lfoRateHz({ ...p, sync: true }, 120)).toBeCloseTo(4);
    expect(lfoRateHz({ ...p, sync: true }, 60)).toBeCloseTo(2);
  });
});

describe('LFO shapes on the graph', () => {
  // 1/4 at 120 BPM is 2 Hz: four cycles in the graph's two seconds, 100 px each.
  const base = { ...DEFAULT_SYNTH, lfo: 'filter', depth: 100, sync: true, div: 2 } as const;
  const TOP = 14;
  const BOTTOM = 106;

  it('draws a sine by default, as before', () => {
    const pts = lfoPoints({ ...base, shape: 'sine' }, 120);
    expect(pts).toHaveLength(201);
    expect(pts[0]).toEqual([0, 60]);
    // A quarter of a cycle in, it is at the top.
    expect(pts[12]?.[1]).toBeLessThan(15.5);
  });

  it('draws a square with vertical edges, starting high', () => {
    const pts = lfoPoints({ ...base, shape: 'square' }, 120);
    expect(pts.slice(0, 4)).toEqual([
      [0, TOP],
      [50, TOP],
      [50, BOTTOM],
      [100, BOTTOM],
    ]);
    expect(new Set(pts.map(([, y]) => y))).toEqual(new Set([TOP, BOTTOM]));
  });

  it('draws a saw that rises and drops, and a triangle with straight sides', () => {
    expect(lfoPoints({ ...base, shape: 'sawtooth' }, 120).slice(0, 4)).toEqual([
      [0, 60],
      [50, TOP],
      [50, BOTTOM],
      [100, 60],
    ]);
    expect(lfoPoints({ ...base, shape: 'triangle' }, 120).slice(0, 4)).toEqual([
      [0, 60],
      [25, TOP],
      [75, BOTTOM],
      [100, 60],
    ]);
  });

  it('stays inside the box when the last cycle does not fit, and scales with depth', () => {
    for (const shape of ['triangle', 'square', 'sawtooth'] as const) {
      const pts = lfoPoints({ ...base, shape, sync: false, rate: 37 });
      expect(pts.every(([x]) => x >= 0 && x <= 400)).toBe(true);
      expect(pts[pts.length - 1]?.[0]).toBeCloseTo(400);
    }
    const half = lfoPoints({ ...base, shape: 'square', depth: 50 }, 120);
    expect(half[0]).toEqual([0, 37]);
  });

  it('draws faster when the tempo goes up', () => {
    const slow = lfoPoints({ ...base, shape: 'square' }, 60);
    const fast = lfoPoints({ ...base, shape: 'square' }, 120);
    expect(fast.length).toBeGreaterThan(slow.length);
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
