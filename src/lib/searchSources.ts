/**
 * @file src/lib/searchSources.ts
 * @author Asifur Rahman
 * @description Gathers everything the search index is built from, straight from the source files:
 * the nav, each page's `<Section>` tags, the notes' MDX, and the device and Pack data. Exports
 * `readSearchSources`, with one reader function per source.
 *
 * Node only (it reads files), so nothing in the app imports it: the generator script and the
 * index test do. Section titles are mostly references into `src/content` (`title={EQ_INTRO.title}`),
 * so the page reader follows the page's imports and reads the real value.
 */

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { MIDI_EFFECTS } from '@/content/chords';
import { SUITE_ONLY } from '@/content/editions';
import { INFO_PAGES } from '@/content/legal';
import { LIVE_SYNTHS } from '@/content/liveSynths';
import { parseNoteMeta } from '@/content/notes/meta';
import { NOTE_ORDER, shelfOf } from '@/content/notesShelves';
import { PACKS } from '@/content/packs';
import { SEARCH_DEVICES, SEARCH_KEYWORDS, SEARCH_PAGE_TEXT, SEARCH_VIEWS } from '@/content/search';
// The index file by name: the generator's loader does not resolve a folder to its index.
import { DEVICE_GUIDES } from '@/content/devices/index';
import { ALL_PAGES, navItemFor } from '@/content/site';
import { pageFile } from './routeFiles';
import { SUITE_GUIDE } from '@/content/suite';
import type {
  SearchSources,
  SourceDevice,
  SourceNote,
  SourcePack,
  SourcePage,
  SourceSection,
} from './searchIndex';

const ROOT = fileURLToPath(new URL('../..', import.meta.url));
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');

/** Every page in the nav, then the info pages from the footer. */
export function readPages(): SourcePage[] {
  const nav = ALL_PAGES.map((p): SourcePage => {
    const lines = [p.description, SEARCH_PAGE_TEXT[p.href]].flatMap((l) => (l ? [l] : []));
    return {
      href: p.href,
      label: p.label,
      description: lines.map((l) => (/[.!?]$/.test(l) ? l : `${l}.`)).join(' '),
    };
  });
  const info = INFO_PAGES.map((p): SourcePage => ({
    href: p.href,
    label: p.label,
    description: p.intro,
    alias: p.title,
  }));
  return [...nav, ...info];
}

/** The text of a JSX opening tag, from just after its name to its closing `>`. */
function openingTag(source: string, from: number): string {
  let depth = 0;
  let quote = '';
  for (let i = from; i < source.length; i++) {
    const ch = source.charAt(i);
    if (quote) {
      if (ch === quote) quote = '';
    } else if (ch === '"' || ch === "'" || ch === '`') quote = ch;
    else if (ch === '{') depth += 1;
    else if (ch === '}') depth -= 1;
    else if (ch === '>' && depth === 0) return source.slice(from, i);
  }
  throw new Error('Unclosed JSX tag.');
}

/** The value of a JSX attribute: `{ text }` for `a="…"`, `{ code }` for `a={…}`. */
function attribute(tag: string, name: string): { text?: string; code?: string } | null {
  const at = new RegExp(`(?:^|\\s)${name}=`).exec(tag);
  if (!at) return null;
  const start = at.index + at[0].length;
  if (tag.charAt(start) === '"') return { text: tag.slice(start + 1, tag.indexOf('"', start + 1)) };
  let depth = 0;
  for (let i = start; i < tag.length; i++) {
    if (tag.charAt(i) === '{') depth += 1;
    else if (tag.charAt(i) === '}' && --depth === 0)
      return { code: tag.slice(start + 1, i).trim() };
  }
  return null;
}

type Scope = Record<string, unknown>;
/** Where each name a page imports from `src/content` comes from. */
type Imports = Map<string, { module: string; name: string }>;

