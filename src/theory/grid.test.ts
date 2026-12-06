/**
 * @file src/theory/grid.test.ts
 * @author Asifur Rahman
 * @description Unit tests for `theory/grid.ts`: `loopIndex`, `resizeLoop` (Duplicate Loop
 * behaviour), visible and hidden cells, and the position helpers.
 */

import { describe, expect, it } from 'vitest';
import {
  cellSteps,
  clampBars,
  hiddenSteps,
  loopIndex,
  positionName,
  repeatBar,
  resizeLoop,
  stepPosition,
} from './grid';

const bar = (fill: number) => Array.from({ length: 16 }, (_, i) => fill * 100 + i);

describe('loopIndex', () => {
  it('stays in the bar for a one-bar loop', () => {
    expect(loopIndex(0, 5, 1)).toBe(5);
    expect(loopIndex(3, 5, 1)).toBe(5);
  });

  it('walks through every bar of a longer loop, then wraps', () => {
    expect(loopIndex(0, 0, 2)).toBe(0);
    expect(loopIndex(1, 0, 2)).toBe(16);
    expect(loopIndex(1, 15, 2)).toBe(31);
    expect(loopIndex(2, 0, 2)).toBe(0);
    expect(loopIndex(5, 3, 4)).toBe(16 + 3);
    expect(loopIndex(2, 4, 3)).toBe(36);
    expect(loopIndex(3, 4, 3)).toBe(4);
  });

  it('follows a length change at once', () => {
    // Bar 3 of the scheduler: in a 4-bar loop it is bar 4, in a 2-bar loop bar 2.
    expect(loopIndex(3, 0, 4)).toBe(48);
    expect(loopIndex(3, 0, 2)).toBe(16);
  });
});

describe('resizeLoop', () => {
  it('copies bar 1 into a new bar 2, like Duplicate Loop', () => {
    expect(resizeLoop(bar(1), 2, -1)).toEqual([...bar(1), ...bar(1)]);
  });

  it('repeats the existing bars when lengthening further', () => {
    const two = [...bar(1), ...bar(2)];
    expect(resizeLoop(two, 4, -1)).toEqual([...bar(1), ...bar(2), ...bar(1), ...bar(2)]);
    expect(resizeLoop(two, 3, -1)).toEqual([...bar(1), ...bar(2), ...bar(1)]);
  });

  it('drops the bars past the end when shortening', () => {
    expect(resizeLoop([...bar(1), ...bar(2), ...bar(3)], 1, -1)).toEqual(bar(1));
  });

  it('pads a row that is not whole bars', () => {
    expect(resizeLoop([1, 2], 1, 0)).toEqual([1, 2, ...Array(14).fill(0)]);
  });
});

describe('cells', () => {
  it('shows every 16th at 1/16 and every other one at 1/8', () => {
    expect(cellSteps(1, 16)).toHaveLength(16);
    expect(cellSteps(2, 8)).toEqual([0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30]);
  });

  it('knows which 16ths a 1/8 cell hides', () => {
    expect(hiddenSteps(4, 8)).toEqual([5]);
    expect(hiddenSteps(4, 16)).toEqual([]);
  });

  it('names positions like Live: bar.beat, and bar.beat.sixteenth between beats', () => {
    expect(positionName(0)).toBe('1.1');
    expect(positionName(1)).toBe('1.1.2');
    expect(positionName(16 + 8)).toBe('2.3');
    expect(positionName(16 + 9)).toBe('2.3.2');
    expect(positionName(6)).toBe('1.2.3');
    expect(positionName(63)).toBe('4.4.4');
  });

  it('places a step in bar, beat and 16th', () => {
    expect(stepPosition(37)).toEqual({ bar: 2, beat: 2, sixteenth: 2 });
  });
});

describe('helpers', () => {
  it('keeps the length between 1 and 4 bars', () => {
    expect(clampBars(0)).toBe(1);
    expect(clampBars(2.4)).toBe(2);
    expect(clampBars(9)).toBe(4);
    expect(clampBars(Number.NaN)).toBe(1);
  });

  it('repeats one bar', () => {
    expect(repeatBar(bar(1), 3)).toEqual([...bar(1), ...bar(1), ...bar(1)]);
  });
});
