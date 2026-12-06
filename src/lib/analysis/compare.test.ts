/**
 * @file src/lib/analysis/compare.test.ts
 * @author Asifur Rahman
 * @description Unit tests for `compare`: band differences after loudness matching, what
 * counts as close, early high roll-off, and the tempo, key and true-peak rules.
 */
import { describe, expect, it } from 'vitest';
import { ruleText } from '@/content/reference';
import { compare, type CompareSide, type Rule } from './compare';
import { logGrid } from './spectrum';

const freqs = logGrid(160);
/** A gently falling spectrum, in dB. */
const tilt = (f: number) => -10 * Math.log10(f / 100);

function side(over: Partial<CompareSide> = {}): CompareSide {
  return {
    lufs: -8,
    truePeak: -1.2,
    bands: [-20, -15, -18, -20, -26, -30, -32],
    spectrum: { freqs, db: freqs.map(tilt) },
    bpm: 124,
    key: { root: 9, mode: 'minor' },
    ...over,
  };
}

const band = (rules: Rule[], group: string) =>
  rules.find((r) => r.kind === 'band' && r.group === group) as Extract<Rule, { kind: 'band' }>;

describe('compare', () => {
  it('reports a +3 dB low end as heavier, and the rest as close', () => {
    const ref = side();
    const bounce = side({ bands: ref.bands.map((d, i) => (i < 2 ? d + 3 : d)) });
    const { rules, bandDiffs } = compare(ref, bounce);
    expect(bandDiffs[0]).toBeCloseTo(3);
    expect(bandDiffs[1]).toBeCloseTo(3);
    expect(bandDiffs[3]).toBeCloseTo(0);
    const low = band(rules, 'low');
    expect(low.diff).toBeCloseTo(3);
    const text = ruleText(low);
    expect(text.close).toBe(false);
    expect(text.text).toBe('Your low end (20–250 Hz) is 3.0 dB heavier than the reference.');
    expect(text.move).toMatch(/EQ Eight/);
    expect(ruleText(band(rules, 'mids')).close).toBe(true);
    expect(rules.some((r) => r.kind === 'tempo' || r.kind === 'key')).toBe(false);
  });

  it('matches loudness before comparing bands', () => {
    // 4 LU quieter overall, same tone: every band is close, loudness is not.
    const ref = side();
    const bounce = side({
      lufs: -12,
      bands: ref.bands.map((d) => d - 4),
      spectrum: { freqs, db: freqs.map((f) => tilt(f) - 4) },
    });
    const { rules } = compare(ref, bounce);
    const loud = rules.find((r) => r.kind === 'loudness')!;
    expect(ruleText(loud).text).toBe('Your track is 4.0 LU quieter than the reference.');
    expect(ruleText(loud).move).toMatch(/Limiter/);
    for (const r of rules.filter((x) => x.kind === 'band')) expect(ruleText(r).close).toBe(true);
    expect(rules.some((r) => r.kind === 'rolloff')).toBe(false);
  });

  it('calls a 1 dB difference close', () => {
    const ref = side();
    const { rules } = compare(ref, side({ bands: ref.bands.map((d) => d + (d === -32 ? 1 : 0)) }));
    expect(ruleText(band(rules, 'air'))).toMatchObject({
      close: true,
      text: 'Your highs (6–20 kHz) are close to the reference.',
    });
  });

  it('finds highs that roll off earlier', () => {
    const ref = side();
    const bounce = side({
      spectrum: {
        freqs,
        db: freqs.map((f) => tilt(f) - (f > 10000 ? 12 * Math.log2(f / 10000) + 3 : 0)),
      },
    });
    const roll = compare(ref, bounce).rules.find((r) => r.kind === 'rolloff');
    expect(roll).toBeDefined();
    const hz = (roll as Extract<Rule, { kind: 'rolloff' }>).hz;
    expect(hz).toBeGreaterThan(9500);
    expect(hz).toBeLessThan(10600);
    expect(ruleText(roll!).text).toBe('Your highs roll off earlier (above 10 kHz).');
  });

  it('mentions tempo, key and true peak differences', () => {
    const { rules } = compare(
      side(),
      side({ bpm: 122, key: { root: 0, mode: 'major' }, truePeak: 0.4 }),
    );
    const texts = rules.map((r) => ruleText(r));
    expect(texts.map((t) => t.text)).toEqual(
      expect.arrayContaining([
        'The reference is at 124.0 BPM and your track at 122.0 BPM.',
        'The reference reads as A minor and your track as C major. They share the same notes.',
        'Your true peak reaches +0.4 dBTP.',
      ]),
    );
  });
});