function contentImports(source: string): Imports {
  const imports: Imports = new Map();
  for (const m of source.matchAll(/import\s*\{([^}]+)\}\s*from\s*'@\/content\/([\w/]+)'/g)) {
    for (const part of (m[1] ?? '').split(',')) {
      const [name, alias] = part.trim().split(/\s+as\s+/);
      if (name && !name.startsWith('type ')) {
        imports.set(alias ?? name, { module: m[2] ?? '', name });
      }
    }
  }
  return imports;
}

/**
 * Reads a dotted reference such as `s.rhythm.title`. The first name is an import, or a local
 * `const s = CHORDS_SECTIONS;` or `const { waves } = SYNTH_COPY;`, which are followed in turn.
 * A content module is only loaded when a title needs it.
 */
async function resolve(code: string, source: string, imports: Imports): Promise<unknown> {
  const [root = '', ...path] = code.split('.');
  let value: unknown;
  const from = imports.get(root);
  if (from) {
    // A content module is a file (`content/chords.ts`) or a folder with an index (`content/devices`).
    const asFile = join(ROOT, 'src/content', `${from.module}.ts`);
    const file = existsSync(asFile) ? asFile : join(ROOT, 'src/content', from.module, 'index.ts');
    value = ((await import(/* @vite-ignore */ file)) as Scope)[from.name];
  } else {
    const plain = new RegExp(`const ${root} = ([\\w.]+);`).exec(source);
    const picked = [...source.matchAll(/const \{([^}]+)\} = ([\w.]+);/g)].find((m) =>
      (m[1] ?? '').split(',').some((n) => n.trim() === root),
    );
    if (plain?.[1]) value = await resolve(plain[1], source, imports);
    else if (picked?.[2]) {
      value = ((await resolve(picked[2], source, imports)) as Scope | undefined)?.[root];
    } else return undefined;
  }
  for (const key of path) value = (value as Scope | undefined)?.[key];
  return value;
}

/** A string attribute's value, whether it is written out or is a reference into the content. */
async function stringOf(
  tag: string,
  name: string,
  source: string,
  imports: Imports,
): Promise<string | undefined> {
  const attr = attribute(tag, name);
  if (!attr) return undefined;
  if (attr.text !== undefined) return attr.text;
  const code = attr.code ?? '';
  // A title built from JSX (`<>{s.loops.title} <KeyName /></>`): take the first reference in it.
  const whole = /^[\w.]+$/.test(code);
  const ref = whole ? code : /\{([\w.]+)\}/.exec(code)?.[1];
  const value = ref ? await resolve(ref, source, imports) : undefined;
  if (typeof value !== 'string') return undefined;
  // "Starting loops in" + the key: without the key, drop the word left hanging.
  return whole ? value : value.replace(/,?\s+(?:in|from|of|for)$/, '');
}

/**
 * Each page's sections: every `<Section>` (or `<ChordsSection>`) in the page's `page.tsx`, then
 * the views of a page split into views (v3), from `SEARCH_VIEWS`.
 */
export async function readSections(): Promise<SourceSection[]> {
  const out: SourceSection[] = [];
  const views = new Set(Object.keys(SEARCH_VIEWS));
  for (const page of ALL_PAGES) {
    const file = pageFile(page.href);
    const source = read(file);
    const imports = contentImports(source);
    for (const m of source.matchAll(/<(?:Section|ChordsSection)\b/g)) {
      const tag = openingTag(source, m.index + m[0].length);
      const id = attribute(tag, 'id')?.text;
      const title = await stringOf(tag, 'title', source, imports);
      if (!id || !title) {
        throw new Error(
          `${file}: could not read the id and title of a <Section>${id ? ` (id "${id}")` : ''}. ` +
            'Use a plain string or a reference into src/content, or teach searchSources.ts the new form.',
        );
      }
      out.push({
        page: page.href,
        id,
        title,
        intro: await stringOf(tag, 'intro', source, imports),
      });
    }
    // The first view is the page itself, which has its own entry.
    for (const v of navItemFor(page.href)?.views.slice(1) ?? []) {
      const href = `${page.href}?view=${v.id}`;
      const text = SEARCH_VIEWS[href];
      if (!text) continue;
      views.delete(href);
      out.push({ page: page.href, id: v.id, href, title: text.title, intro: text.intro });
    }
  }
  if (views.size) {
    throw new Error(
      `SEARCH_VIEWS lists ${[...views].join(', ')}, but no page has that view in src/content/site.ts.`,
    );
  }
  return out;
}

