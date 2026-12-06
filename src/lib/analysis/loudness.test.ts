/**
 * @file src/lib/analysis/loudness.test.ts
 * @author Asifur Rahman
 * @description Unit tests for `loudness`: the K-weighting coefficients, the BS.1770
 * reference readings for sines, mono handling, both gates, silence, true peak and loudness
 * range.
 */
import { describe, expect, it } from 'vitest';
import { deriveKWeighting, kWeighting, measureLoudness } from './loudness';
import { sine } from './testSignals';

const silence = (seconds: number, sr: number) => new Float32Array(Math.round(seconds * sr));

describe('K-weighting', () => {
  it('re-derives the published 48 kHz coefficients', () => {
    const derived = deriveKWeighting(48000);
    const published = kWeighting(48000);
    for (let s = 0; s < 2; s++) {
      for (const c of ['b0', 'b1', 'b2', 'a1', 'a2'] as const) {
        expect(derived[s]![c]).toBeCloseTo(published[s]![c], 6);
      }
    }
  });
});

describe('integrated loudness (BS.1770-4)', () => {
  it('reads a full-scale 997 Hz sine in one channel as -3.01 LUFS', () => {
    for (const sr of [48000, 44100]) {
      const l = measureLoudness([sine(997, 10, sr), silence(10, sr)], sr);
      expect(Math.abs(l.integrated - -3.01)).toBeLessThan(0.2);
    }
  });

  it('reads a -20 dBFS sine in one channel as about -23 LUFS', () => {
    const sr = 48000;
    const l = measureLoudness([sine(997, 10, sr, 0.1), silence(10, sr)], sr);
    expect(Math.abs(l.integrated - -23.01)).toBeLessThan(0.2);
  });

  it('counts a mono file passed twice as two channels (+3 dB)', () => {
    const sr = 48000;
    const x = sine(997, 5, sr, 0.1);
    expect(measureLoudness([x, x], sr).integrated).toBeCloseTo(-20, 1);
  });

  it('gates out silence', () => {
    const sr = 48000;
    // 20 s of tone between 20 s of silence each side. Without gating this would read -27.8.
    const tone = sine(997, 20, sr, 0.1);
    const padded = new Float32Array(60 * sr);
    padded.set(tone, 20 * sr);
    const l = measureLoudness([padded, silence(60, sr)], sr).integrated;
    expect(Math.abs(l - -23.01)).toBeLessThan(0.2);
  });

  it('applies the relative gate to quiet passages', () => {
    const sr = 48000;
    // 10 s at -20 dBFS then 10 s at -50 dBFS: the quiet half is 30 LU down, so it is gated.
    const x = new Float32Array(20 * sr);
    x.set(sine(997, 10, sr, 0.1));
    x.set(sine(997, 10, sr, 0.1 / 31.6), 10 * sr);
    const l = measureLoudness([x, silence(20, sr)], sr);
    expect(Math.abs(l.integrated - -23.01)).toBeLessThan(0.2);
  });

  it('is -Infinity for silence', () => {
    const sr = 48000;
    expect(measureLoudness([silence(3, sr)], sr).integrated).toBe(-Infinity);
  });
});

describe('peaks and loudness range', () => {
  it('finds a true peak between samples', () => {
    const sr = 48000;
    // A sine at a quarter of the sample rate, 45° out: every sample is ±0.707, the wave peaks at 1.
    const x = sine(sr / 4, 1, sr, 1, Math.PI / 4);
    const l = measureLoudness([x], sr);
    expect(l.samplePeak).toBeCloseTo(-3.01, 1);
    expect(Math.abs(l.truePeak)).toBeLessThan(0.3);
  });

  it('measures the range between a loud and a quiet section', () => {
    const sr = 48000;
    const x = new Float32Array(40 * sr);
    x.set(sine(997, 20, sr, 0.1));
    x.set(sine(997, 20, sr, 0.1 / 3.16), 20 * sr); // 10 dB down
    const l = measureLoudness([x, silence(40, sr)], sr);
    expect(l.lra).not.toBeNull();
    expect(Math.abs(l.lra! - 10)).toBeLessThan(0.5);
  });
});
