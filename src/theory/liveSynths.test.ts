/**
 * @file src/theory/liveSynths.test.ts
 * @author Asifur Rahman
 * @description Unit tests for `theory/liveSynths.ts`: two-oscillator FM, the four-shape wavetable
 * and the cycling envelope.
 */

import { describe, expect, it } from 'vitest';
import { cyclingEnvelope, fmSample, fmSidebands, tableSample } from './liveSynths';

describe('FM', () => {
  it('is a plain sine when the modulator is off', () => {
    for (const t of [0, 0.1, 0.25, 0.6]) {
      expect(fmSample(t, 2, 0)).toBeCloseTo(Math.sin(2 * Math.PI * t), 10);
    }
  });

  it('stays between -1 and 1 and repeats every cycle at a whole-number ratio', () => {
    for (const index of [1, 3, 6]) {
      for (let i = 0; i < 50; i++) {
        const t = i / 50;
        const y = fmSample(t, 2, index);
        expect(Math.abs(y)).toBeLessThanOrEqual(1);
        expect(fmSample(t + 1, 2, index)).toBeCloseTo(y, 9);
      }
    }
  });

  it('bends the wave more as the index rises', () => {
    const bend = (index: number) => {
      let sum = 0;
      for (let i = 0; i < 200; i++) {
        const t = i / 200;
        sum += Math.abs(fmSample(t, 1, index) - Math.sin(2 * Math.PI * t));
      }
      return sum;
    };
    expect(bend(1)).toBeGreaterThan(bend(0.3));
    expect(bend(0.3)).toBeGreaterThan(bend(0));
    expect(fmSidebands(0)).toBe(1);
    expect(fmSidebands(4)).toBeGreaterThan(fmSidebands(1));
  });
});

describe('the four-shape wavetable', () => {
  it('starts as a sine and ends as a square', () => {
    expect(tableSample(0, 0.25)).toBeCloseTo(1, 10);
    expect(tableSample(0, 0.5)).toBeCloseTo(0, 10);
    // A square is flat-topped: the same sign across each half, and roughly level.
    for (const t of [0.15, 0.25, 0.35]) expect(tableSample(1, t)).toBeGreaterThan(0.4);
    for (const t of [0.65, 0.75, 0.85]) expect(tableSample(1, t)).toBeLessThan(-0.4);
  });

  it('crossfades between neighbours and clamps the position', () => {
    const t = 0.2;
    const mid = tableSample(1 / 6, t);
    expect(mid).toBeCloseTo((tableSample(0, t) + tableSample(1 / 3, t)) / 2, 10);
    expect(tableSample(-1, t)).toBe(tableSample(0, t));
    expect(tableSample(2, t)).toBe(tableSample(1, t));
  });
});

describe('the cycling envelope', () => {
  it('rises to 1 and falls back to 0 every cycle', () => {
    expect(cyclingEnvelope(0, 0.5, 0)).toBe(0);
    expect(cyclingEnvelope(0.5, 0.5, 0)).toBeCloseTo(1, 10);
    expect(cyclingEnvelope(1.25, 0.5, 0)).toBeCloseTo(0.5, 10);
  });

  it('tilt moves the peak and hold keeps it at the top', () => {
    expect(cyclingEnvelope(0.2, 0.2, 0)).toBeCloseTo(1, 10);
    expect(cyclingEnvelope(0.4, 0.5, 0.5)).toBe(1);
    expect(cyclingEnvelope(0.6, 0.5, 0.5)).toBe(1);
    expect(cyclingEnvelope(0.9, 0.5, 0.5)).toBeLessThan(1);
  });
});
