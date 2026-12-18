/**
 * @file src/content/process.test.ts
 * @author Asifur Rahman
 * @description Unit tests for the stages of a track: nine in order, each opening with a tool, and
 * every link pointing at a page, note or lesson that exists.
 */

import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { DEFAULT_STAGE, PROCESS } from './process';
import { NAV_ITEMS } from './site';

const pages = NAV_ITEMS.map((p) => p.href);

describe('process stages', () => {
  it('has nine stages numbered in order, starting with the idea', () => {
    expect(PROCESS.map((s) => s.n)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    expect(PROCESS[DEFAULT_STAGE]?.name).toBe('Idea');
  });

  it('gives each stage two to four links, starting with the tool the landing page opens', () => {
    for (const s of PROCESS) {
      expect(s.links.length, s.name).toBeGreaterThanOrEqual(2);
      expect(s.links.length, s.name).toBeLessThanOrEqual(4);
      expect(s.links[0]?.kind, s.name).toBe('tool');
      expect(new Set(s.links.map((l) => l.href)).size, s.name).toBe(s.links.length);
    }
  });

  it('links tools to pages in the nav, notes to notes that exist, and lessons to Ableton', () => {
    for (const link of PROCESS.flatMap((s) => s.links)) {
      if (link.kind === 'tool') {
        expect(pages, link.href).toContain(link.href.split(/[#?]/)[0]);
      } else if (link.kind === 'note') {
        const id = link.href.replace('/notes/', '');
        const file = fileURLToPath(new URL(`./notes/${id}.mdx`, import.meta.url));
        expect(existsSync(file), link.href).toBe(true);
      } else {
        expect(link.href).toMatch(/^https:\/\/learningmusic\.ableton\.com\/.+\.html$/);
      }
    }
  });
});
