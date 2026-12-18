/**
 * @file src/lib/searchIndex.ts
 * @author Asifur Rahman
 * @description Builds the search index from plain data: pages, page sections, notes, Live's
 * devices and Packs, plus the hand-written keywords. Exports `buildSearchIndex` and the helpers
 * that read a note's Markdown.
 *
 * Pure: `searchSources.ts` does the file reading, this file only shapes what it is given. The
 * result is written to `src/content/searchIndex.generated.json` by `npm run search:index`, and a
 * test rebuilds it and fails when the committed file is out of date.
 */

import type { SearchEntry, SearchIndexFile } from './search';

export interface SourcePage {
  href: string;
  label: string;
  /** The one-liner from the nav, plus any extra line written for search. */
  description?: string;
  /** Another name for the page, such as an info page's full title. */
  alias?: string;
}

export interface SourceSection {
  /** The page's href, e.g. `/mix`. */
  page: string;
  /** The section's element id, so `/mix#eq` lands on it, or the view id of a page view. */
  id: string;
  /** Where it lives when that is not `<page>#<id>`: a page view, `/bass?view=notes`. */
  href?: string;
  title: string;
  intro?: string;
}

/** The address of a section: `/mix#eq`, or a page view's own `/bass?view=notes`. */
export const sectionHref = (s: SourceSection): string => s.href ?? `${s.page}#${s.id}`;

export interface SourceNote {
  id: string;
  title: string;
  /** The title of its group, e.g. "Audio engineering". */
  group: string;
  order: number;
  intro: string;
  tip: string;
  /** The note's Markdown, after the `meta` block. */
  body: string;
  /** Labels of the shortcuts listed under the note. */
  keys: readonly string[];
}

export interface SourceDevice {
  name: string;
  /** Where the device is explained: `/notes/drift`, `/chords#midifx`. */
  href: string;
  text: string;
  /** What it is and what it is for, in a few words each: "FM synth", "Bass". */
  terms?: readonly string[];
}

export interface SourcePack {
  name: string;
  text: string;
  /** The job it is filed under, e.g. "Drums and percussion". */
  job: string;
}

export interface SearchSources {
  pages: readonly SourcePage[];
  sections: readonly SourceSection[];
  notes: readonly SourceNote[];
  devices: readonly SourceDevice[];
  packs: readonly SourcePack[];
  /** The note that lists the Packs. */
  packsNote: string;
  /** Extra words per target, keyed by href. Each href must be a page, section or note. */
  keywords: Readonly<Record<string, readonly string[]>>;
}

/** Markdown and MDX inline syntax, taken out so a heading reads as plain words. */
export function plainText(markdown: string): string {
  return markdown
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, '')
    .replace(/[*_`]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** A note's section titles: its `##` and `###` headings and the titles of its `<More>` blocks. */
export function noteHeadings(body: string): string[] {
  const out: string[] = [];
  for (const line of body.split('\n')) {
    const heading = /^#{2,3}\s+(.+)$/.exec(line);
    const more = /^<More\s+title="([^"]+)"/.exec(line.trim());
    const text = heading?.[1] ?? more?.[1];
    if (text) out.push(plainText(text));
  }
  return [...new Set(out)];
}

const MAX_TERM_LENGTH = 32;

/**
 * The bold lead of each list item ("- **Parallel compression.** A squashed copy…"). The notes
 * are written so that every item opens with one, which makes the leads a ready-made list of the
 * terms a note explains.
 */
export function noteTerms(body: string): string[] {
  const out: string[] = [];
  for (const line of body.split('\n')) {
    const lead = /^\s*(?:[-*]|\d+\.)\s+\*\*(.+?)\*\*/.exec(line);
    if (!lead?.[1]) continue;
    const term = plainText(lead[1]).replace(/[.:,;!?]+$/, '');
    if (term.length > 1 && term.length <= MAX_TERM_LENGTH) out.push(term);
  }
  return [...new Set(out)];
}

