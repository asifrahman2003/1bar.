/**
 * @file src/audio/swing.test.ts
 * @author Asifur Rahman
 * @description Unit tests for `swing`: straight at 0%, only the off-16ths move, a full
 * triplet shuffle at 100%, linear scaling and clamping.
 */
import { describe, expect, it } from 'vitest';
import { clampSwing, isOffSixteenth, swingDelay } from './swing';
import { sixteenth } from './scheduler';

describe('swing', () => {
  const step = sixteenth(120); // 0.125 s

  it('is straight at 0%', () => {
    for (let i = 0; i < 16; i++) expect(swingDelay(i, step, 0)).toBe(0);
  });

  it('never moves the downbeats or the "and"s', () => {
    for (const i of [0, 2, 4, 6, 8, 10, 12, 14]) expect(swingDelay(i, step, 100)).toBe(0);
  });

  it('delays every second 16th', () => {
    expect([1, 3, 5, 7, 9, 11, 13, 15].every(isOffSixteenth)).toBe(true);
    expect(swingDelay(1, step, 50)).toBeGreaterThan(0);
    expect(swingDelay(15, step, 50)).toBeCloseTo(swingDelay(1, step, 50));
  });

  it('reaches a triplet shuffle at 100%', () => {
    // The off-16th starts two-thirds of the way through the 8th note.
    const start = step + swingDelay(1, step, 100);
    expect(start / (2 * step)).toBeCloseTo(2 / 3);
  });

  it('scales linearly with the amount', () => {
    expect(swingDelay(3, step, 50)).toBeCloseTo(swingDelay(3, step, 100) / 2);
  });

  it('clamps out-of-range amounts', () => {
    expect(clampSwing(-10)).toBe(0);
    expect(clampSwing(140)).toBe(100);
    expect(clampSwing(33.4)).toBe(33);
    expect(clampSwing(Number.NaN)).toBe(0);
    expect(swingDelay(1, step, 500)).toBeCloseTo(swingDelay(1, step, 100));
  });
});
