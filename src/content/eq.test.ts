/**
 * @file src/content/eq.test.ts
 * @author Asifur Rahman
 * @description Unit tests for `src/content/eq.ts`: Hz and dB formatting, the seven bands, where
 * each part sits, the six worked examples and the EQ Eight map, each checked against the "EQ in
 * depth" note's text.
 */

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { eqDb, hasGain, spectrumDb, spectrumPeakHz } from '@/theory/eq';
import {
  BAND_GUIDE,
  COLLISIONS,
  DISPLAY_EXAMPLE,
  EQ_EIGHT_PARTS,
  EQ_EXAMPLES,
  EQ_TYPE_NAMES,
  PART_GROUPS,
  PART_RANGES,
  formatDb,
  formatHz,
  shortHz,
  type Range,
} from './eq';
import { FREQ_BANDS, FREQ_LANES } from './synths';

const note = readFileSync(join(__dirname, 'notes', 'eq-in-depth.mdx'), 'utf8');
/** "45 to 70 Hz", "2 to 5 kHz", "700 Hz to 2.5 kHz": a range as the note writes it. */
const written = ([lo, hi]: Range) =>
  lo < 1000 && hi >= 1000
    ? `${formatHz(lo)} to ${formatHz(hi)}`
    : `${formatHz(lo).replace(/ k?Hz$/, '')} to ${formatHz(hi)}`;
const section = (heading: string) => {
  const start = note.indexOf(`## ${heading}\n`);
  expect(start, heading).toBeGreaterThan(-1);
  const end = note.indexOf('\n## ', start + 1);
  return note.slice(start, end === -1 ? undefined : end);
};

describe('formatting', () => {
  it('writes hertz, kilohertz and dB the way the note does', () => {
    expect(formatHz(55)).toBe('55 Hz');
    expect(formatHz(3500)).toBe('3.5 kHz');
    expect(formatHz(11000)).toBe('11 kHz');
    expect(shortHz(20000)).toBe('20k');
    expect(shortHz(250)).toBe('250');
    expect(formatDb(2.5)).toBe('+2.5 dB');
    expect(formatDb(-4)).toBe('−4 dB');
    expect(formatDb(0)).toBe('0 dB');
    expect(written([45, 70])).toBe('45 to 70 Hz');
    expect(written([2000, 5000])).toBe('2 to 5 kHz');
    expect(written([700, 2500])).toBe('700 Hz to 2.5 kHz');
  });
});

describe('the seven bands', () => {
  it('are the Synths page bands, end to end from 20 Hz to 20 kHz', () => {
    expect(BAND_GUIDE.map((b) => [b.name, b.lo, b.hi])).toEqual(
      FREQ_BANDS.map((b) => [b.name, b.lo, b.hi]),
    );
    expect(BAND_GUIDE[0]!.lo).toBe(20);
    expect(BAND_GUIDE.at(-1)!.hi).toBe(20000);
    BAND_GUIDE.slice(1).forEach((b, i) => expect(b.lo).toBe(BAND_GUIDE[i]!.hi));
  });

  it('each say what lives there, and how too much and too little sound', () => {
    for (const b of BAND_GUIDE) {
      expect(b.lives.length, b.name).toBeGreaterThan(10);
      expect(b.tooMuch.length, b.name).toBeGreaterThan(3);
      expect(b.tooLittle.length, b.name).toBeGreaterThan(3);
    }
  });

  it('are listed in the note with the same edges', () => {
    const text = section('The seven bands');
    for (const b of BAND_GUIDE) {
      expect(text, b.name).toContain(`**${b.name}, ${written([b.lo, b.hi])}.**`);
    }
  });
});

