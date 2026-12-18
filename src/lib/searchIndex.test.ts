/**
 * @file src/lib/searchIndex.test.ts
 * @author Asifur Rahman
 * @description Unit tests for the search index: how `buildSearchIndex` shapes its sources and
 * what it refuses, and that the committed `src/content/searchIndex.generated.json` matches the
 * pages, notes and device data as they are now.
 */

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { SEARCH_SUGGESTIONS } from '@/content/search';
import { ALL_PAGES } from '@/content/site';
import { prepareIndex, search, type SearchIndexFile } from './search';
import {
  buildSearchIndex,
  noteHeadings,
  noteTerms,
  plainText,
  type SearchSources,
} from './searchIndex';
import { readSearchSources } from './searchSources';

const BODY = `
<EqShapesDiagram />

In Live, reach for EQ Eight.

## The controls

- **Frequency** is where the band works.
- **Q.** How wide it is. <Hl>A high Q is narrow.</Hl>

## High-pass \`filter\`

1. **What it does.** Lets the highs through. See [Compression](/notes/compression).
2. **A lead that is far too long to be a useful search term on its own.** Skipped.

<More title="EQ Three, knob by knob">

### Low, Mid, High

- **Frequency** again.

</More>
`;

const SOURCES: SearchSources = {
  pages: [
    { href: '/mix', label: 'Mix', description: 'Faders, EQ and plugins.' },
    { href: '/notes', label: 'Notes' },
  ],
  sections: [{ page: '/mix', id: 'eq', title: 'EQ suggestions', intro: 'Pick a track.' }],
  notes: [
    {
      id: 'zebra',
      title: 'Zebra',
      group: 'Sound design',
      order: 2,
      intro: 'Stripes.',
      tip: 'Tip.',
      body: '## One\n\nPacks.',
      keys: [],
    },
    {
      id: 'eq-in-depth',
      title: 'EQ in depth',
      group: 'Audio engineering',
      order: 1,
      intro: 'An EQ turns frequencies up or down.',
      tip: 'Cut narrow, boost wide.',
      body: BODY,
      keys: ['Duplicate'],
    },
  ],
  devices: [
    { name: 'Roar', href: '/notes/zebra', text: 'Dirt.' },
    { name: 'EQ Eight', href: '/notes/eq-in-depth', text: 'Eight bands.', terms: ['Effect'] },
    { name: 'Limiter', href: '/mix#eq', text: 'Goes last.' },
  ],
  packs: [
    { name: 'Drum Booth', text: 'Dry drums.', job: 'Drums and percussion' },
    { name: 'Roar', text: 'The device, listed as a Pack too.', job: 'Suite devices' },
  ],
  packsNote: 'zebra',
  keywords: { '/mix#eq': ['low cut'], '/notes/eq-in-depth': ['equaliser', 'frequency'] },
};
// "Roar" has to be mentioned by the note it points at.
SOURCES.notes[0]!.body += ' Roar.';

describe('reading a note', () => {
  it('turns Markdown and MDX into plain words', () => {
    expect(plainText('**Bold** `code` <Hl>mark</Hl> [link](/notes/x)')).toBe('Bold code mark link');
  });

  it('lists the headings and the titles of folded blocks', () => {
    expect(noteHeadings(BODY)).toEqual([
      'The controls',
      'High-pass filter',
      'EQ Three, knob by knob',
      'Low, Mid, High',
    ]);
  });

  it('lists the bold lead of each list item once, without its full stop', () => {
    expect(noteTerms(BODY)).toEqual(['Frequency', 'What it does']);
  });
});

