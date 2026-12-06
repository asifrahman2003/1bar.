/**
 * @file src/content/packs.test.ts
 * @author Asifur Rahman
 * @description Unit tests for `src/content/packs.ts`: every Suite pack is listed once in a job,
 * says what it is and when to use it, the built-in devices match `editions.ts`, and sizes are
 * formatted as you would say them.
 */

import { describe, expect, it } from 'vitest';
import { suiteOnly } from './editions';
import { formatSize, PACK_JOBS, PACKS, packsByJob, totalPackMb } from './packs';

describe('Suite packs', () => {
  it('lists every pack once, each in a job', () => {
    expect(PACKS).toHaveLength(48);
    expect(new Set(PACKS.map((p) => p.name)).size).toBe(PACKS.length);
    for (const g of packsByJob) expect(g.packs.length).toBeGreaterThan(0);
    expect(packsByJob.flatMap((g) => g.packs)).toHaveLength(PACKS.length);
    expect(PACK_JOBS).toHaveLength(7);
  });

  it('says what each one is and when to use it', () => {
    for (const p of PACKS) {
      expect(p.what.length, p.name).toBeGreaterThan(10);
      expect(p.use.length, p.name).toBeGreaterThan(10);
      expect(p.what.endsWith('.') && p.use.endsWith('.'), p.name).toBe(true);
    }
  });

  it('the devices built into Suite are the Suite-only ones the site already tags', () => {
    for (const p of PACKS.filter((x) => x.mb === null)) {
      expect(p.job).toBe('Suite devices');
      expect(suiteOnly(p.name), p.name).toBeDefined();
    }
    for (const p of PACKS.filter((x) => x.job === 'Suite devices')) {
      expect(suiteOnly(p.name), p.name).toBeDefined();
    }
  });

  it('formats sizes the way you would say them', () => {
    expect(formatSize(4717.6)).toBe('4.7 GB');
    expect(formatSize(497.5)).toBe('498 MB');
    expect(formatSize(1.6)).toBe('1.6 MB');
    // About 37 GB to download everything.
    expect(totalPackMb / 1000).toBeGreaterThan(37);
    expect(totalPackMb / 1000).toBeLessThan(38);
  });
});
