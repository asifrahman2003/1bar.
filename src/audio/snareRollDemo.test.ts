/**
 * @file src/audio/snareRollDemo.test.ts
 * @author Asifur Rahman
 * @description Unit tests for `snareRollDemo`: the roll doubling in speed, the gap before
 * the drop, the kicks under it and the playhead.
 */
import { describe, expect, it } from 'vitest';
import { BUILD_BARS, snareRoll } from './buildDemo';
import { ROLL_BARS, rollFraction, rollKicks } from './snareRollDemo';

describe('snare roll example', () => {
  it('doubles in speed each bar: 4, 8, 16, then faster still', () => {
    const perBar = Array.from(
      { length: BUILD_BARS },
      (_, b) => snareRoll().filter((h) => Math.floor(h.at) === b).length,
    );
    expect(perBar.slice(0, 3)).toEqual([4, 8, 16]);
    expect(perBar[3]!).toBeGreaterThan(16);
  });

  it('stops short of the drop, leaving a gap', () => {
    const last = Math.max(...snareRoll().map((h) => h.at));
    expect(last).toBeLessThan(BUILD_BARS);
    expect(BUILD_BARS - last).toBeGreaterThanOrEqual(1 / 32);
  });

  it('puts a kick on every beat for three bars, none in bar 4, then one on the drop', () => {
    const kicks = rollKicks();
    expect(kicks.slice(0, 12)).toEqual(Array.from({ length: 12 }, (_, i) => i / 4));
    expect(kicks.filter((k) => k >= 3 && k < BUILD_BARS)).toEqual([]);
    expect(kicks.at(-1)).toBe(BUILD_BARS);
  });

  it('reports the playhead only while the example runs', () => {
    const bar = 2;
    expect(rollFraction(9.9, 10, bar)).toBeNull();
    expect(rollFraction(10, 10, bar)).toBe(0);
    expect(rollFraction(10 + (ROLL_BARS * bar) / 2, 10, bar)).toBeCloseTo(0.5);
    expect(rollFraction(10 + ROLL_BARS * bar + 0.1, 10, bar)).toBeNull();
  });
});