describe('buildSearchIndex', () => {
  const { entries } = buildSearchIndex(SOURCES);
  const byId = new Map(entries.map((e) => [e.id, e]));

  it('orders entries by kind, notes by their place in the list and devices by name', () => {
    expect(entries.map((e) => e.id)).toEqual([
      'page:/mix',
      'page:/notes',
      'section:/mix#eq',
      'note:eq-in-depth',
      'note:zebra',
      'device:eq-eight',
      'device:limiter',
      'device:roar',
      'pack:drum-booth',
    ]);
  });

  it('gives every entry an address and the words for where it goes', () => {
    expect(byId.get('section:/mix#eq')).toEqual({
      id: 'section:/mix#eq',
      kind: 'section',
      title: 'EQ suggestions',
      href: '/mix#eq',
      where: 'Mix page',
      text: 'Pick a track.',
      keywords: ['low cut'],
    });
    expect(byId.get('device:eq-eight')?.where).toBe('Notes · EQ in depth');
    expect(byId.get('device:limiter')?.where).toBe('Mix page');
    expect(byId.get('pack:drum-booth')).toMatchObject({
      href: '/notes/zebra',
      where: 'Notes · Zebra',
      terms: ['Pack', 'Drums and percussion'],
    });
  });

  it('builds a note from its meta, headings, hand-written words, terms and shortcuts', () => {
    expect(byId.get('note:eq-in-depth')).toEqual({
      id: 'note:eq-in-depth',
      kind: 'note',
      title: 'EQ in depth',
      href: '/notes/eq-in-depth',
      where: 'Notes · Audio engineering',
      text: 'An EQ turns frequencies up or down. Cut narrow, boost wide.',
      headings: ['The controls', 'High-pass filter', 'EQ Three, knob by knob', 'Low, Mid, High'],
      keywords: ['equaliser', 'frequency'],
      // "Frequency" is a bold lead too, but it is already a keyword: listed once.
      terms: ['What it does', 'Duplicate'],
    });
  });

  it('leaves out empty fields', () => {
    expect(byId.get('page:/notes')).toEqual({
      id: 'page:/notes',
      kind: 'page',
      title: 'Notes',
      href: '/notes',
      where: 'Page',
    });
  });

  it('refuses keywords, devices and Packs that point at nothing', () => {
    const broken = (change: Partial<SearchSources>) => () =>
      buildSearchIndex({ ...SOURCES, ...change });
    expect(broken({ keywords: { '/notes/gone': ['x'] } })).toThrow(
      'Keywords are set for /notes/gone',
    );
    expect(broken({ devices: [{ name: 'Echo', href: '/notes/gone', text: '' }] })).toThrow(
      'there is no note "gone"',
    );
    expect(broken({ devices: [{ name: 'Echo', href: '/mix#gone', text: '' }] })).toThrow(
      '/mix has no section "gone"',
    );
    expect(broken({ devices: [{ name: 'Echo', href: '/notes/zebra', text: '' }] })).toThrow(
      'which never mentions it',
    );
    expect(broken({ packsNote: 'gone' })).toThrow('The Packs list points at /notes/gone');
    expect(broken({ devices: [{ name: 'Echo', href: '/mix?view=gone', text: '' }] })).toThrow(
      '/mix has no view "view=gone"',
    );
  });

  it('indexes a page view at its own address, with its keywords', () => {
    const index = buildSearchIndex({
      ...SOURCES,
      sections: [
        ...SOURCES.sections,
        { page: '/mix', id: 'sends', href: '/mix?view=sends', title: 'Sends' },
      ],
      keywords: { ...SOURCES.keywords, '/mix?view=sends': ['reverb bus'] },
    });
    const view = index.entries.find((e) => e.id === 'section:/mix?view=sends');
    expect(view).toMatchObject({ href: '/mix?view=sends', where: 'Mix page', kind: 'section' });
    expect(view?.keywords).toContain('reverb bus');
  });
});

describe('the committed index', () => {
  const file = fileURLToPath(new URL('../content/searchIndex.generated.json', import.meta.url));
  const committed = JSON.parse(readFileSync(file, 'utf8')) as SearchIndexFile;
  const index = prepareIndex(committed.entries);

  it('matches the content: if this fails, run `npm run search:index`', async () => {
    const fresh = buildSearchIndex(await readSearchSources());
    const describeEntry = (e: { id: string }) => e.id;
    const hint =
      'src/content/searchIndex.generated.json is out of date. Run `npm run search:index` and commit the result.';
    // Ids first, so a new or renamed note shows up as one short line in the failure.
    expect(committed.entries.map(describeEntry), hint).toEqual(fresh.entries.map(describeEntry));
    expect(committed, hint).toEqual(fresh);
  });

  it('has every page, and a section, a note, a device and a Pack', () => {
    const hrefs = new Set(committed.entries.map((e) => e.href));
    for (const page of ALL_PAGES) expect(hrefs.has(page.href), page.href).toBe(true);
    for (const kind of ['section', 'note', 'device', 'pack']) {
      expect(
        committed.entries.some((e) => e.kind === kind),
        kind,
      ).toBe(true);
    }
  });

  it('finds something for every suggested search', () => {
    for (const query of SEARCH_SUGGESTIONS) {
      expect(search(index, query).total, query).toBeGreaterThan(0);
    }
  });

  it('answers the words people type', () => {
    const top = (query: string) =>
      search(index, query).groups.flatMap((g) => g.hits.map((h) => h.entry.href));
    expect(top('LUFS')).toContain('/master?view=loudness');
    expect(top('sidechain')).toContain('/notes/compression');
    expect(top('low cut')).toContain('/notes/eq-in-depth');
    expect(top('high-pass')).toContain('/notes/eq-in-depth');
    expect(top('MIDI keyboard')[0]).toBe('/play');
    expect(top('HiChord')[0]).toBe('/play');
    // The device's own guide first, then the note with the patches.
    expect(top('wavetable')[0]).toBe('/devices/wavetable');
    expect(top('wavetable')).toContain('/notes/wavetable');
    expect(top('arp')).toContain('/chords?view=midi-effects');
    expect(top('export')).toContain('/master?view=export');
    expect(top('stems')).toContain('/master?view=export');
    expect(top('key')[0]).toBe('/chords');
    expect(top('BPM')).toContain('/drums');
  });
});
