/**
 * @file src/content/notes/outline.ts
 * @author Asifur Rahman
 * @description Reads a note's .mdx source for what the page layout needs before rendering: its
 * `##` sections (for "On this page" and the section counts on the notes home) and the other
 * notes it links to (for "Related notes"). Server-only: it reads files, at build time.
 *
 * Counting from the source keeps the numbers right when a note changes; nothing is typed by hand.
 */

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { headingId } from './meta';

export interface NoteOutline {
  sections: readonly { id: string; title: string }[];
  /** Ids of the notes this one links to, in the order they first appear. */
  links: readonly string[];
}

/** Markdown and JSX inline marks a heading might carry, removed for display. */
const plain = (s: string) =>
  s
    .replace(/<[^>]+>/g, '')
    .replace(/[*_`]/g, '')
    .trim();

export function outlineOf(source: string): NoteOutline {
  const sections = [...source.matchAll(/^## (.+)$/gm)].map(([, raw]) => {
    const title = plain(raw ?? '');
    return { id: headingId(title), title };
  });
  const links = [...new Set([...source.matchAll(/\/notes\/([a-z0-9-]+)/g)].map(([, id]) => id!))];
  return { sections, links };
}

const cache = new Map<string, NoteOutline>();

/** The outline of the note with this id. */
export function noteOutline(id: string): NoteOutline {
  let hit = cache.get(id);
  if (!hit) {
    const file = join(process.cwd(), 'src/content/notes', `${id}.mdx`);
    hit = outlineOf(readFileSync(file, 'utf8'));
    cache.set(id, hit);
  }
  return hit;
}