/** Every note, read from its .mdx file: the `meta` block, then the Markdown body. */
export function readNotes(): SourceNote[] {
  const dir = 'src/content/notes';
  return readdirSync(join(ROOT, dir))
    .filter((f) => f.endsWith('.mdx'))
    .sort()
    .map((file) => {
      const source = read(`${dir}/${file}`);
      const block = /^export const meta = (\{[\s\S]*?\n\});\n/.exec(source);
      if (!block?.[1]) throw new Error(`${dir}/${file} does not start with \`export const meta\`.`);
      // The block is a plain object literal in our own source file; evaluating it is the
      // simplest way to read multi-line strings and escapes exactly as the app will.
      const meta = parseNoteMeta(new Function(`return (${block[1]});`)(), file);
      return {
        id: meta.id,
        title: meta.title,
        group: shelfOf(meta.id)?.shelf.title ?? 'Notes',
        order: NOTE_ORDER.indexOf(meta.id) + 1,
        intro: meta.intro,
        tip: meta.tip,
        body: source.slice(block[0].length),
        keys: meta.keys.map(([label]) => label),
      };
    });
}

/**
 * Live's devices: those with a guide page (/devices/<slug>) first, then the synths (each has its own note), the other Suite-only devices (explained in
 * the Suite note), the MIDI effects on the Chords page, and the stock devices listed by hand in
 * `src/content/search.ts`.
 */
export function readDevices(): SourceDevice[] {
  const standard = new Map(SUITE_ONLY.map((d) => [d.name, d.standard]));
  const edition = (name: string) =>
    standard.has(name) ? ` Suite only. In Live Standard: ${standard.get(name)}.` : '';
  const synths = LIVE_SYNTHS.map((s): SourceDevice => ({
    name: s.name,
    href: `/notes/${s.note}`,
    text: `${s.best}${edition(s.name)}`,
    terms: [`${s.kind} synth`, s.sources, ...s.jobs],
  }));
  const taken = new Set(synths.map((s) => s.name));
  const suite = SUITE_GUIDE.filter((g) => !taken.has(g.name)).map((g): SourceDevice => ({
    name: g.name,
    href: '/notes/when-you-get-suite',
    text: `${g.what}${edition(g.name)}`,
    terms: [g.kind, g.job],
  }));
  const midi = MIDI_EFFECTS.map((m): SourceDevice => ({
    name: m.name,
    href: '/chords?view=midi-effects',
    text: m.what,
    terms: ['MIDI effect'],
  }));
  // A device with its own guide page links there; the other sources fill in the rest.
  const guides = DEVICE_GUIDES.map((g): SourceDevice => ({
    name: g.name,
    href: `/devices/${g.slug}`,
    text: `${g.what}${edition(g.name)}`,
    terms: [g.kind, g.family, ...g.guide.goodOn],
  }));
  const guided = new Set(guides.map((g) => g.name));
  const others = [...synths, ...suite, ...midi, ...SEARCH_DEVICES].filter(
    (d) => !guided.has(d.name),
  );
  return [...guides, ...others];
}

/** The Packs that come with Live Suite, all explained in one note. */
export function readPacks(): SourcePack[] {
  return PACKS.map((p) => ({ name: p.name, text: p.what, job: p.job }));
}

/** Everything `buildSearchIndex` needs, read fresh from the source files. */
export async function readSearchSources(): Promise<SearchSources> {
  return {
    pages: readPages(),
    sections: await readSections(),
    notes: readNotes(),
    devices: readDevices(),
    packs: readPacks(),
    packsNote: 'suite-packs',
    keywords: SEARCH_KEYWORDS,
  };
}
