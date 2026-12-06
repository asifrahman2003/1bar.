/**
 * @file src/content/notes/meta.ts
 * @author Asifur Rahman
 * @description Types and groups for My notes. Safe to import from client components: it has no MDX
 * imports.
 *
 * Each note lives in `src/content/notes/<id>.mdx`. The file starts with one
 * `export const meta = { ... }` block (the fields of `NoteMeta`), followed by a plain Markdown
 * body: `##` section headings, each with a numbered (`1.`) or bulleted (`-`) list whose items
 * start with a **bold lead**. That keeps the notes easy to read at build time, for example for
 * the "Ask my notes" retrieval index.
 */

export const NOTE_GROUPS = [
  { id: 'make-a-track', title: 'Make a track', color: 'var(--color-amber)' },
  { id: 'sound-design', title: 'Sound design', color: 'var(--color-blue)' },
  { id: 'live-synths', title: 'Live’s synths', color: 'var(--color-orange)' },
  { id: 'house', title: 'House and genres', color: 'var(--color-pink)' },
  { id: 'vocals', title: 'Vocals', color: 'var(--color-lime)' },
  { id: 'audio-basics', title: 'Audio basics', color: 'var(--color-green)' },
  { id: 'engineering', title: 'Audio engineering', color: 'var(--color-violet)' },
] as const;

export type NoteGroupId = (typeof NOTE_GROUPS)[number]['id'];

/** A shortcut shown under "Keys used in this note": what it does, and the keys. */
export type NoteKey = readonly [label: string, keys: string];

export interface NoteMeta {
  /** Slug. Matches the file name and the URL hash on /notes. */
  id: string;
  title: string;
  group: NoteGroupId;
  /** Position in the side list, 1 to N with no gaps. */
  order: number;
  /** Which of the owner's notebooks it comes from, e.g. "Music production 1". */
  source: string;
  intro: string;
  /** The key phrase, shown highlighted. */
  tip: string;
  keys: readonly NoteKey[];
  video?: { label: string; url: string };
}

/** What the client side list needs about each note. */
export interface NoteListItem {
  id: string;
  title: string;
  group: NoteGroupId;
}

const GROUP_IDS = new Set<string>(NOTE_GROUPS.map((g) => g.id));

const isString = (v: unknown): v is string => typeof v === 'string' && v.length > 0;

/** Checks an MDX file's `meta` export and returns it typed. Throws with the file name if wrong. */
export function parseNoteMeta(raw: unknown, file: string): NoteMeta {
  const fail = (why: string): never => {
    throw new Error(`Bad meta in ${file}: ${why}`);
  };
  if (typeof raw !== 'object' || raw === null) return fail('missing `export const meta`');
  const m = raw as Record<string, unknown>;
  for (const field of ['id', 'title', 'source', 'intro', 'tip'] as const) {
    if (!isString(m[field])) fail(`\`${field}\` must be a non-empty string`);
  }
  if (!isString(m.group) || !GROUP_IDS.has(m.group)) fail('`group` is not a known group');
  if (typeof m.order !== 'number' || !Number.isInteger(m.order)) fail('`order` must be an integer');
  const keys = m.keys;
  if (
    !Array.isArray(keys) ||
    !keys.every((k) => Array.isArray(k) && k.length === 2 && isString(k[0]) && isString(k[1]))
  ) {
    fail('`keys` must be a list of [label, keys] pairs');
  }
  const video = m.video as Record<string, unknown> | undefined;
  if (video !== undefined && (!isString(video.label) || !isString(video.url))) {
    fail('`video` needs a label and a url');
  }
  return m as unknown as NoteMeta;
}
