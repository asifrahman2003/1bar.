/**
 * @file src/audio/tensionDemo.test.ts
 * @author Asifur Rahman
 * @description Unit tests for `tensionDemo`: every technique's events (the shared drop,
 * removing parts, the silence, the repeating melody, the filter stabs, the roll) and the
 * playhead.
 */
import { describe, expect, it } from 'vitest';
import { BUILD_BARS } from './buildDemo';
import { TENSION_BARS, tensionEvents, tensionFraction, type TensionKind } from './tensionDemo';

const KINDS: TensionKind[] = ['riser', 'filter', 'roll', 'repeat', 'remove', 'silence'];
const inBar = (at: number, bar: number) => at >= bar && at < bar + 1;

describe('tension examples', () => {
  it('every example ends on the same full drop bar', () => {
    for (const kind of KINDS) {
      const drop = tensionEvents(kind).filter((e) => inBar(e.at, BUILD_BARS));
      for (const voice of ['kick', 'hat', 'bass', 'stab'] as const)
        expect(
          drop.filter((e) => e.voice === voice),
          `${kind} ${voice}`,
        ).toHaveLength(4);
      expect(Math.max(...tensionEvents(kind).map((e) => e.at))).toBeLessThan(TENSION_BARS);
    }
  });

  it('removing the kick and bass empties them from bar 4 only', () => {
    const ev = tensionEvents('remove');
    const low = (bar: number) =>
      ev.filter((e) => inBar(e.at, bar) && (e.voice === 'kick' || e.voice === 'bass')).length;
    expect(low(2)).toBe(8);
    expect(low(3)).toBe(0);
    expect(ev.some((e) => inBar(e.at, 3) && e.voice === 'stab')).toBe(true);
  });

  it('the silence is the whole last beat before the drop', () => {
    const ev = tensionEvents('silence');
    expect(ev.filter((e) => e.at >= 3.75 && e.at < BUILD_BARS)).toEqual([]);
    expect(ev.some((e) => e.at >= 3.5 && e.at < 3.75)).toBe(true);
  });

  it('the repeating melody plays the phrase, then half of it, then a quarter', () => {
    const notes = (bar: number) =>
      tensionEvents('repeat')
        .filter((e) => e.voice === 'lead' && inBar(e.at, bar))
        .map((e) => e.midi);
    expect(notes(0)).toEqual(notes(1));
    expect(new Set(notes(0)).size).toBeGreaterThan(2);
    expect(notes(2).slice(0, 4)).toEqual(notes(2).slice(4));
    expect(new Set(notes(3)).size).toBe(2);
  });

  it('the filter example plays the same stabs in every bar of the build', () => {
    const stabs = (bar: number) =>
      tensionEvents('filter').filter((e) => e.voice === 'stab' && inBar(e.at, bar)).length;
    expect([0, 1, 2, 3].map(stabs)).toEqual([4, 4, 4, 4]);
  });

  it('the roll has more snares in each bar than the one before', () => {
    const n = (bar: number) =>
      tensionEvents('roll').filter((e) => e.voice === 'snare' && inBar(e.at, bar)).length;
    expect(n(0)).toBeLessThan(n(1));
    expect(n(1)).toBeLessThan(n(2));
    expect(n(2)).toBeLessThan(n(3));
  });

  it('reports the playhead only inside the example', () => {
    expect(tensionFraction(0.9, 1, 2)).toBeNull();
    expect(tensionFraction(1 + TENSION_BARS, 1, 2)).toBeCloseTo(0.5);
    expect(tensionFraction(1 + TENSION_BARS * 2 + 0.1, 1, 2)).toBeNull();
  });
});
