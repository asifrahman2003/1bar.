/**
 * @file src/lib/search.ts
 * @author Asifur Rahman
 * @description The site-wide search: the shape of an index entry, and a pure ranking function that
 * turns a typed query into grouped results with the matched text marked for highlighting.
 *
 * Matching ignores case and accents, reads ♭ as b and ♯ as #, and needs every word of the query
 * to appear somewhere in an entry. A word that matches a title outranks one that only matches a
 * keyword, a heading, a term or the description. No DOM and no I/O, so it is unit tested directly.
 */

export type SearchKind = 'page' | 'section' | 'note' | 'device' | 'pack';

/** One thing you can search for and go to. */
export interface SearchEntry {
  /** Unique and stable: the kind plus a slug. */
  id: string;
  kind: SearchKind;
  title: string;
  href: string;
  /** Where the result takes you, in words: "Mix page", "Notes · Audio engineering". */
  where: string;
  /** A plain sentence or two, shown under the title. */
  text?: string;
  /** Headings inside the target, such as a note's `##` sections. */
  headings?: readonly string[];
  /** Hand-written words that should find it: other names and the terms people type. */
  keywords?: readonly string[];
  /**
   * What the target covers, collected from the content itself (a note's bold leads, a device's
   * jobs). There are many and some are generic, so they count for less than a keyword.
   */
  terms?: readonly string[];
}

/** The committed index file: `src/content/searchIndex.generated.json`. */
export interface SearchIndexFile {
  entries: readonly SearchEntry[];
}

export type SearchGroupId = 'pages' | 'notes' | 'devices';

/** How results are grouped in the dialog, in their default order. */
export const SEARCH_GROUPS: readonly {
  id: SearchGroupId;
  label: string;
  kinds: readonly SearchKind[];
}[] = [
  { id: 'pages', label: 'Pages and tools', kinds: ['page', 'section'] },
  { id: 'notes', label: 'Notes', kinds: ['note'] },
  { id: 'devices', label: 'Devices and packs', kinds: ['device', 'pack'] },
];

/** A stretch of matched text: `[start, end)` offsets into the string as shown. */
export type Range = readonly [start: number, end: number];

/** The line under a result's title that shows what matched, when it was not the title. */
export interface SearchDetail {
  /**
   * `heading`: a section of the target. `keyword`: another name for it, or a term it covers.
   * `text`: its description.
   */
  from: 'heading' | 'keyword' | 'text';
  text: string;
  ranges: readonly Range[];
}

export interface SearchHit {
  entry: SearchEntry;
  score: number;
  /** Matches inside `entry.title`. */
  title: readonly Range[];
  /** Matches inside `entry.where`. */
  where: readonly Range[];
  detail: SearchDetail | null;
}

export interface SearchGroup {
  id: SearchGroupId;
  label: string;
  /** The best hits, at most `perGroup` of them. */
  hits: readonly SearchHit[];
  /** How many entries matched in this group, including the ones cut by the cap. */
  total: number;
}

export interface SearchResults {
  /** The query's words after normalising. Empty means "show the suggestions instead". */
  tokens: readonly string[];
  /** Groups that have hits, the group holding the best hit first. */
  groups: readonly SearchGroup[];
  /** Every entry that matched, before the caps. */
  total: number;
}

/** An entry with its searchable text normalised once, when the index loads. */
export interface PreparedEntry {
  entry: SearchEntry;
  /** Position in the index, used as the final tie-break so the order is stable. */
  order: number;
  title: string;
  where: string;
  text: string;
  headings: readonly string[];
  keywords: readonly string[];
  terms: readonly string[];
}

export type PreparedIndex = readonly PreparedEntry[];

/** Characters that people type differently from how the site writes them. */
const FOLD: Readonly<Record<string, string>> = {
  '♭': 'b',
  '♯': '#',
  '’': "'",
  '‘': "'",
  '“': '"',
  '”': '"',
  '–': '-',
  '—': '-',
  ' ': ' ',
};

/**
 * Lower-cases, strips accents and folds music and typographic characters, one character at a
 * time. The result is always exactly as long as the input, so an offset found in the normalised
 * text is the same offset in the original, which is what makes the highlight ranges line up.
 */
