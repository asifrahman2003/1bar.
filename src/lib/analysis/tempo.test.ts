/**
 * @file src/lib/analysis/tempo.test.ts
 * @author Asifur Rahman
 * @description Unit tests for `tempo`: detecting click-track tempos (short clips, over a
 * drone, fractional BPM), preferring the dance range, the first beat, ×2 and ÷2, the prior,
 * and clips too short to tell.
 *
 * Inputs are synthetic signals from `testSignals.ts`, so the expected answers are known.
 */
import { describe, expect, it } from 'vitest';
import { doubleTempo, estimateTempo, halveTempo, onsetEnvelope, tempoPrior } from './tempo';
import { clickTrack, mixInto, sine } from './testSignals';

const detect = (x: Float32Array, sr: number) => estimateTempo(onsetEnvelope(x, sr));

describe('tempo', () => {
  it('detects a 124 BPM click track', () => {
    for (const sr of [44100, 48000]) {
      const t = detect(clickTrack(124, 20, sr), sr);
      expect(Math.abs(t.bpm - 124)).toBeLessThanOrEqual(0.5);
      expect(t.confidence).toBeGreaterThan(0.5);
    }
  });

  it('detects 124 BPM from just 10 seconds, over a drone', () => {
    const sr = 48000;
    const x = mixInto(clickTrack(124, 10, sr, 0.6), sine(110, 10, sr, 0.2));
    expect(Math.abs(detect(x, sr).bpm - 124)).toBeLessThanOrEqual(0.5);
  });

  it('finds tempos that are not whole numbers', () => {
    const sr = 44100;
    const t = detect(clickTrack(127.5, 30, sr), sr);
    expect(Math.abs(t.bpm - 127.5)).toBeLessThanOrEqual(0.3);
  });

  it('prefers the dance range when a tempo could be read as half or double', () => {
    const sr = 44100;
    // Clicks at 128 are also clicks every other beat at 64 and every half-beat pulse fits 256.
    expect(Math.abs(detect(clickTrack(128, 20, sr), sr).bpm - 128)).toBeLessThanOrEqual(0.5);
    expect(Math.abs(detect(clickTrack(100, 20, sr), sr).bpm - 100)).toBeLessThanOrEqual(0.5);
    expect(Math.abs(detect(clickTrack(174, 20, sr), sr).bpm - 174)).toBeLessThanOrEqual(0.5);
  });

  it('finds where the first beat falls', () => {
    const sr = 48000;
    const x = new Float32Array(20 * sr);
    mixInto(x, clickTrack(120, 19, sr), 1, Math.round(0.25 * sr));
    const t = detect(x, sr);
    expect(Math.abs(t.firstBeat - 0.25)).toBeLessThan(0.03);
  });

  it('doubles and halves to one decimal', () => {
    expect(doubleTempo(62)).toBe(124);
    expect(halveTempo(248)).toBe(124);
    expect(halveTempo(127.5)).toBe(63.8);
    expect(doubleTempo(63.75)).toBe(127.5);
  });

  it('weights the dance range most', () => {
    expect(tempoPrior(124)).toBe(1);
    expect(tempoPrior(62)).toBeLessThan(0.1);
    expect(tempoPrior(170)).toBeGreaterThan(tempoPrior(85));
  });

  it('returns 0 BPM for a clip too short to tell', () => {
    expect(detect(clickTrack(124, 0.5, 48000), 48000).bpm).toBe(0);
  });
});
