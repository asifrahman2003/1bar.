/**
 * @file src/store/transport.test.ts
 * @author Asifur Rahman
 * @description Unit tests for `store/transport.ts` (BPM clamping, tap tempo, wrapping key and scale
 * selectors) and for drum mute and solo gain from `store/drums.ts`.
 */

import { describe, expect, it } from 'vitest';
import { clampBpm, useTransport } from './transport';
import { rowGain } from './drums';

describe('transport', () => {
  it('clamps BPM to 60–200', () => {
    expect(clampBpm(20)).toBe(60);
    expect(clampBpm(999)).toBe(200);
    expect(clampBpm(123.6)).toBe(124);
  });

  it('sets tempo from taps half a second apart', () => {
    const s = useTransport.getState();
    s.tap(1000);
    s.tap(1500);
    s.tap(2000);
    expect(useTransport.getState().bpm).toBe(120);
  });

  it('wraps the key and scale selectors', () => {
    useTransport.getState().setRoot(11);
    useTransport.getState().stepRoot(1);
    expect(useTransport.getState().root).toBe(0);
    useTransport.getState().setScale(0);
    useTransport.getState().stepScale(-1);
    expect(useTransport.getState().scaleIndex).toBe(34);
  });
});

describe('drum mute and solo', () => {
  const base = { volume: { k: 0.9, s: 0.8, c: 0.6, o: 0.6 }, mute: {}, solo: {} };
  it('mutes a row', () => {
    expect(rowGain({ ...base, mute: { k: true } }, 'k')).toBe(0);
  });
  it('silences everything except soloed rows', () => {
    expect(rowGain({ ...base, solo: { s: true } }, 'k')).toBe(0);
    expect(rowGain({ ...base, solo: { s: true } }, 's')).toBe(0.8);
  });
});
