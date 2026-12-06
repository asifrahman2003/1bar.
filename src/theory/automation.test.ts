/**
 * @file src/theory/automation.test.ts
 * @author Asifur Rahman
 * @description Unit tests for `theory/automation.ts`: the level of every automation shape at key
 * positions, sampling, and the SVG paths and screen-reader descriptions.
 */

import { describe, expect, it } from 'vitest';
import {
  GATE_CYCLES,
  RANDOM_LEVELS,
  SAW_CYCLES,
  SHAPE_BOX,
  SNAP_AT,
  SPIKE_LENGTH,
  STEP_COUNT,
  WOBBLE_CYCLES,
  describeEnds,
  dipAndReturn,
  earlyRush,
  fall,
  gate,
  holdThenDrop,
  lateRush,
  ramp,
  randomSteps,
  riseAndFall,
  sCurve,
  sampleShape,
  sawtooth,
  shapePath,
  snapBack,
  spike,
  steps,
  stutter,
  wobble,
  type ShapeFn,
} from './automation';

const ALL: Record<string, ShapeFn> = {
  ramp,
  lateRush,
  earlyRush,
  sCurve,
  steps,
  snapBack,
  fall,
  holdThenDrop,
  dipAndReturn,
  riseAndFall,
  spike,
  wobble,
  sawtooth,
  gate,
  stutter,
  randomSteps,
};

/** Levels on a fine grid that also lands on every 64th of the shape. */
const fine = (fn: ShapeFn) => sampleShape(fn, 640);

/** How many times a shape goes from below the middle to above it. */
const risingEdges = (fn: ShapeFn) => {
  const v = fine(fn);
  return v.filter((x, i) => i > 0 && x >= 0.5 && (v[i - 1] ?? 0) < 0.5).length;
};

describe('automation shapes', () => {
  it('every shape stays between 0 and 1, even outside its range', () => {
    for (const [name, fn] of Object.entries(ALL)) {
      for (const v of fine(fn)) {
        expect(v, name).toBeGreaterThanOrEqual(0);
        expect(v, name).toBeLessThanOrEqual(1);
      }
      for (const t of [-1, -0.001, 1.001, 2]) {
        const v = fn(t);
        expect(Number.isFinite(v), name).toBe(true);
        expect(v, name).toBeGreaterThanOrEqual(0);
        expect(v, name).toBeLessThanOrEqual(1);
      }
    }
  });

  it('the builds start at the bottom, end at the top and never go down', () => {
    for (const fn of [ramp, lateRush, earlyRush, sCurve, steps]) {
      expect(fn(0)).toBeCloseTo(0);
      expect(fn(1)).toBeCloseTo(1);
      const v = fine(fn);
      for (let i = 1; i < v.length; i++) expect(v[i]!).toBeGreaterThanOrEqual(v[i - 1]! - 1e-12);
    }
  });

  it('late rush is below the ramp, early rush above, and the S-curve crosses it', () => {
    for (const t of [0.25, 0.5, 0.75]) {
      expect(lateRush(t)).toBeLessThan(ramp(t));
      expect(earlyRush(t)).toBeGreaterThan(ramp(t));
    }
    expect(sCurve(0.25)).toBeLessThan(0.25);
    expect(sCurve(0.5)).toBeCloseTo(0.5);
    expect(sCurve(0.75)).toBeGreaterThan(0.75);
    // The two rushes mirror each other.
    expect(earlyRush(0.3)).toBeCloseTo(1 - lateRush(0.7));
  });

  it('steps holds four flat levels', () => {
    expect(new Set(fine(steps)).size).toBe(STEP_COUNT);
    expect(steps(0.1)).toBe(0);
    expect(steps(0.25)).toBeCloseTo(1 / 3);
    expect(steps(0.6)).toBeCloseTo(2 / 3);
    expect(steps(0.75)).toBe(1);
  });

  it('fall goes from the top to the bottom and never goes up', () => {
    expect(fall(0)).toBe(1);
    expect(fall(1)).toBe(0);
    const v = fine(fall);
    for (let i = 1; i < v.length; i++) expect(v[i]!).toBeLessThanOrEqual(v[i - 1]!);
  });

  it('snap back rises, then falls to zero and stays there', () => {
    expect(snapBack(0)).toBe(0);
    expect(snapBack(SNAP_AT - 0.001)).toBeGreaterThan(0.99);
    expect(snapBack(SNAP_AT)).toBe(0);
    expect(snapBack(0.9)).toBe(0);
    expect(snapBack(1)).toBe(0);
  });

  it('hold then drop stays at the top until the cut', () => {
    expect(holdThenDrop(0)).toBe(1);
    expect(holdThenDrop(SNAP_AT - 0.001)).toBe(1);
    expect(holdThenDrop(SNAP_AT)).toBe(0);
    expect(holdThenDrop(1)).toBe(0);
  });

  it('dip and return starts and ends at the top and touches zero in between', () => {
    expect(dipAndReturn(0)).toBe(1);
    expect(dipAndReturn(0.5)).toBe(1);
    expect(dipAndReturn(0.75)).toBeCloseTo(0);
    expect(dipAndReturn(1)).toBeCloseTo(1);
  });

  it('rise and fall peaks in the middle and is symmetrical', () => {
    expect(riseAndFall(0)).toBe(0);
    expect(riseAndFall(0.5)).toBe(1);
    expect(riseAndFall(1)).toBe(0);
    expect(riseAndFall(0.2)).toBeCloseTo(riseAndFall(0.8));
  });

  it('spike is up for one beat only', () => {
    expect(spike(0)).toBe(0);
    expect(spike(SNAP_AT - 0.001)).toBe(0);
    expect(spike(SNAP_AT)).toBe(1);
    expect(spike(SNAP_AT + SPIKE_LENGTH - 0.001)).toBe(1);
    expect(spike(SNAP_AT + SPIKE_LENGTH)).toBe(0);
    expect(spike(1)).toBe(0);
    const up = fine(spike).filter((v) => v === 1).length;
    expect(up / 640).toBeCloseTo(SPIKE_LENGTH, 2);
  });

  it('wobble starts and ends in the middle and goes round four times', () => {
    expect(wobble(0)).toBeCloseTo(0.5);
    expect(wobble(1)).toBeCloseTo(0.5);
    const v = fine(wobble);
    const peaks = v.filter((x, i) => x > (v[i - 1] ?? 2) && x > (v[i + 1] ?? 2)).length;
    expect(peaks).toBe(WOBBLE_CYCLES);
    expect(Math.max(...v)).toBeGreaterThan(0.9);
    expect(Math.min(...v)).toBeLessThan(0.1);
  });

  it('sawtooth climbs and resets once per beat', () => {
    expect(sawtooth(0)).toBe(0);
    const v = fine(sawtooth);
    const resets = v.filter((x, i) => i > 0 && x < (v[i - 1] ?? 0)).length;
    expect(resets).toBe(SAW_CYCLES - 1);
    expect(sawtooth(1 / 16)).toBeCloseTo(0.5);
    // The last ramp reaches the top.
    expect(sawtooth(1)).toBe(1);
  });

  it('gate is on for half of every chop', () => {
    expect(gate(0)).toBe(1);
    expect(gate(1 / 16)).toBe(0);
    expect(gate(1 / 8)).toBe(1);
    const v = fine(gate).slice(0, -1);
    expect(new Set(v)).toEqual(new Set([0, 1]));
    expect(v.filter((x) => x === 1).length).toBe(v.length / 2);
    // On from the start, then seven more times.
    expect(risingEdges(gate)).toBe(GATE_CYCLES - 1);
  });

  it('stutter chops faster towards the end', () => {
    expect(stutter(0)).toBe(1);
    const v = fine(stutter);
    expect(new Set(v)).toEqual(new Set([0, 1]));
    const edgesIn = (from: number, to: number) =>
      v.filter((x, i) => i / 640 > from && i / 640 <= to && i > 0 && x === 1 && v[i - 1] === 0)
        .length;
    // Four chops in the first half, four in the next quarter, eight in the last.
    expect(edgesIn(0, 0.5)).toBe(4);
    expect(edgesIn(0.5, 0.75)).toBe(4);
    expect(edgesIn(0.75, 1)).toBe(7);
    expect(stutter(0.76)).toBe(1);
    expect(stutter(0.78)).toBe(0);
  });

  it('random steps holds one level per 8th note and is the same every time', () => {
    expect(RANDOM_LEVELS).toHaveLength(16);
    RANDOM_LEVELS.forEach((level, i) => {
      expect(randomSteps(i / 16)).toBe(level);
      expect(randomSteps((i + 0.9) / 16)).toBe(level);
    });
    expect(randomSteps(1)).toBe(RANDOM_LEVELS.at(-1));
    expect(Math.max(...RANDOM_LEVELS)).toBe(1);
    expect(Math.min(...RANDOM_LEVELS)).toBe(0);
  });
});

