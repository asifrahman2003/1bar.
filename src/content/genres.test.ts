/**
 * @file src/content/genres.test.ts
 * @author Asifur Rahman
 * @description Unit tests for `src/content/genres.ts`: tempo ranges stay on the axis, structures
 * count in 4-bar phrases, the pop structure from the notes, and every groove exists on the Drums
 * page.
 */

import { describe, expect, it } from 'vitest';
import { DRUM_PATTERNS } from './drumPatterns';
import {
  GENRE_STRUCTURES,
  GROOVE_EXAMPLES,
  TEMPO_AXIS,
  TEMPO_RANGES,
  structureBars,
} from './genres';

describe('genre data', () => {
  it('keeps every tempo range inside the axis, low before high', () => {
    for (const r of TEMPO_RANGES) {
      expect(r.lo).toBeLessThan(r.hi);
      expect(r.lo).toBeGreaterThanOrEqual(TEMPO_AXIS.lo);
      expect(r.hi).toBeLessThanOrEqual(TEMPO_AXIS.hi);
    }
  });

  it('counts sections in phrases: every section is a multiple of 4 bars', () => {
    for (const g of GENRE_STRUCTURES) {
      for (const s of g.sections) expect(s.bars % 4, `${g.genre}: ${s.name}`).toBe(0);
      expect(structureBars(g)).toBeGreaterThanOrEqual(64);
    }
  });

  it('has the pop structure from the notes: 64 bars, second chorus twice the first', () => {
    const pop = GENRE_STRUCTURES.find((g) => g.genre === 'Pop')!;
    expect(pop.source).toBe('notes');
    expect(structureBars(pop)).toBe(64);
    const bars = (name: string) => pop.sections.find((s) => s.name === name)!.bars;
    expect(bars('Chorus 2')).toBe(2 * bars('Chorus'));
  });

  it('starts and ends club structures with a long intro and outro for the DJ', () => {
    for (const genre of ['House and tech house', 'Techno', 'Trance', 'Drum and bass']) {
      const g = GENRE_STRUCTURES.find((x) => x.genre === genre)!;
      expect(g.sections[0]!.role).toBe('edge');
      expect(g.sections.at(-1)!.role).toBe('edge');
      expect(g.sections[0]!.bars).toBeGreaterThanOrEqual(32);
    }
  });

  it('only draws grooves that exist on the Drums page', () => {
    for (const name of GROOVE_EXAMPLES) {
      expect(
        DRUM_PATTERNS.some((p) => p.name === name),
        name,
      ).toBe(true);
    }
  });

  it('has a Trance drum style: four on the floor with off-beat open hats', () => {
    const trance = DRUM_PATTERNS.find((p) => p.name === 'Trance')!;
    expect(trance.k).toEqual([0, 4, 8, 12]);
    expect(trance.o).toEqual([2, 6, 10, 14]);
    expect(trance.family).toBe('House and techno');
    // No step has both a closed and an open hat.
    expect(trance.c.filter((step) => trance.o.includes(step))).toEqual([]);
  });
});