/**
 * Drops blanks and repeats (ignoring case), and anything the entry already says in its title or
 * in `taken` (a term that is already a keyword).
 */
function tidyKeywords(
  words: readonly string[],
  title: string,
  taken: readonly string[] = [],
): string[] {
  const seen = new Set([title, ...taken].map((w) => w.toLowerCase()));
  const out: string[] = [];
  for (const raw of words) {
    const word = raw.trim();
    const key = word.toLowerCase();
    if (!word || seen.has(key)) continue;
    seen.add(key);
    out.push(word);
  }
  return out;
}

const slug = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

/** Leaves out empty optional fields, so the JSON stays small and the same every time. */
function entry(e: SearchEntry): SearchEntry {
  const out: SearchEntry = { id: e.id, kind: e.kind, title: e.title, href: e.href, where: e.where };
  if (e.text) out.text = e.text;
  if (e.headings?.length) out.headings = e.headings;
  if (e.keywords?.length) out.keywords = e.keywords;
  if (e.terms?.length) out.terms = e.terms;
  return out;
}

/** What every source needs to say where a result goes, and to pick up hand-written keywords. */
interface BuildContext {
  src: SearchSources;
  /** The words for "this result takes you to …". Throws when `href` leads nowhere. */
  whereOf: (href: string, what: string) => string;
  /** The hand-written keywords for a page, section or note, marking them as used. */
  keywordsFor: (href: string) => readonly string[];
  noteById: ReadonlyMap<string, SourceNote>;
  pageLabel: ReadonlyMap<string, string>;
  sectionHrefs: ReadonlySet<string>;
}

function pageEntries({ src, keywordsFor }: BuildContext): SearchEntry[] {
  return src.pages.map((p) =>
    entry({
      id: `page:${p.href}`,
      kind: 'page',
      title: p.label,
      href: p.href,
      where: 'Page',
      text: p.description,
      keywords: tidyKeywords([...(p.alias ? [p.alias] : []), ...keywordsFor(p.href)], p.label),
    }),
  );
}

function sectionEntries({ src, keywordsFor, pageLabel }: BuildContext): SearchEntry[] {
  return src.sections.map((s) => {
    const href = sectionHref(s);
    const label = pageLabel.get(s.page);
    if (!label) throw new Error(`Section ${href} is on a page that is not in the page list.`);
    return entry({
      id: `section:${href}`,
      kind: 'section',
      title: s.title,
      href,
      where: `${label} page`,
      text: s.intro,
      keywords: tidyKeywords(keywordsFor(href), s.title),
    });
  });
}

function noteEntries({ src, keywordsFor }: BuildContext): SearchEntry[] {
  return [...src.notes]
    .sort((a, b) => a.order - b.order || (a.id < b.id ? -1 : 1))
    .map((n) => {
      const href = `/notes/${n.id}`;
      const keywords = tidyKeywords(keywordsFor(href), n.title);
      return entry({
        id: `note:${n.id}`,
        kind: 'note',
        title: n.title,
        href,
        where: `Notes · ${n.group}`,
        text: `${n.intro} ${n.tip}`,
        headings: noteHeadings(n.body),
        keywords,
        terms: tidyKeywords([...noteTerms(n.body), ...n.keys], n.title, keywords),
      });
    });
}

function deviceEntries({ src, whereOf, noteById }: BuildContext): SearchEntry[] {
  const names = new Set<string>();
  return [...src.devices]
    .sort((a, b) => (a.name.toLowerCase() < b.name.toLowerCase() ? -1 : 1))
    .map((d) => {
      if (names.has(d.name)) throw new Error(`The device "${d.name}" is listed twice.`);
      names.add(d.name);
      const where = whereOf(d.href, `The device "${d.name}"`);
      const note = d.href.startsWith('/notes/')
        ? noteById.get(d.href.slice('/notes/'.length))
        : undefined;
      // A device may only point at a note that really talks about it.
      if (note && !`${note.title}\n${note.body}`.toLowerCase().includes(d.name.toLowerCase())) {
        throw new Error(`The device "${d.name}" points at ${d.href}, which never mentions it.`);
      }
      return entry({
        id: `device:${slug(d.name)}`,
        kind: 'device',
        title: d.name,
        href: d.href,
        where,
        text: d.text,
        terms: tidyKeywords(d.terms ?? [], d.name),
      });
    });
}

