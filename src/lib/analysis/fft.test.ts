/**
 * @file src/lib/analysis/fft.test.ts
 * @author Asifur Rahman
 * @description Unit tests for `fft`: a sine lands in the right bin, the FFT matches a
 * direct DFT, bad sizes are rejected, and the power spectrum is scaled to the mean square.
 */
import { describe, expect, it } from 'vitest';
import { PowerSpectrum, fft, nextPowerOfTwo } from './fft';
import { sine } from './testSignals';

const argmax = (x: ArrayLike<number>) => {
  let best = 0;
  for (let i = 1; i < x.length; i++) if (x[i]! > x[best]!) best = i;
  return best;
};

describe('fft', () => {
  it('puts a sine in the right bin', () => {
    const n = 1024;
    const re = new Float64Array(n);
    const im = new Float64Array(n);
    for (let i = 0; i < n; i++) re[i] = Math.sin((2 * Math.PI * 100 * i) / n);
    fft(re, im);
    const mag = Array.from({ length: n / 2 }, (_, k) => Math.hypot(re[k]!, im[k]!));
    expect(argmax(mag)).toBe(100);
    expect(mag[100]).toBeCloseTo(n / 2, 6);
    expect(mag[99]).toBeLessThan(1e-6);
  });

  it('matches a direct DFT', () => {
    const n = 16;
    const x = Array.from({ length: n }, (_, i) => Math.cos(i * 0.7) + 0.3 * i);
    const re = Float64Array.from(x);
    const im = new Float64Array(n);
    fft(re, im);
    for (let k = 0; k < n; k++) {
      let r = 0;
      let m = 0;
      for (let t = 0; t < n; t++) {
        r += x[t]! * Math.cos((2 * Math.PI * k * t) / n);
        m -= x[t]! * Math.sin((2 * Math.PI * k * t) / n);
      }
      expect(re[k]).toBeCloseTo(r, 9);
      expect(im[k]).toBeCloseTo(m, 9);
    }
  });

  it('rejects sizes that are not powers of two', () => {
    expect(() => fft(new Float64Array(12), new Float64Array(12))).toThrow();
    expect(nextPowerOfTwo(960)).toBe(1024);
  });

  it('scales the power spectrum to the mean square', () => {
    const sr = 48000;
    const ps = new PowerSpectrum(8192);
    // 1 kHz is not on a bin; the peak is the nearest bin.
    const p = ps.compute(sine(1000, 1, sr), 0);
    const k = argmax(p);
    expect(k).toBe(Math.round((1000 * 8192) / sr));
    // Hann scalloping loses at most 1.42 dB.
    expect(10 * Math.log10(p[k]! / 0.5)).toBeGreaterThan(-1.5);
    expect(10 * Math.log10(p[k]! / 0.5)).toBeLessThan(0.01);
  });
});
