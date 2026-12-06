/**
 * @file src/lib/analysis/key.test.ts
 * @author Asifur Rahman
 * @description Unit tests for `key`: sines land in the right pitch class, an A-minor
 * progression and a major scale are recognised, and relative keys are matched.
 *
 * Inputs are synthetic signals from `testSignals.ts`, so the expected answers are known.
 */
import { describe, expect, it } from 'vitest';
import { addChroma, estimateKey, isRelative } from './key';
import { spectralPass } from './spectrum';
import { aMinorProgression, sine } from './testSignals';

function keysOf(x: Float32Array, sr: number) {
  const chroma = new Float64Array(12);
  spectralPass(x, sr, { perFrame: (p, binHz) => addChroma(chroma, p, binHz) });
  return { chroma, keys: estimateKey(chroma) };
}

describe('key', () => {
  it('puts sines in the right pitch class', () => {
    const sr = 48000;
    const { chroma } = keysOf(sine(440, 2, sr), sr); // A
    const max = Math.max(...chroma);
    expect(chroma[9]).toBe(max);
    expect(chroma[8]! + chroma[10]!).toBeLessThan(max * 0.05);
  });

  it('ranks A minor or C major top two for an A-minor progression', () => {
    const sr = 44100;
    const { keys } = keysOf(aMinorProgression(sr), sr);
    const top = keys.slice(0, 2).map((k) => `${k.root}${k.mode}`);
    expect(top.some((k) => k === '9minor' || k === '0major')).toBe(true);
    expect(`${keys[0]!.root}${keys[0]!.mode}`).toBe('9minor');
  });

  it('finds a major key from its scale', () => {
    const sr = 48000;
    // E♭ major triad and scale tones, tonic weighted.
    const x = new Float32Array(8 * sr);
    const notes = [63, 67, 70, 63, 65, 68, 72, 74, 51];
    notes.forEach((m, i) => {
      const s = sine(440 * Math.pow(2, (m - 69) / 12), 8, sr, i === 0 || m === 51 ? 0.2 : 0.08);
      for (let j = 0; j < x.length; j++) x[j] = x[j]! + s[j]!;
    });
    const best = estimateKey(keysOf(x, sr).chroma)[0]!;
    expect(best).toMatchObject({ root: 3, mode: 'major' });
  });

  it('knows relative keys', () => {
    expect(isRelative({ root: 9, mode: 'minor' }, { root: 0, mode: 'major' })).toBe(true);
    expect(isRelative({ root: 0, mode: 'major' }, { root: 9, mode: 'minor' })).toBe(true);
    expect(isRelative({ root: 9, mode: 'minor' }, { root: 9, mode: 'major' })).toBe(false);
  });
});
