/**
 * @file src/theory/engineering.test.ts
 * @author Asifur Rahman
 * @description Unit tests for `theory/engineering.ts`: the compressor, EQ shapes, saturation,
 * delay, polar patterns, phase and comb filtering, proximity effect, and true peak and quantizing.
 */

import { describe, expect, it } from 'vitest';
import {
  bleedDb,
  combGain,
  compress,
  echoes,
  EQUAL_LOUDNESS,
  eqGain,
  fromMidSide,
  gainReduction,
  intersampleOver,
  noteSeconds,
  phaseDegrees,
  polar,
  proximityBoost,
  quantize,
  saturate,
  toMidSide,
} from './engineering';

describe('compressor', () => {
  it('leaves levels below the threshold alone', () => {
    expect(compress(-30, -20, 4)).toBe(-30);
    expect(compress(-20, -20, 4)).toBe(-20);
  });

  it('turns everything above the threshold down by the ratio', () => {
    // 12 dB over at 4:1 comes out 3 dB over.
    expect(compress(-8, -20, 4)).toBe(-17);
    expect(compress(-8, -20, 2)).toBe(-14);
    // Limiting: nothing gets past the threshold.
    expect(compress(0, -20, Infinity)).toBe(-20);
  });

  it('reacts at the attack speed and lets go at the release speed', () => {
    const dt = 0.001;
    const levels = [...Array(100).fill(-40), ...Array(300).fill(-8), ...Array(600).fill(-40)];
    const fast = gainReduction(levels, dt, -20, 4, 0.005, 0.1);
    const slow = gainReduction(levels, dt, -20, 4, 0.05, 0.1);
    // Nothing happens before the hit.
    expect(fast[99]).toBe(0);
    // 10 ms after the hit, a fast attack has nearly reached the full 9 dB; a slow one has not.
    expect(fast[110]!).toBeLessThan(-7.5);
    expect(slow[110]!).toBeGreaterThan(-3);
    // It settles at 9 dB of reduction and lets go after the hit.
    expect(fast[399]!).toBeCloseTo(-9, 1);
    expect(fast[999]!).toBeGreaterThan(-0.1);
  });
});

describe('EQ shapes', () => {
  it('cuts below a high-pass and above a low-pass, 3 dB down at the frequency', () => {
    expect(eqGain('highpass', 100, 100)).toBeCloseTo(-3, 1);
    expect(eqGain('highpass', 30, 100)).toBeLessThan(-20);
    expect(eqGain('highpass', 1000, 100)).toBeGreaterThan(-0.01);
    expect(eqGain('lowpass', 20000, 2000)).toBeLessThan(-30);
  });

  it('shelves reach their full gain at one end and none at the other', () => {
    expect(eqGain('lowshelf', 20, 200, 6)).toBeCloseTo(6, 1);
    expect(eqGain('lowshelf', 10000, 200, 6)).toBeCloseTo(0, 1);
    expect(eqGain('highshelf', 20000, 5000, 6)).toBeGreaterThan(5.5);
  });

  it('a bell peaks at its frequency, and a higher Q is narrower', () => {
    expect(eqGain('bell', 1000, 1000, 6)).toBeCloseTo(6);
    expect(eqGain('bell', 2000, 1000, 6, 4)).toBeLessThan(eqGain('bell', 2000, 1000, 6, 1));
    expect(eqGain('notch', 300, 300)).toBeCloseTo(-30);
  });
});

describe('saturation', () => {
  it('keeps the ends at full scale and is symmetrical', () => {
    for (const kind of ['clean', 'soft', 'hard'] as const) {
      expect(saturate(kind, 1)).toBeCloseTo(1);
      expect(saturate(kind, -0.5)).toBeCloseTo(-saturate(kind, 0.5));
    }
  });

  it('soft saturation lifts quiet parts; hard clipping flattens the top', () => {
    expect(saturate('soft', 0.3)).toBeGreaterThan(0.3);
    expect(saturate('hard', 0.8)).toBe(1);
    expect(saturate('hard', 0.3)).toBeCloseTo(0.495);
  });
});

describe('delay', () => {
  it('each echo is the last one times the feedback', () => {
    expect(echoes(0.5, 4)).toEqual([1, 0.5, 0.25, 0.125]);
  });

  it('turns note values into seconds at a tempo', () => {
    expect(noteSeconds(120, '1/4')).toBe(0.5);
    expect(noteSeconds(120, '1/8')).toBe(0.25);
    expect(noteSeconds(120, '1/8 dotted')).toBe(0.375);
    expect(noteSeconds(124, '1/16')).toBeCloseTo(0.121, 3);
    // A 1/64 pre-delay at 120 BPM is about 31 ms.
    expect(noteSeconds(120, '1/64') * 1000).toBeCloseTo(31.25);
  });
});

