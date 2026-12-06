/**
 * @file src/audio/drumMeters.test.ts
 * @author Asifur Rahman
 * @description Unit tests for `drumMeters`: how a hit's level rises and falls, the peak
 * across hits, the per-strip and Main levels, clearing on stop, and the meter scale.
 */
import { beforeEach, describe, expect, it } from 'vitest';
import {
  HIT_DECAY,
  clearMeterHits,
  hitLevel,
  meterLevels,
  meterScale,
  noteMeterHit,
  peakLevel,
} from './drumMeters';

beforeEach(() => clearMeterHits());

describe('drum mixer meters', () => {
  it('rises with a hit and falls back over its length', () => {
    const hit = { at: 1, gain: 0.8, len: 0.2 };
    expect(hitLevel(hit, 0.99)).toBe(0);
    expect(hitLevel(hit, 1)).toBeCloseTo(0.8);
    expect(hitLevel(hit, 1.1)).toBeCloseTo(0.4);
    expect(hitLevel(hit, 1.25)).toBe(0);
  });

  it('shows the loudest hit that is sounding', () => {
    const list = [
      { at: 1, gain: 0.9, len: 0.2 },
      { at: 1.15, gain: 0.5, len: 0.2 },
    ];
    expect(peakLevel(list, 1.05)).toBeCloseTo(0.675);
    expect(peakLevel(list, 1.18)).toBeCloseTo(0.5 * (1 - 0.03 / 0.2));
  });

  it('does not show hits that are scheduled ahead', () => {
    noteMeterHit('k', 2, 0.9);
    expect(meterLevels(1.95, 0.9).k).toBe(0);
    expect(meterLevels(2, 0.9).k).toBeCloseTo(0.9);
  });

  it('drives Main from the loudest strip times the Main gain', () => {
    noteMeterHit('k', 1, 0.9);
    noteMeterHit('ch', 1, 0.5, 0.4);
    const l = meterLevels(1, 0.5);
    expect(l.k).toBeCloseTo(0.9);
    expect(l.ch).toBeCloseTo(0.5);
    expect(l.m).toBeCloseTo(0.45);
    expect(meterLevels(1 + HIT_DECAY, 1).k).toBe(0);
  });

  it('meters the clap, shaker and perc strips, and Main follows them', () => {
    noteMeterHit('cl', 1, 0.8);
    noteMeterHit('sh', 1, 0.5);
    noteMeterHit('pc', 1, 0.6);
    const l = meterLevels(1, 1);
    expect(l.cl).toBeCloseTo(0.8);
    expect(l.sh).toBeCloseTo(0.5);
    expect(l.pc).toBeCloseTo(0.6);
    expect(l.k).toBe(0);
    expect(l.m).toBeCloseTo(0.8);
    clearMeterHits();
    expect(meterLevels(1, 1).cl).toBe(0);
  });

  it('ignores silent hits and clears on stop', () => {
    noteMeterHit('s', 1, 0);
    expect(meterLevels(1, 1).s).toBe(0);
    noteMeterHit('s', 1, 0.8);
    clearMeterHits();
    expect(meterLevels(1, 1).s).toBe(0);
  });

  it('keeps a thin line at rest and 20–100% while playing', () => {
    expect(meterScale(0)).toBe(0.03);
    expect(meterScale(1)).toBe(1);
    expect(meterScale(0.5)).toBeCloseTo(0.6);
  });
});
