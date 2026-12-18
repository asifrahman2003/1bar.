/**
 * @file src/lib/search.test.ts
 * @author Asifur Rahman
 * @description Unit tests for `lib/search.ts`: normalising and splitting a query, how matches are
 * ranked and grouped, the per-group cap, and the ranges used to highlight what matched.
 */

import { describe, expect, it } from 'vitest';
import {
  highlightParts,
  mergeRanges,
  normalize,
  prepareIndex,
  search,
  tokenize,
  type SearchEntry,
} from './search';

const ENTRIES: SearchEntry[] = [
  {
    id: 'page:/mix',
    kind: 'page',
    title: 'Mix',
    href: '/mix',
    where: 'Page',
    text: 'Faders, EQ and plugins.',
  },
  {
    id: 'section:/mix#eq',
    kind: 'section',
    title: 'EQ suggestions, track by track',
    href: '/mix#eq',
    where: 'Mix page',
    text: 'Pick a track to see where to cut and boost.',
    keywords: ['low cut', 'high-pass'],
  },
  {
    id: 'note:eq-in-depth',
    kind: 'note',
    title: 'EQ in depth',
    href: '/notes/eq-in-depth',
    where: 'Notes · Audio engineering',
    text: 'An EQ turns frequencies up or down. It is the main tool for making sounds fit together.',
    headings: ['The controls', 'High-pass filter', 'Q and slope'],
    terms: ['Frequency', 'Resonances', 'Kick'],
  },
  {
    id: 'note:compression',
    kind: 'note',
    title: 'Compression, limiting and gating',
    href: '/notes/compression',
    where: 'Notes · Audio engineering',
    text: 'A compressor turns down the loud parts.',
    headings: ['Sidechaining', 'Parallel compression'],
    keywords: ['sidechain', 'compressor'],
    terms: ['Threshold', 'Kick drum'],
  },
  {
    id: 'note:house-chords',
    kind: 'note',
    title: 'House chords on the 1/16 grid',
    href: '/notes/house-chords',
    where: 'Notes · Make a track',
    text: 'Stabs in B♭ minor, written on the grid. A long sentence follows here so that the word café sits far from the start of the description and the excerpt has to move.',
  },
  {
    id: 'device:wavetable',
    kind: 'device',
    title: 'Wavetable',
    href: '/notes/wavetable',
    where: 'Notes · Wavetable: moving waveforms',
    text: 'Moving pads and modern basses. Suite only.',
  },
  {
    id: 'note:wavetable',
    kind: 'note',
    title: 'Wavetable: moving waveforms',
    href: '/notes/wavetable',
    where: 'Notes · Live’s synths',
    text: 'Two oscillators that read from a table of wave shapes.',
  },
  {
    id: 'pack:drum-booth',
    kind: 'pack',
    title: 'Drum Booth',
    href: '/notes/suite-packs',
    where: 'Notes · The Packs in Live Suite',
    text: 'Acoustic drums recorded very dry.',
  },
];
const INDEX = prepareIndex(ENTRIES);

/** The ids of every hit, group by group, in the order the dialog shows them. */
const ids = (query: string, perGroup?: number) =>
  search(INDEX, query, { perGroup }).groups.flatMap((g) => g.hits.map((h) => h.entry.id));
const hit = (query: string, id: string) =>
  search(INDEX, query)
    .groups.flatMap((g) => g.hits)
    .find((h) => h.entry.id === id);
const marked = (text: string, ranges: readonly (readonly [number, number])[]) =>
  highlightParts(text, ranges)
    .filter((p) => p.hit)
    .map((p) => p.text);

describe('normalize', () => {
  it('ignores case and accents, and reads ♭ as b and ♯ as #', () => {
    expect(normalize('Café B♭ and F♯')).toBe('cafe bb and f#');
    expect(normalize('Live’s “synths” – ok')).toBe('live\'s "synths" - ok');
  });

  it('keeps the length, so offsets match the original text', () => {
    for (const text of ['Café B♭ and F♯', 'İstanbul ǅ ß', 'Notes · Live’s synths', '🎹 keys']) {
      expect(normalize(text)).toHaveLength(text.length);
    }
  });
});

describe('tokenize', () => {
  it('splits on spaces and hyphens, drops stray punctuation and repeats', () => {
    expect(tokenize('  High-pass   filter? ')).toEqual(['high', 'pass', 'filter']);
    expect(tokenize('EQ eq "EQ"')).toEqual(['eq']);
    expect(tokenize('1/16 grid.')).toEqual(['1/16', 'grid']);
    expect(tokenize('B♭ C#')).toEqual(['bb', 'c#']);
    expect(tokenize(' - ')).toEqual([]);
  });
});