describe('microphone polar patterns', () => {
  it('omni hears every direction equally', () => {
    expect(polar('omni', 0)).toBe(1);
    expect(polar('omni', Math.PI)).toBe(1);
  });

  it('cardioid hears the front, half at the sides and nothing behind', () => {
    expect(polar('cardioid', 0)).toBe(1);
    expect(polar('cardioid', Math.PI / 2)).toBeCloseTo(0.5);
    expect(polar('cardioid', Math.PI)).toBeCloseTo(0);
  });

  it('figure-8 hears front and back, nothing at the sides', () => {
    expect(polar('figure-8', 0)).toBe(1);
    expect(polar('figure-8', Math.PI)).toBeCloseTo(1);
    expect(polar('figure-8', Math.PI / 2)).toBeCloseTo(0);
  });

  it('supercardioid is narrower at the sides than cardioid, with a small rear lobe', () => {
    expect(polar('supercardioid', Math.PI / 2)).toBeLessThan(polar('cardioid', Math.PI / 2));
    expect(polar('supercardioid', Math.PI)).toBeGreaterThan(0.2);
  });
});

describe('phase and comb filtering', () => {
  it('the same delay is a different phase at each frequency', () => {
    expect(phaseDegrees(100, 0.001)).toBeCloseTo(36);
    expect(phaseDegrees(500, 0.001)).toBeCloseTo(180);
    expect(phaseDegrees(1000, 0.001)).toBeCloseTo(0);
  });

  it('a copy 1 ms late notches 500 Hz and doubles 1 kHz', () => {
    expect(combGain(500, 0.001)).toBeLessThan(-40);
    expect(combGain(1000, 0.001)).toBeCloseTo(6.02, 1);
    expect(combGain(1500, 0.001)).toBeLessThan(-40);
  });

  it('a quieter copy makes a shallower comb', () => {
    expect(combGain(500, 0.001, 1 / 3)).toBeCloseTo(-3.5, 1);
    expect(combGain(1000, 0.001, 1 / 3)).toBeCloseTo(2.5, 1);
  });
});

describe('microphones', () => {
  it('three times the distance is about 9.5 dB quieter', () => {
    expect(bleedDb(3)).toBeCloseTo(-9.54, 2);
    expect(bleedDb(2)).toBeCloseTo(-6.02, 2);
  });

  it('a directional mic gains bass up close; an omni does not', () => {
    expect(proximityBoost('omni', 100, 0.05)).toBe(0);
    expect(proximityBoost('cardioid', 100, 0.05)).toBeGreaterThan(10);
    expect(proximityBoost('cardioid', 100, 0.05)).toBeGreaterThan(
      proximityBoost('cardioid', 100, 0.3),
    );
    expect(proximityBoost('cardioid', 100, 1)).toBeLessThan(0.5);
    expect(proximityBoost('cardioid', 2000, 0.05)).toBeLessThan(0.5);
    expect(proximityBoost('figure-8', 100, 0.05)).toBeGreaterThan(
      proximityBoost('cardioid', 100, 0.05),
    );
  });

  it('mid/side and back gives the same left and right', () => {
    expect(toMidSide(1, 1)).toEqual({ mid: 1, side: 0 });
    expect(toMidSide(1, -1)).toEqual({ mid: 0, side: 1 });
    const { mid, side } = toMidSide(0.8, 0.2);
    const back = fromMidSide(mid, side);
    expect(back.left).toBeCloseTo(0.8);
    expect(back.right).toBeCloseTo(0.2);
  });
});

describe('levels and the finish', () => {
  it('a sine sampled four times a cycle can peak 3 dB above its samples', () => {
    expect(intersampleOver(4, Math.PI / 4)).toBeCloseTo(3.01, 2);
    expect(intersampleOver(4, 0)).toBeCloseTo(0);
  });

  it('quantising rounds to the nearest step', () => {
    expect(quantize(0.3, 2)).toBe(0.5);
    expect(quantize(0.2, 2)).toBe(0);
    expect(quantize(0.30001, 24)).toBeCloseTo(0.30001, 6);
  });

  it('equal-loudness curves meet at 1 kHz and rise in the bass', () => {
    for (const phon of [40, 80] as const) {
      const curve = EQUAL_LOUDNESS[phon];
      expect(curve.find(([f]) => f === 1000)![1]).toBe(phon);
      expect(curve[0]![1]).toBeGreaterThan(phon + 35);
      // The ear is most sensitive around 3 to 4 kHz.
      const min = Math.min(...curve.map(([, db]) => db));
      expect(curve.find(([, db]) => db === min)![0]).toBe(3150);
    }
    // Quiet listening loses more bass: the 40 phon curve rises further above 1 kHz.
    expect(EQUAL_LOUDNESS[40][0]![1] - 40).toBeGreaterThan(EQUAL_LOUDNESS[80][0]![1] - 80);
  });
});
