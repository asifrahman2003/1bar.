/**
 * @file src/content/drumPatterns.test.ts
 * @author Asifur Rahman
 * @description Unit tests for `src/content/drumPatterns.ts`: every drum style has valid steps (0 to
 * 15, unique, in order) on all seven rows, sensible kicks, claps, percs and shakers, and
 * `patternToHits` repeats it across bars.
 */

import { describe, expect, it } from 'vitest';
import { DRUM_PATTERNS, DRUM_ROWS, DRUM_ROW_IDS, patternToHits } from './drumPatterns';

const pattern = (name: string) => DRUM_PATTERNS.find((p) => p.name === name)!;

describe('drum patterns', () => {
  it('gives every pattern valid steps on all seven rows: 0–15, unique, in order', () => {
    for (const p of DRUM_PATTERNS) {
      for (const row of DRUM_ROW_IDS) {
        const steps = p[row];
        const where = `${p.name}: ${row}`;
        expect(Array.isArray(steps), where).toBe(true);
        for (const s of steps) {
          expect(Number.isInteger(s), where).toBe(true);
          expect(s, where).toBeGreaterThanOrEqual(0);
          expect(s, where).toBeLessThanOrEqual(15);
        }
        expect(new Set(steps).size, where).toBe(steps.length);
        expect(
          [...steps].sort((a, b) => a - b),
          where,
        ).toEqual([...steps]);
      }
    }
  });

  it('has a kick in every pattern and a backbeat on the snare or the clap', () => {
    for (const p of DRUM_PATTERNS) {
      expect(p.k.length, p.name).toBeGreaterThan(0);
      expect(p.s.length + p.cl.length, p.name).toBeGreaterThan(0);
    }
  });

  it('lists each row once in the grid, with its own colour', () => {
    expect(DRUM_ROWS.map((r) => r.id).sort()).toEqual([...DRUM_ROW_IDS].sort());
    expect(new Set(DRUM_ROWS.map((r) => r.color)).size).toBe(DRUM_ROWS.length);
    expect(DRUM_ROWS.map((r) => r.name)).toEqual([
      'Perc',
      'Shaker',
      'Open hat',
      'Closed hat',
      'Clap',
      'Snare',
      'Kick',
    ]);
  });

  it('puts the house clap on 2 and 4 on the clap row, not the snare row', () => {
    for (const name of ['House', 'Tech house', 'Deep house', 'Techno']) {
      expect(pattern(name).cl, name).toEqual([4, 12]);
      expect(pattern(name).s, name).toEqual([]);
    }
  });

  it('layers the clap on the snare where the style does', () => {
    for (const name of ['Trance', 'Speed garage']) {
      expect(pattern(name).s, name).toEqual([4, 12]);
      expect(pattern(name).cl, name).toEqual([4, 12]);
    }
    expect(pattern('Trap').s).toEqual([8]);
    expect(pattern('Trap').cl).toEqual([8]);
  });

  it('keeps the perc out of the way: never on a kick or on the backbeat', () => {
    for (const p of DRUM_PATTERNS) {
      const taken = [...p.k, ...(p.cl.length ? p.cl : p.s)];
      expect(
        p.pc.filter((s) => taken.includes(s)),
        p.name,
      ).toEqual([]);
    }
  });

  it('rolls the shaker on every 16th in trance and between the hats in house', () => {
    expect(pattern('Trance').sh).toHaveLength(16);
    expect(pattern('House').sh).toEqual([1, 3, 5, 7, 9, 11, 13, 15]);
    expect(pattern('House').sh.filter((s) => pattern('House').c.includes(s))).toEqual([]);
  });

  it('says clap in the note only when the clap row has steps', () => {
    for (const p of DRUM_PATTERNS) {
      if (/\bclap\b/i.test(p.note)) expect(p.cl.length, p.name).toBeGreaterThan(0);
      if (/\bshaker\b/i.test(p.note)) expect(p.sh.length, p.name).toBeGreaterThan(0);
      if (/\bperc\b/i.test(p.note)) expect(p.pc.length, p.name).toBeGreaterThan(0);
    }
  });

  it('turns a pattern into hits for every row, repeated across the bars', () => {
    const hits = patternToHits(pattern('Afro house'), 2);
    expect(Object.keys(hits)).toEqual([...DRUM_ROW_IDS]);
    for (const row of DRUM_ROW_IDS) {
      expect(hits[row], row).toHaveLength(32);
      expect(
        hits[row].flatMap((on, i) => (on && i < 16 ? [i] : [])),
        row,
      ).toEqual([...pattern('Afro house')[row]]);
      expect(hits[row].slice(16), row).toEqual(hits[row].slice(0, 16));
    }
  });
});