function packEntries({ src, whereOf }: BuildContext): SearchEntry[] {
  // Some Packs are Suite devices, which already have a device entry: one result is enough.
  const devices = new Set(src.devices.map((d) => d.name));
  const packs = src.packs.filter((p) => !devices.has(p.name));
  if (packs.length === 0) return [];
  const href = `/notes/${src.packsNote}`;
  const where = whereOf(href, 'The Packs list');
  return packs.map((p) =>
    entry({
      id: `pack:${slug(p.name)}`,
      kind: 'pack',
      title: p.name,
      href,
      where,
      text: p.text,
      terms: tidyKeywords(['Pack', p.job], p.name),
    }),
  );
}

/**
 * One function per source of entries, in the order they appear in the file. To index something
 * new (say, a page per device), add its data to `SearchSources` and its function here.
 */
const ENTRY_SOURCES: readonly ((ctx: BuildContext) => SearchEntry[])[] = [
  pageEntries,
  sectionEntries,
  noteEntries,
  deviceEntries,
  packEntries,
];

/**
 * Builds the index. The order is fixed (pages in nav order, their sections in page order, notes
 * in list order, devices by name, Packs in list order), so the same sources always give the same
 * file. Throws when a keyword or a device points at something that is not
 * there, which is how renamed notes and sections get noticed.
 */
export function buildSearchIndex(src: SearchSources): SearchIndexFile {
  const pageLabel = new Map(src.pages.map((p) => [p.href, p.label]));
  const noteById = new Map(src.notes.map((n) => [n.id, n]));
  const sectionHrefs = new Set(src.sections.map(sectionHref));
  const usedKeywords = new Set<string>();
  const ctx: BuildContext = {
    src,
    noteById,
    pageLabel,
    sectionHrefs,
    keywordsFor: (href) => {
      usedKeywords.add(href);
      return src.keywords[href] ?? [];
    },
    whereOf: (href, what) => {
      const [address = '', hash] = href.split('#');
      // A page view, `/bass?view=notes`, must be one of the indexed views.
      const [path = '', query] = address.split('?');
      if (query && !sectionHrefs.has(address)) {
        throw new Error(`${what} points at ${href}, but ${path} has no view "${query}".`);
      }
      // A device guide's own page: /devices/<slug>.
      if (path.startsWith('/devices/') && !hash) return 'Devices page';
      // A note's own page: /notes/<id>.
      if (path.startsWith('/notes/')) {
        const id = path.slice('/notes/'.length);
        const note = noteById.get(id);
        if (!note) throw new Error(`${what} points at ${href}, but there is no note "${id}".`);
        return `Notes · ${note.title}`;
      }
      const label = pageLabel.get(path);
      if (!label) throw new Error(`${what} points at ${href}, but there is no page ${path}.`);
      if (hash && !sectionHrefs.has(href)) {
        throw new Error(`${what} points at ${href}, but ${path} has no section "${hash}".`);
      }
      return `${label} page`;
    },
  };

  const entries = ENTRY_SOURCES.flatMap((source) => source(ctx));

  for (const href of Object.keys(src.keywords)) {
    if (!usedKeywords.has(href)) {
      throw new Error(`Keywords are set for ${href}, but nothing in the index has that address.`);
    }
  }
  const ids = new Set<string>();
  for (const e of entries) {
    if (ids.has(e.id)) throw new Error(`Two search entries share the id "${e.id}".`);
    ids.add(e.id);
  }
  return { entries };
}
