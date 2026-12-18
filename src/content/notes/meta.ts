/**
 * @file src/content/notes/meta.ts
 * @author Asifur Rahman
 * @description Types for Notes and the meta parser. Safe to import from client components: it
 * has no MDX imports. Which shelf a note is on, and its place there, live in
 * src/content/notesShelves.ts.
 *
 * Each note lives in `src/content/notes/<id>.mdx`. The file starts with one
 * `export const meta = { ... }` block (the fields of `NoteMeta`), followed by a plain Markdown
 * body: `##` section headings, each with a numbered (`1.`) or bulleted (`-`) list whose items
 * start with a **bold lead**. That keeps the notes easy to read at build time, for example for
 * the site search index.
 */

/** A shortcut shown under "Keys used in this note": what it does, and the keys. */
export type NoteKey = readonly [label: string, keys: string];

export interface NoteMeta {
  /** Slug. Matches the file name and the URL, /notes/<id>. */
  id: string;
  title: string;
  /** Which of the owner's notebooks it comes from, e.g. "Music production 1". */
  source: string;
  intro: string;
  /** The key phrase, shown highlighted. */
  tip: string;
  keys: readonly NoteKey[];
  video?: { label: string; url: string };
}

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

/**
 * The anchor id of a note section, from its `##` heading text: "EQ in depth: Q" → "eq-in-depth-q".
 * The page outline and the rendered heading both use it, so links match.
 */
export function headingId(text: string): string {
  return (
    text
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'section'
  );
}