describe('where each part sits', () => {
  it('covers sixteen parts in five groups', () => {
    expect(PART_RANGES).toHaveLength(16);
    expect(new Set(PART_RANGES.map((p) => p.group))).toEqual(new Set(PART_GROUPS));
    expect(new Set(PART_RANGES.map((p) => p.name)).size).toBe(16);
  });

  it('keeps every range in order and inside what the part reaches', () => {
    for (const p of PART_RANGES) {
      for (const [lo, hi] of [p.span, p.fundamental, p.character]) {
        expect(lo, p.name).toBeLessThan(hi);
        expect(lo, p.name).toBeGreaterThanOrEqual(20);
        expect(hi, p.name).toBeLessThanOrEqual(20000);
      }
      expect(p.fundamental[0], p.name).toBeGreaterThanOrEqual(p.span[0]);
      expect(p.character[1], p.name).toBeLessThanOrEqual(p.span[1]);
      // Character sits above the fundamental.
      expect(p.character[0], p.name).toBeGreaterThanOrEqual(p.fundamental[0]);
    }
  });

  it('agrees with the lanes on the Synths page', () => {
    // Each Synths lane starts inside what this map says the part reaches.
    const lanes: Record<string, string> = {
      Kick: 'Kick',
      Bass: 'Mid bass',
      Chords: 'Chords, stabs',
      Vocal: 'Vocal',
      Clap: 'Clap',
      Hats: 'Closed hat',
    };
    for (const lane of FREQ_LANES) {
      const p = PART_RANGES.find((x) => x.name === lanes[lane.name])!;
      expect(p, lane.name).toBeDefined();
      expect(p.fundamental[0], lane.name).toBeLessThan(lane.hi);
      expect(p.character[1], lane.name).toBeGreaterThan(lane.lo);
    }
  });

  it('is listed in the note with the same ranges', () => {
    const text = section('Where to put what');
    for (const p of PART_RANGES) {
      const line = text.split('\n').find((l) => l.startsWith(`- **${p.name}.**`));
      expect(line, p.name).toBeDefined();
      expect(line, `${p.name} fundamental`).toContain(written(p.fundamental));
      expect(line, `${p.name} character`).toContain(written(p.character));
    }
  });

  it('marks four collisions, low to high', () => {
    expect(COLLISIONS.map((c) => c.tag)).toEqual(['A', 'B', 'C', 'D']);
    COLLISIONS.slice(1).forEach((c, i) =>
      expect(c.range[0]).toBeGreaterThanOrEqual(COLLISIONS[i]!.range[1]),
    );
  });
});

