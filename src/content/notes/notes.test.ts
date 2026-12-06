/**
 * @file src/content/notes/notes.test.ts
 * @author Asifur Rahman
 * @description Unit tests for the My notes content: loads each .mdx file the way a build-time index
 * would, checks the note count per group, that each note's meta is valid and its body renders, and
 * that links between notes point at notes that exist.
 */

import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { evaluate } from '@mdx-js/mdx';
import { createElement } from 'react';
import * as runtime from 'react/jsx-runtime';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { noteMdxComponents } from '@/components/notes/noteMdxComponents';
import { NOTE_GROUPS, parseNoteMeta, type NoteMeta } from './meta';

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

describe('My notes content', () => {
  it('has fifty-two notes in the seven groups', async () => {
    expect(files).toHaveLength(52);
    const metas: NoteMeta[] = [];
    for (const f of files) metas.push((await load(f)).meta);
    const counts = NOTE_GROUPS.map((g) => metas.filter((m) => m.group === g.id).length);
    expect(counts).toEqual([8, 7, 10, 4, 2, 10, 11]);
    expect(metas.map((m) => m.order).sort((a, b) => a - b)).toEqual(
      Array.from({ length: 52 }, (_, i) => i + 1),
    );
  });

  it.each(files)('%s has a matching id and renders steps', async (file) => {
    const { source, meta, Content } = await load(file);
    expect(`${meta.id}.mdx`).toBe(file);
    expect(source).toMatch(/^## /m);
    const html = renderToStaticMarkup(createElement(Content, { components: noteMdxComponents }));
    expect(html).toMatch(/<(ol|ul) role="list"/);
    expect(html).toContain('<strong');
  });

  it('links between notes point at notes that exist', () => {
    const ids = new Set(files.map((f) => f.replace(/\.mdx$/, '')));
    for (const f of files) {
      const source = readFileSync(`${dir}/${f}`, 'utf8');
      for (const [, id] of source.matchAll(/\]\(\/notes#([a-z0-9-]+)\)/g)) {
        expect(ids.has(id!), `${f} links to /notes#${id}`).toBe(true);
      }
    }
  });
});