describe('search', () => {
  it('returns nothing for an empty query', () => {
    expect(search(INDEX, '   ')).toEqual({ tokens: [], groups: [], total: 0 });
  });

  it('ignores case and accents in both the query and the text', () => {
    expect(ids('WAVETABLE')).toEqual(ids('wavetable'));
    expect(ids('cafe')).toEqual(['note:house-chords']);
    expect(ids('Café')).toEqual(['note:house-chords']);
  });

  it('treats ♭ and b alike', () => {
    expect(ids('Bb minor')).toEqual(['note:house-chords']);
    expect(ids('B♭ minor')).toEqual(['note:house-chords']);
  });

  it('needs every word to match, in any field', () => {
    expect(ids('eq depth')).toEqual(['note:eq-in-depth']);
    expect(ids('eq depth zebra')).toEqual([]);
    // "mix" is only in the section's "where" line, "cut" only in its keywords.
    expect(ids('mix cut')).toEqual(['section:/mix#eq']);
  });

  it('ranks a title match above a keyword, a heading or a description', () => {
    // Title, then keyword, then nothing else has it.
    expect(ids('compression')[0]).toBe('note:compression');
    const eq = search(INDEX, 'eq');
    const scores = new Map(eq.groups.flatMap((g) => g.hits).map((h) => [h.entry.id, h.score]));
    // "EQ" opens two titles; the Mix page only mentions it in its description.
    expect(scores.get('note:eq-in-depth')!).toBeGreaterThan(scores.get('page:/mix')!);
    expect(scores.get('section:/mix#eq')!).toBeGreaterThan(scores.get('page:/mix')!);
  });

  it('ranks a hand-written keyword above a collected term, and a term above the description', () => {
    const score = (query: string) => hit(query, 'note:compression')!.score;
    expect(score('compressor')).toBeGreaterThan(score('threshold'));
    expect(score('threshold')).toBeGreaterThan(score('loud'));
    // A term shows as what the note covers, like a keyword does.
    expect(hit('threshold', 'note:compression')?.detail).toEqual({
      from: 'keyword',
      text: 'Threshold',
      ranges: [[0, 9]],
    });
    // Both notes have the word as a term; a word in the title settles it.
    expect(ids('kick')).toEqual(['note:eq-in-depth', 'note:compression']);
    expect(ids('depth kick')).toEqual(['note:eq-in-depth']);
  });

  it('ranks an exact title first, then a title that starts with the query', () => {
    expect(ids('wavetable')).toEqual(['device:wavetable', 'note:wavetable']);
    expect(ids('mix')[0]).toBe('page:/mix');
  });

  it('ranks the start of a word above the middle of one, and skips short middles', () => {
    // "table" is inside "Wavetable": found, but only because it is three letters or more.
    expect(ids('table')).toContain('device:wavetable');
    // "eq" is inside "frequencies" and "Frequency": that must not count.
    expect(hit('eq', 'note:eq-in-depth')?.detail).toBeNull();
    expect(ids('av')).toEqual([]);
  });

  it('falls back to the singular when a plural finds nothing', () => {
    expect(ids('compressors')).toEqual(['note:compression']);
  });

  it('groups results, with the group that holds the best hit first', () => {
    const wavetable = search(INDEX, 'wavetable');
    expect(wavetable.groups.map((g) => g.label)).toEqual(['Devices and packs', 'Notes']);
    const eq = search(INDEX, 'eq');
    expect(eq.groups.map((g) => g.id)).toEqual(['pages', 'notes']);
    expect(eq.total).toBe(3);
  });

  it('caps each group and still says how many matched', () => {
    const all = search(INDEX, 'notes');
    const notes = all.groups.find((g) => g.id === 'notes');
    expect(notes?.total).toBe(4);
    const capped = search(INDEX, 'notes', { perGroup: 2 }).groups.find((g) => g.id === 'notes');
    expect(capped?.hits).toHaveLength(2);
    expect(capped?.total).toBe(4);
  });

  it('gives the same order every time', () => {
    expect(ids('a')).toEqual(ids('a'));
    // Equal scores: the shorter title first, within each group.
    expect(ids('notes')).toEqual([
      'device:wavetable',
      'pack:drum-booth',
      'note:eq-in-depth',
      'note:wavetable',
      'note:house-chords',
      'note:compression',
    ]);
  });
});

describe('what matched', () => {
  it('marks the matched words in the title', () => {
    const h = hit('eq depth', 'note:eq-in-depth')!;
    expect(marked(h.entry.title, h.title)).toEqual(['EQ', 'depth']);
    expect(h.detail).toBeNull();
  });

  it('shows the heading that matched when the title did not', () => {
    const h = hit('high pass', 'note:eq-in-depth')!;
    expect(h.detail?.from).toBe('heading');
    expect(h.detail?.text).toBe('High-pass filter');
    expect(marked(h.detail!.text, h.detail!.ranges)).toEqual(['High', 'pass']);
  });

  it('shows the keyword that matched when there is no heading for it', () => {
    const h = hit('low cut', 'section:/mix#eq')!;
    expect(h.detail).toEqual({
      from: 'keyword',
      text: 'low cut',
      ranges: [
        [0, 3],
        [4, 7],
      ],
    });
  });

  it('shows an excerpt of the description around the match', () => {
    const h = hit('café', 'note:house-chords')!;
    expect(h.detail?.from).toBe('text');
    expect(h.detail?.text.startsWith('…')).toBe(true);
    expect(marked(h.detail!.text, h.detail!.ranges)).toEqual(['café']);
  });

  it('marks words matched in the "where" line', () => {
    const h = hit('mix cut', 'section:/mix#eq')!;
    expect(marked(h.entry.where, h.where)).toEqual(['Mix']);
  });
});

describe('ranges', () => {
  it('merges overlapping and touching ranges', () => {
    expect(
      mergeRanges([
        [4, 6],
        [0, 2],
        [1, 3],
        [6, 8],
      ]),
    ).toEqual([
      [0, 3],
      [4, 8],
    ]);
  });

  it('splits text into plain and matched parts', () => {
    expect(
      highlightParts('High-pass filter', [
        [0, 4],
        [5, 9],
      ]),
    ).toEqual([
      { text: 'High', hit: true },
      { text: '-', hit: false },
      { text: 'pass', hit: true },
      { text: ' filter', hit: false },
    ]);
    expect(highlightParts('abc', [])).toEqual([{ text: 'abc', hit: false }]);
    // Ranges past the end of the text are cut, not thrown on.
    expect(highlightParts('abc', [[2, 9]])).toEqual([
      { text: 'ab', hit: false },
      { text: 'c', hit: true },
    ]);
  });
});