export function normalize(text: string): string {
  let out = '';
  for (let i = 0; i < text.length; i++) {
    const ch = text.charAt(i);
    const folded = FOLD[ch] ?? ch.normalize('NFD').charAt(0).toLowerCase();
    // Lower-casing can grow a character (İ becomes two); keep one in, one out.
    out += folded.length === 1 ? folded : folded.charAt(0) || ch;
  }
  return out;
}

const MAX_TOKENS = 8;

/** The words of a query: normalised, split on spaces and hyphens, without stray punctuation. */
export function tokenize(query: string): string[] {
  const words = normalize(query)
    .split(/[\s\-_,;:!?()"]+/)
    .map((w) => w.replace(/^[.'/]+|[.'/]+$/g, ''))
    .filter((w) => w.length > 0);
  return [...new Set(words)].slice(0, MAX_TOKENS);
}

/** Normalises every entry once, so each keystroke only compares strings. */
export function prepareIndex(entries: readonly SearchEntry[]): PreparedIndex {
  return entries.map((entry, order) => ({
    entry,
    order,
    title: normalize(entry.title),
    where: normalize(entry.where),
    text: normalize(entry.text ?? ''),
    headings: (entry.headings ?? []).map(normalize),
    keywords: (entry.keywords ?? []).map(normalize),
    terms: (entry.terms ?? []).map(normalize),
  }));
}

const WORD_CHAR = /[\p{L}\p{N}]/u;
const isWordChar = (ch: string) => ch !== '' && WORD_CHAR.test(ch);

/** How well a word sits in a string: 1 a whole word, 0.8 the start of a word, 0.4 inside one. */
type Quality = 0 | 0.4 | 0.8 | 1;

interface FieldMatch {
  quality: Quality;
  /** Every place the word matched at that quality. */
  ranges: Range[];
}

const NO_MATCH: FieldMatch = { quality: 0, ranges: [] };
const MAX_RANGES_PER_WORD = 6;

/**
 * Finds `token` in `hay` and keeps the best kind of match. Matches inside a word ("table" in
 * "Wavetable") only count when `inside` is set and the word has three or more letters, so "eq"
 * does not light up every "frequency".
 */
function findWord(hay: string, token: string, inside: boolean): FieldMatch {
  let best: Quality = 0;
  let ranges: Range[] = [];
  for (let at = hay.indexOf(token); at !== -1; at = hay.indexOf(token, at + 1)) {
    const end = at + token.length;
    const starts = !isWordChar(hay.charAt(at - 1));
    const ends = !isWordChar(hay.charAt(end));
    const quality: Quality = starts ? (ends ? 1 : 0.8) : inside && token.length >= 3 ? 0.4 : 0;
    if (quality === 0 || quality < best) continue;
    if (quality > best) {
      best = quality;
      ranges = [];
    }
    if (ranges.length < MAX_RANGES_PER_WORD) ranges.push([at, end]);
  }
  return best === 0 ? NO_MATCH : { quality: best, ranges };
}

/** Sorted, with overlapping and touching ranges joined. */
export function mergeRanges(ranges: readonly Range[]): Range[] {
  const sorted = [...ranges].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const out: [number, number][] = [];
  for (const [start, end] of sorted) {
    const last = out[out.length - 1];
    if (last && start <= last[1]) last[1] = Math.max(last[1], end);
    else out.push([start, end]);
  }
  return out;
}

/** Splits `text` into plain and matched parts, ready to render. */
export function highlightParts(
  text: string,
  ranges: readonly Range[],
): { text: string; hit: boolean }[] {
  const parts: { text: string; hit: boolean }[] = [];
  let at = 0;
  for (const [start, end] of mergeRanges(ranges)) {
    const from = Math.max(start, at);
    const to = Math.min(end, text.length);
    if (to <= from) continue;
    if (from > at) parts.push({ text: text.slice(at, from), hit: false });
    parts.push({ text: text.slice(from, to), hit: true });
    at = to;
  }
  if (at < text.length) parts.push({ text: text.slice(at), hit: false });
  return parts;
}

/** How much a match is worth, by where it was found. */
const WEIGHT = { title: 100, keyword: 70, heading: 60, term: 45, text: 25, where: 10 } as const;
/** A small push so that, on equal matches, a page comes before one of its sections, and so on. */
const KIND_BONUS: Readonly<Record<SearchKind, number>> = {
  page: 12,
  device: 8,
  section: 6,
  note: 6,
  pack: 0,
};
const KIND_ORDER: readonly SearchKind[] = ['page', 'section', 'note', 'device', 'pack'];

const EXCERPT_LEAD = 36;
const EXCERPT_LENGTH = 140;

/** Cuts a long description down to the part around its first match, keeping the ranges in step. */
function excerpt(text: string, ranges: readonly Range[]): { text: string; ranges: Range[] } {
  const first = ranges[0]?.[0] ?? 0;
  let start = 0;
  if (first > EXCERPT_LEAD + 12) {
    // Back up to the start of a word, so the excerpt does not open mid-word.
    const space = text.lastIndexOf(' ', first - EXCERPT_LEAD);
    start = space === -1 ? 0 : space + 1;
  }
  const end = Math.min(text.length, start + EXCERPT_LENGTH);
  const lead = start > 0 ? '…' : '';
  const shown = lead + text.slice(start, end) + (end < text.length ? '…' : '');
  const shifted = ranges
    .filter(([a, b]) => a >= start && b <= end)
    .map(([a, b]): Range => [a - start + lead.length, b - start + lead.length]);
  return { text: shown, ranges: shifted };
}

/** What one word of the query found in one entry. */
interface WordFound {
  score: number;
  inTitle: boolean;
  title: Range[];
  where: Range[];
  text: Range[];
  /** Index into the entry's headings, keywords or terms, with the ranges inside that string. */
  headings: ListMatch[];
  keywords: ListMatch[];
  terms: ListMatch[];
}

type ListMatch = [index: number, quality: Quality, ranges: Range[]];

/** Finds `token` in each string of a list; returns the matches and the best quality among them. */
function findInList(list: readonly string[], token: string): [ListMatch[], Quality] {
  const matches: ListMatch[] = [];
  let best: Quality = 0;
  list.forEach((item, i) => {
    const m = findWord(item, token, true);
    if (m.quality === 0) return;
    matches.push([i, m.quality, m.ranges]);
    if (m.quality > best) best = m.quality;
  });
  return [matches, best];
}

function findInEntry(p: PreparedEntry, token: string): WordFound | null {
  const title = findWord(p.title, token, true);
  const where = findWord(p.where, token, false);
  const text = findWord(p.text, token, false);
  const [headings, heading] = findInList(p.headings, token);
  const [keywords, keyword] = findInList(p.keywords, token);
  const [terms, term] = findInList(p.terms, token);
  // A title that opens with the word is the strongest signal there is.
  const titleScore = title.quality * WEIGHT.title + (title.ranges[0]?.[0] === 0 ? 15 : 0);
  const score = Math.max(
    titleScore,
    keyword * WEIGHT.keyword,
    heading * WEIGHT.heading,
    term * WEIGHT.term,
    text.quality * WEIGHT.text,
    where.quality * WEIGHT.where,
  );
  if (score === 0) return null;
  return {
    score,
    inTitle: title.quality > 0,
    title: title.ranges,
    where: where.ranges,
    text: text.ranges,
    headings,
    keywords,
    terms,
  };
}

/** The string from `found` that the most query words matched, best matches first. */
function bestOf(
  found: readonly WordFound[],
  pick: (w: WordFound) => ListMatch[],
): { index: number; ranges: Range[] } | null {
  const tally = new Map<number, { words: number; quality: number; ranges: Range[] }>();
  for (const word of found) {
    for (const [index, quality, ranges] of pick(word)) {
      const t = tally.get(index) ?? { words: 0, quality: 0, ranges: [] };
      t.words += 1;
      t.quality += quality;
      t.ranges.push(...ranges);
      tally.set(index, t);
    }
  }
  let best: { index: number; words: number; quality: number; ranges: Range[] } | null = null;
  for (const [index, t] of tally) {
    if (!best || t.words > best.words || (t.words === best.words && t.quality > best.quality)) {
      best = { index, ...t };
    }
  }
  return best ? { index: best.index, ranges: mergeRanges(best.ranges) } : null;
}

function scoreEntry(p: PreparedEntry, tokens: readonly string[], phrase: string): SearchHit | null {
  const found: WordFound[] = [];
  for (const token of tokens) {
    // "compressors" still finds "compressor": try the singular when the plural finds nothing.
    const word =
      findInEntry(p, token) ??
      (token.length > 3 && token.endsWith('s') ? findInEntry(p, token.slice(0, -1)) : null);
    if (!word) return null;
    found.push(word);
  }

  let score = found.reduce((sum, w) => sum + w.score, 0) + KIND_BONUS[p.entry.kind];
  const allInTitle = found.every((w) => w.inTitle);
  if (p.title === phrase) score += 120;
  else if (p.title.startsWith(phrase)) score += 60;
  else if (p.keywords.includes(phrase)) score += 80;
  if (allInTitle && tokens.length > 1) score += 20;

  // Show what matched when the title alone does not explain the result.
  let detail: SearchDetail | null = null;
  if (!allInTitle) {
    const heading = bestOf(found, (w) => w.headings);
    const keyword = bestOf(found, (w) => w.keywords);
    const term = bestOf(found, (w) => w.terms);
    const textRanges = mergeRanges(found.flatMap((w) => w.text));
    if (heading) {
      const text = p.entry.headings?.[heading.index] ?? '';
      detail = { from: 'heading', text, ranges: heading.ranges };
    } else if (keyword) {
      const text = p.entry.keywords?.[keyword.index] ?? '';
      detail = { from: 'keyword', text, ranges: keyword.ranges };
    } else if (term) {
      const text = p.entry.terms?.[term.index] ?? '';
      detail = { from: 'keyword', text, ranges: term.ranges };
    } else if (textRanges.length > 0) {
      detail = { from: 'text', ...excerpt(p.entry.text ?? '', textRanges) };
    }
  }

  return {
    entry: p.entry,
    score,
    title: mergeRanges(found.flatMap((w) => w.title)),
    where: mergeRanges(found.flatMap((w) => w.where)),
    detail,
  };
}

export interface SearchOptions {
  /** The most hits to return in each group. */
  perGroup?: number;
}

export const DEFAULT_PER_GROUP = 6;

/**
 * Ranks the index against a query. Every word must match (in any field); results come back in
 * their groups, capped, with the group that holds the best hit first.
 */
export function search(
  index: PreparedIndex,
  query: string,
  { perGroup = DEFAULT_PER_GROUP }: SearchOptions = {},
): SearchResults {
  const tokens = tokenize(query);
  if (tokens.length === 0) return { tokens, groups: [], total: 0 };
  const phrase = normalize(query).trim().replace(/\s+/g, ' ');

  const order = new Map<SearchEntry, number>();
  const hits: SearchHit[] = [];
  for (const p of index) {
    const hit = scoreEntry(p, tokens, phrase);
    if (!hit) continue;
    hits.push(hit);
    order.set(hit.entry, p.order);
  }
  hits.sort(
    (a, b) =>
      b.score - a.score ||
      KIND_ORDER.indexOf(a.entry.kind) - KIND_ORDER.indexOf(b.entry.kind) ||
      a.entry.title.length - b.entry.title.length ||
      (order.get(a.entry) ?? 0) - (order.get(b.entry) ?? 0),
  );

  const groups: SearchGroup[] = [];
  for (const g of SEARCH_GROUPS) {
    const mine = hits.filter((h) => g.kinds.includes(h.entry.kind));
    if (mine.length === 0) continue;
    groups.push({ id: g.id, label: g.label, hits: mine.slice(0, perGroup), total: mine.length });
  }
  // Array.sort is stable, so groups with equal best scores keep their default order.
  groups.sort((a, b) => (b.hits[0]?.score ?? 0) - (a.hits[0]?.score ?? 0));
  return { tokens, groups, total: hits.length };
}
