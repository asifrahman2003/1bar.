/**
 * @file src/content/master.test.ts
 * @author Asifur Rahman
 * @description Unit tests for `src/content/master.ts`: the loudness table (platforms, targets,
 * ceilings and sources), the master chain and the export options.
 */

import { describe, expect, it } from 'vitest';
import { suiteOnly } from './editions';
import {
  EXPORT_GROUPS,
  EXPORT_SOURCES,
  LOUDNESS_FOOTNOTE,
  LOUDNESS_SOURCES,
  LOUDNESS_TABLE,
  MASTER_CHAIN,
} from './master';

const PLATFORMS = [
  'Spotify',
  'Apple Music',
  'YouTube',
  'SoundCloud',
  'TIDAL',
  'Amazon Music',
  'Beatport, clubs and DJs',
];

describe('master content', () => {
  it('lists every platform once, in order', () => {
    expect(LOUDNESS_TABLE.map((r) => r.platform)).toEqual(PLATFORMS);
  });

  it('gives each row a target, a ceiling and what it means', () => {
    for (const r of LOUDNESS_TABLE) {
      expect(r.target.length).toBeGreaterThan(0);
      expect(r.ceiling).toMatch(/−\d dBTP/);
      expect(r.meaning.length).toBeGreaterThan(20);
    }
  });

  it('only states a bare LUFS figure when the service publishes it', () => {
    for (const r of LOUDNESS_TABLE) {
      const bare = /^−\d+ LUFS$/.test(r.target);
      if (r.status !== 'published') expect(bare, r.platform).toBe(false);
      if (r.status === 'published') expect(bare, r.platform).toBe(true);
    }
  });

  it('cites a source for every streaming row, and lists each in the footnote', () => {
    for (const r of LOUDNESS_TABLE) {
      if (r.status !== 'none') expect(r.sources.length, r.platform).toBeGreaterThan(0);
      for (const s of r.sources) expect(LOUDNESS_FOOTNOTE.sources).toContain(s);
    }
  });

  it('links only to https pages', () => {
    for (const s of [...Object.values(LOUDNESS_SOURCES), ...EXPORT_SOURCES]) {
      expect(s.href).toMatch(/^https:\/\//);
    }
  });

  it('ends the master chain with Limiter and uses only Standard devices', () => {
    expect(MASTER_CHAIN.at(-1)?.name).toBe('Limiter');
    for (const d of MASTER_CHAIN) expect(suiteOnly(d.name), d.name).toBeUndefined();
  });

  it('names every export option once', () => {
    const names = EXPORT_GROUPS.flatMap((g) => g.settings.map((s) => s.name));
    expect(new Set(names).size).toBe(names.length);
    expect(names).toContain('Normalize');
    expect(names).toContain('Dither Options');
  });
});
