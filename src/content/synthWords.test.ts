/**
 * @file src/content/synthWords.test.ts
 * @author Asifur Rahman
 * @description Unit tests for `src/content/synthWords.ts`: the part guide's settings and reasons,
 * its low-cut ranges agreeing with the "EQ in depth" note, and the two piano rolls (one note at a
 * time, then three-note chords).
 */

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { PART_RANGES } from './eq';
import {
  FILTER_STARTS,
  MONO_LINE,
  PART_GUIDE,
  POLY_CHORDS,
  filterStartText,
  resonanceText,
  unisonText,
} from './synthWords';
import { mostNotesAtOnce } from '@/theory/synthWords';

const eqNote = readFileSync(
  fileURLToPath(new URL('./notes/eq-in-depth.mdx', import.meta.url)),
  'utf8',
);

/** The low-cut range "EQ in depth" gives a part, from its "Where to put what" line. */
function eqLowCut(part: string): [number, number] | null {
  const line = eqNote.split('\n').find((l) => l.startsWith(`- **${part}.**`));
  const m = line && /Cut below (\d+) to (\d+) Hz/.exec(line);
  return m ? [Number(m[1]), Number(m[2])] : null;
}

/** The name each part has in "EQ in depth". */
const EQ_NAME: Record<string, string> = {
  'Chords and stabs': 'Chords, stabs',
  Pad: 'Pad',
  Lead: 'Lead',
  Pluck: 'Pluck',
};

describe('where to start on each part', () => {
  it('covers seven parts, each with a reason for every setting', () => {
    expect(PART_GUIDE.map((p) => p.part)).toEqual([
      'Sub bass',
      'Bassline',
      'Chords and stabs',
      'Pad',
      'Pluck',
      'Lead',
      'Arpeggio',
    ]);
    for (const p of PART_GUIDE) {
      for (const why of [p.filter.note, p.voices.why, p.unison.why, p.resonance.why])
        expect(why.endsWith('.'), p.part).toBe(true);
      expect(p.unison.from).toBeLessThanOrEqual(p.unison.to);
      if (p.filter.kind !== 'none') expect(p.filter.from).toBeLessThan(p.filter.to);
    }
  });

  it('gives the same low-cut ranges as the EQ note', () => {
    for (const [part, eqName] of Object.entries(EQ_NAME)) {
      const guide = PART_GUIDE.find((p) => p.part === part)!;
      expect(guide.filter.kind, part).toBe('lowcut');
      if (guide.filter.kind === 'none') continue;
      expect([guide.filter.from, guide.filter.to], part).toEqual(eqLowCut(eqName));
      // And the part exists in the EQ note's spectrum map.
      expect(PART_RANGES.some((r) => r.name === eqName)).toBe(true);
    }
  });

  it('keeps the low end mono and narrow', () => {
    const sub = PART_GUIDE.find((p) => p.part === 'Sub bass')!;
    expect(sub.voices.mode).toBe('Mono');
    expect(unisonText(sub.unison)).toBe('1 (off)');
    expect(resonanceText(sub.resonance)).toBe('None');
    const pad = PART_GUIDE.find((p) => p.part === 'Pad')!;
    expect(pad.voices.mode).toBe('Poly');
  });

  it('writes the settings the way the table shows them', () => {
    expect(filterStartText({ kind: 'highcut', from: 1000, to: 5000, note: '' })).toBe(
      'High cut, 1 to 5 kHz',
    );
    expect(filterStartText({ kind: 'lowcut', from: 120, to: 250, note: '' })).toBe(
      'Low cut, 120 to 250 Hz',
    );
    expect(unisonText({ from: 3, to: 8, why: '' })).toBe('3 to 8');
    expect(resonanceText({ from: 'a little', to: 'some', why: '' })).toBe('A little to some');
  });

  it('offers one "start from" button per different filter range', () => {
    const parts = FILTER_STARTS.map((s) => s.part);
    expect(parts).toEqual(['Bassline', 'Chords and stabs', 'Pad', 'Pluck', 'Lead']);
    // Each button starts in the middle of its part's range.
    for (const s of FILTER_STARTS) {
      const f = PART_GUIDE.find((p) => p.part === s.part)!.filter;
      if (f.kind === 'none') continue;
      expect(s.hz).toBeGreaterThan(f.from);
      expect(s.hz).toBeLessThan(f.to);
    }
    expect(FILTER_STARTS.find((s) => s.part === 'Bassline')?.kind).toBe('highcut');
    // The arpeggio has the pluck's range, so it does not get a button of its own.
    expect(FILTER_STARTS.some((s) => s.part === 'Arpeggio')).toBe(false);
  });
});

describe('the two piano rolls', () => {
  it('the melody is one note at a time and the chords are three', () => {
    expect(mostNotesAtOnce(MONO_LINE)).toBe(1);
    expect(mostNotesAtOnce(POLY_CHORDS)).toBe(3);
    // Both fill exactly one bar.
    for (const clip of [MONO_LINE, POLY_CHORDS])
      expect(Math.max(...clip.map((n) => n.start + n.length))).toBe(16);
  });
});