describe('sampling and drawing', () => {
  it('samples both ends', () => {
    expect(sampleShape(ramp, 4)).toEqual([0, 0.25, 0.5, 0.75, 1]);
    expect(sampleShape(fall, 2)).toEqual([1, 0.5, 0]);
  });

  it('draws a ramp as one straight line across the lane', () => {
    expect(shapePath(ramp)).toBe('M0 54 L200 6');
    expect(shapePath(fall)).toBe('M0 6 L200 54');
  });

  it('draws jumps as vertical lines', () => {
    expect(shapePath(steps)).toBe('M0 54 L50 54 L50 38 L100 38 L100 22 L150 22 L150 6 L200 6');
    expect(shapePath(snapBack)).toBe('M0 54 L150 6 L150 54 L200 54');
    expect(shapePath(holdThenDrop)).toBe('M0 6 L150 6 L150 54 L200 54');
  });

  it('keeps every path inside the lane', () => {
    for (const [name, fn] of Object.entries(ALL)) {
      const path = shapePath(fn);
      expect(path.startsWith('M0 '), name).toBe(true);
      const nums = path.match(/-?\d+(\.\d+)?/g)!.map(Number);
      nums.forEach((n, i) => {
        const max = i % 2 === 0 ? SHAPE_BOX.width : SHAPE_BOX.height - SHAPE_BOX.pad;
        const min = i % 2 === 0 ? 0 : SHAPE_BOX.pad;
        expect(n, name).toBeGreaterThanOrEqual(min);
        expect(n, name).toBeLessThanOrEqual(max);
      });
      expect(path.length, name).toBeLessThan(3000);
    }
  });

  it('says where a shape starts and ends', () => {
    expect(describeEnds(ramp)).toBe('Starts low, ends high.');
    expect(describeEnds(fall)).toBe('Starts high, ends low.');
    expect(describeEnds(wobble)).toBe('Starts in the middle, ends in the middle.');
    expect(describeEnds(dipAndReturn)).toBe('Starts high, ends high.');
  });
});