describe('worked examples', () => {
  it('are the six parts, each with a section in the note', () => {
    expect(EQ_EXAMPLES.map((e) => e.id)).toEqual(['kick', 'bass', 'vocal', 'hats', 'pad', 'main']);
    for (const ex of EQ_EXAMPLES) expect(note).toContain(`<EqExampleDiagram part="${ex.id}" />`);
  });

  it('the note lists every band with the settings the drawing uses, in order', () => {
    const headings: Record<string, string> = {
      kick: 'Example: kick',
      bass: 'Example: bass',
      vocal: 'Example: vocal',
      hats: 'Example: hats',
      pad: 'Example: pad',
      main: 'Example: the Main track',
    };
    for (const ex of EQ_EXAMPLES) {
      const text = section(headings[ex.id]!);
      ex.bands.forEach((b, i) => {
        const lead = `${i + 1}. **${EQ_TYPE_NAMES[b.type]} at ${formatHz(b.freq)}${
          hasGain(b.type) ? `, ${formatDb(b.gain ?? 0)}` : ''
        }, Q ${b.q}.**`;
        expect(text, `${ex.name} band ${i + 1}`).toContain(lead);
      });
      expect(text).not.toContain(`${ex.bands.length + 1}. **`);
    }
  });

  it('stay in sensible ranges: starting points, not surgery', () => {
    for (const ex of [...EQ_EXAMPLES, { name: 'display', ...DISPLAY_EXAMPLE }]) {
      expect(ex.bands.length, ex.name).toBeLessThanOrEqual(8);
      for (const b of ex.bands) {
        expect(b.freq, ex.name).toBeGreaterThanOrEqual(20);
        expect(b.freq, ex.name).toBeLessThanOrEqual(20000);
        expect(b.q ?? 0.71, ex.name).toBeGreaterThanOrEqual(0.5);
        expect(b.q ?? 0.71, ex.name).toBeLessThanOrEqual(10);
        expect(Math.abs(b.gain ?? 0), ex.name).toBeLessThanOrEqual(6);
        expect(hasGain(b.type), `${ex.name} ${b.type}`).toBe(b.gain !== undefined);
        expect(b.job.length, ex.name).toBeGreaterThan(2);
      }
      // Bands run low to high, like the dots across a display.
      const freqs = ex.bands.map((b) => b.freq);
      expect(freqs, ex.name).toEqual([...freqs].sort((a, b) => a - b));
    }
    // The Main track only gets a polish.
    const main = EQ_EXAMPLES.find((e) => e.id === 'main')!;
    for (const b of main.bands) expect(Math.abs(b.gain ?? 0)).toBeLessThanOrEqual(2);
  });

  it('draw a plausible spectrum behind each part', () => {
    const peak = (id: string, lo?: number, hi?: number) =>
      spectrumPeakHz(EQ_EXAMPLES.find((e) => e.id === id)!.spectrum, lo, hi);
    const level = (id: string, f: number) =>
      spectrumDb(EQ_EXAMPLES.find((e) => e.id === id)!.spectrum, f);
    // A kick's energy is at 50 to 60 Hz, with a click at 3 to 5 kHz.
    expect(peak('kick')).toBeGreaterThan(45);
    expect(peak('kick')).toBeLessThan(65);
    expect(peak('kick', 1000, 20000)).toBeGreaterThan(2500);
    expect(peak('kick', 1000, 20000)).toBeLessThan(5000);
    // A bass is loudest at its note.
    expect(peak('bass')).toBeGreaterThan(50);
    expect(peak('bass')).toBeLessThan(60);
    // Hats live above 5 kHz and have next to nothing in the lows.
    expect(peak('hats')).toBeGreaterThan(5000);
    expect(level('hats', 100)).toBeLessThan(level('hats', 8500) - 30);
    // A vocal's loudest part is its low harmonics; a pad has nothing much under its lowest note.
    expect(peak('vocal')).toBeGreaterThan(180);
    expect(peak('vocal')).toBeLessThan(500);
    expect(level('pad', 40)).toBeLessThan(level('pad', 262) - 20);
    // A whole mix slopes down from the lows to the highs.
    expect(level('main', 60)).toBeGreaterThan(level('main', 1000));
    expect(level('main', 1000)).toBeGreaterThan(level('main', 12000));
  });

  it('do what their lists say, once the bands are summed', () => {
    const curve = (id: string, f: number) => eqDb(EQ_EXAMPLES.find((e) => e.id === id)!.bands, f);
    expect(curve('kick', 300)).toBeLessThan(-3);
    expect(curve('kick', 3500)).toBeGreaterThan(2.5);
    expect(curve('kick', 20)).toBeLessThan(-5);
    expect(curve('bass', 70)).toBeCloseTo(0, 0);
    expect(curve('hats', 250)).toBeLessThan(-40);
    expect(curve('pad', 100)).toBeLessThan(-8);
    expect(curve('pad', 1000)).toBeLessThan(0);
    expect(Math.abs(curve('main', 1000))).toBeLessThan(1);
  });
});

describe("EQ Eight's parts", () => {
  it('are numbered 1 to 12, matching the steps in the note', () => {
    expect(EQ_EIGHT_PARTS.map((p) => p.n)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    const text = section('EQ Eight, control by control');
    const leads = [...text.matchAll(/^(\d+)\. \*\*([^*]+?)\.\*\*/gm)].map((m) => m[2]!);
    expect(leads).toHaveLength(12);
    EQ_EIGHT_PARTS.forEach((p, i) => {
      // "Freq, Gain, Q" on the map is "Freq, Gain and Q" in the note.
      const words = p.name.split(/[ ,]+/).filter((w) => w.length > 1);
      for (const w of words) expect(leads[i], `step ${p.n}`).toContain(w);
    });
  });

  it('uses the names on the device', () => {
    const names = EQ_EIGHT_PARTS.map((p) => p.name);
    for (const n of ['Analyze', 'Audition', 'Mode', 'Edit', 'Adapt. Q', 'Scale', 'Gain']) {
      expect(names).toContain(n);
    }
  });
});
