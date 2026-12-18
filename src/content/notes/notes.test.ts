/**
 * @file src/content/notes/notes.test.ts
 * @author Asifur Rahman
 * @description Unit tests for the Notes content: loads each .mdx file the way a build-time index
 * would, checks that every note sits on exactly one shelf with a summary, that each note's meta is
 * valid and its body renders with anchors that match its outline, and that links between notes
 * point at notes that exist.
 */

import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { evaluate } from '@mdx-js/mdx';
import { createElement } from 'react';
import * as runtime from 'react/jsx-runtime';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { noteMdxComponents } from '@/components/notes/noteMdxComponents';
import { SHELVES } from '../notesShelves';
import { parseNoteMeta } from './meta';
import { outlineOf } from './outline';
import { NOTE_SUMMARIES } from './summaries';

// Reads the notes straight from the .mdx files, the way a build-time index would.
const dir = fileURLToPath(new URL('.', import.meta.url));
const files = readdirSync(dir)
  .filter((f) => f.endsWith('.mdx'))
  .sort();

async function load(file: string) {
  const source = readFileSync(`${dir}/${file}`, 'utf8');
  const mod = await evaluate(source, { ...runtime, baseUrl: import.meta.url });
  return { source, meta: parseNoteMeta(mod.meta, file), Content: mod.default };
}

describe('Notes content', () => {
  it('has fifty-three notes, each on exactly one of the seven shelves', () => {
    expect(files).toHaveLength(53);
    const ids = files.map((f) => f.replace(/\.mdx$/, '')).sort();
    const shelved = SHELVES.flatMap((s) => s.notes.map((n) => n.slug));
    expect([...shelved].sort()).toEqual(ids);
    expect(SHELVES.map((s) => s.notes.length)).toEqual([8, 8, 10, 4, 2, 10, 11]);
  });

  it('has one short summary for every note, and none for notes that do not exist', () => {
    const ids = files.map((f) => f.replace(/\.mdx$/, '')).sort();
    expect(Object.keys(NOTE_SUMMARIES).sort()).toEqual(ids);
    for (const [id, line] of Object.entries(NOTE_SUMMARIES)) {
      expect(line.length, `${id}: "${line}"`).toBeLessThanOrEqual(70);
    }
  });

  it.each(files)('%s has a matching id and renders steps', async (file) => {
    const { source, meta, Content } = await load(file);
    expect(`${meta.id}.mdx`).toBe(file);
    expect(source).toMatch(/^## /m);
    const html = renderToStaticMarkup(createElement(Content, { components: noteMdxComponents }));
    // Steps and points as lists, or terms as a term table (<Terms>).
    expect(html).toMatch(/<(ol|ul) role="list"|role="table"/);
    expect(html).toMatch(/<strong|class="ref-term/);
    // Every section heading has the anchor the "On this page" outline links to, once.
    const { sections } = outlineOf(source);
    expect(sections.length).toBeGreaterThan(0);
    expect(new Set(sections.map((x) => x.id)).size).toBe(sections.length);
    for (const { id } of sections) expect(html).toContain(`<h2 id="${id}"`);
  });

  it('turns every <Terms> list into a table with one row per bold term', async () => {
    for (const f of files) {
      const { source, Content } = await load(f);
      const blocks = [...source.matchAll(/<Terms label="([^"]+)"[^>]*>([\s\S]*?)<\/Terms>/g)];
      if (!blocks.length) continue;
      const html = renderToStaticMarkup(createElement(Content, { components: noteMdxComponents }));
      let items = 0;
      for (const [, label, list] of blocks) {
        const n = (list!.match(/^\s*- \*\*/gm) ?? []).length;
        expect(n, `${f}: ${label}`).toBeGreaterThan(0);
        expect(html, `${f}: ${label}`).toContain(`role="table" aria-label="${label}"`);
        items += n;
      }
      expect(html.match(/class="ref-term/g)?.length, f).toBe(items);
    }
  });

  it('links between notes point at notes that exist', () => {
    const ids = new Set(files.map((f) => f.replace(/\.mdx$/, '')));
    for (const f of files) {
      const source = readFileSync(`${dir}/${f}`, 'utf8');
      for (const [, id] of source.matchAll(/\/notes\/([a-z0-9-]+)/g)) {
        expect(ids.has(id!), `${f} links to /notes/${id}`).toBe(true);
      }
    }
  });
});
