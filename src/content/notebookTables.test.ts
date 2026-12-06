/**
 * @file src/content/notebookTables.test.ts
 * @author Asifur Rahman
 * @description Unit tests for `library.ts`, `mix.ts` and `synths.ts`: the tables added from the
 * owner's notebook: Live 12 instruments and their editions, the Drum Synths, sound categories, the
 * stock setup and the Time by Carlita chords.
 */

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { SCALES, diatonicChords, scaleIndexByName } from '@/theory';
import { suiteOnly } from './editions';
import { BROWSER_LABELS, SOUND_CATEGORIES, type BrowserLabel } from './library';
import { PLUGIN_LIVE_DEVICES, STOCK_ROWS, STOCK_SETUP } from './mix';
import { DRUM_SYNTHS, INSTRUMENT_GROUPS, INSTRUMENTS } from './synths';

/**
 * The tables added from the owner's notebook (Music production 3).
 * Live 12 instrument names and editions are from Ableton's Live 12 edition comparison
 * (ableton.com/en/upgrade-live), checked in November 2026.
 */
const LIVE12_INSTRUMENTS = [
  'Analog',
  'Collision',
  'CV Instrument',
  'CV Triggers',
  'Drift',
  'Drum Rack',
  'Drum Sampler',
  'Electric',
  'External Instrument',
  'Impulse',
  'Instrument Rack',
  'Meld',
  'Operator',
  'Sampler',
  'Simpler',
  'Tension',
  'Wavetable',
];
const SUITE_INSTRUMENTS = ['Operator', 'Wavetable', 'Sampler', 'Meld'];

const filled = (s: string | undefined) => (s ?? '').trim().length > 0;

describe("Live's instruments", () => {
  it('fills every card and puts each in a known group', () => {
    const groups = new Set(INSTRUMENT_GROUPS.map((g) => g.id));
    for (const ins of INSTRUMENTS) {
      expect(filled(ins.what) && filled(ins.use) && filled(ins.color), ins.name).toBe(true);
      expect(groups.has(ins.group), ins.name).toBe(true);
    }
    const names = INSTRUMENTS.map((i) => i.name);
    expect(new Set(names).size).toBe(names.length);
  });

  it('uses Live 12 instrument names, and tags exactly the Suite-only ones', () => {
    const parts = INSTRUMENTS.flatMap((i) => i.name.split(' / '));
    for (const name of parts) expect(LIVE12_INSTRUMENTS, name).toContain(name);
    for (const name of parts) {
      expect(Boolean(suiteOnly(name)), name).toBe(SUITE_INSTRUMENTS.includes(name));
    }
    // Every Live 12 instrument has a card.
    expect([...parts].sort()).toEqual([...LIVE12_INSTRUMENTS].sort());
  });

  it('lists the eight Drum Synths, which Live 12 Standard includes', () => {
    expect(DRUM_SYNTHS.map((d) => d.name)).toEqual([
      'DS Kick',
      'DS Clap',
      'DS Snare',
      'DS HH',
      'DS Cymbal',
      'DS Tom',
      'DS FM',
      'DS Clang',
    ]);
    for (const d of DRUM_SYNTHS) {
      expect(filled(d.sound), d.name).toBe(true);
      expect(suiteOnly(d.name), d.name).toBeUndefined();
    }
  });
});

describe('sound categories', () => {
  it('has the eleven categories from the notes, each filled', () => {
    expect(SOUND_CATEGORIES).toHaveLength(11);
    for (const c of SOUND_CATEGORIES) {
      expect(filled(c.name) && filled(c.sound) && filled(c.use), c.name).toBe(true);
    }
  });

  it('is linked from the Sounds label, whose examples are real categories', () => {
    const labels: readonly BrowserLabel[] = BROWSER_LABELS;
    const sounds = labels.find((l) => l.name === 'Sounds');
    expect(sounds?.more?.href).toBe('#sound-categories');
    const names = SOUND_CATEGORIES.map((c) => c.name);
    for (const x of sounds?.examples?.items ?? []) expect(names).toContain(x);
  });
});

describe('stock setup', () => {
  const known = new Set<string>([...PLUGIN_LIVE_DEVICES, 'Auto Filter']);

  it('fills every row with real Live 12 Standard devices', () => {
    expect(STOCK_ROWS).toHaveLength(11);
    for (const r of STOCK_ROWS) {
      expect(filled(r.element) && filled(r.purpose), r.element).toBe(true);
      expect(r.devices.length, r.element).toBeGreaterThan(0);
      for (const d of r.devices) {
        expect(known.has(d), d).toBe(true);
        expect(suiteOnly(d), d).toBeUndefined();
      }
    }
  });

  it('keeps the intro generic and names no paid plugin', () => {
    expect(STOCK_SETUP.intro).toContain('No paid plugins');
    expect(STOCK_SETUP.intro).not.toMatch(/Carlita/);
  });
});

describe('the Time by Carlita chords', () => {
  it('reads D♭, E♭, B♭m, Fm as ♭VI, ♭VII, iv, i in F minor', () => {
    const minor = SCALES[scaleIndexByName('Minor')]!;
    const chords = diatonicChords(5, minor); // 5 = F
    const byName = new Map(chords.map((c) => [c.name, c]));
    const seq = ['D♭', 'E♭', 'B♭m', 'Fm'].map((n) => byName.get(n));
    expect(seq.map((c) => c?.roman)).toEqual(['♭VI', '♭VII', 'iv', 'i']);
    expect(seq.map((c) => c?.noteNames.join(' '))).toEqual([
      'D♭ F A♭',
      'E♭ G B♭',
      'B♭ D♭ F',
      'F A♭ C',
    ]);
  });

  it('spells them the same way in the note', () => {
    const note = readFileSync(
      fileURLToPath(new URL('./notes/rebuilding-a-reference-drop.mdx', import.meta.url)),
      'utf8',
    );
    expect(note).toContain('D♭ (D♭ F A♭) → E♭ (E♭ G B♭) → B♭m (B♭ D♭ F) → Fm (F A♭ C)');
    expect(note).toContain('♭VI, ♭VII, iv and i');
  });
});
