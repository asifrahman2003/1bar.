/**
 * @file src/theory/studyGuides.test.ts
 * @author Asifur Rahman
 * @description Unit tests for `theory/studyGuides.ts`: drum roll hits, note levels with release,
 * the spread pad voicing and the telephone band-pass.
 */

import { describe, expect, it } from 'vitest';
import { bandPassGain, noteLevel, rollHits, spreadVoicing, type NoteShape } from './studyGuides';

describe('rollHits', () => {
  it('spaces the hits of each bar evenly', () => {
    expect(rollHits([4])).toEqual([0, 0.25, 0.5, 0.75]);
    expect(rollHits([2, 4])).toEqual([0, 0.5, 1, 1.25, 1.5, 1.75]);
  });

  it('counts 60 hits in a roll that doubles from 1/4 to 1/32 notes', () => {
    const hits = rollHits([4, 8, 16, 32]);
    expect(hits).toHaveLength(60);
    expect(hits.at(-1)).toBeCloseTo(4 - 1 / 32);
    // Each bar starts on its downbeat.
    for (const bar of [0, 1, 2, 3]) expect(hits).toContain(bar);
  });
});

describe('noteLevel', () => {
  const pluck: NoteShape = { attack: 0.005, decay: 0.25, sustain: 0, release: 0.05 };
  const pad: NoteShape = { attack: 0.8, decay: 0.6, sustain: 0.75, release: 1.6 };

  it('starts at silence and peaks at the end of the attack', () => {
    expect(noteLevel(0, 2, pad)).toBe(0);
    expect(noteLevel(0.4, 2, pad)).toBeCloseTo(0.5);
    expect(noteLevel(0.8, 2, pad)).toBeCloseTo(1);
  });

  it('holds the sustain level while the key is down', () => {
    expect(noteLevel(1.9, 2, pad)).toBeCloseTo(0.75);
    // A pluck has no sustain: it is gone long before the key comes up.
    expect(noteLevel(1, 2, pluck)).toBe(0);
  });

  it('fades over the release once the key comes up', () => {
    expect(noteLevel(2.8, 2, pad)).toBeCloseTo(0.375);
    expect(noteLevel(3.6, 2, pad)).toBeCloseTo(0);
    expect(noteLevel(5, 2, pad)).toBe(0);
  });

  it('releases from the level it had reached if the key comes up early', () => {
    // Let go halfway up the attack: the fade starts from 0.5, not from full level.
    expect(noteLevel(0.4, 0.4, pad)).toBeCloseTo(0.5);
    expect(noteLevel(1.2, 0.4, pad)).toBeCloseTo(0.25);
  });
});

describe('spreadVoicing', () => {
  it('drops the root an octave and lifts the third to the top', () => {
    // Am7 close from A2 (Live numbering): A2 C3 E3 G3 becomes A1 E3 G3 C4.
    expect(spreadVoicing([57, 60, 64, 67])).toEqual([45, 64, 67, 72]);
    // A triad: C3 E3 G3 becomes C2 G3 E4.
    expect(spreadVoicing([60, 64, 67])).toEqual([48, 67, 76]);
  });

  it('keeps the same notes, only in other octaves, and stays in order', () => {
    const close = [57, 60, 64, 67];
    const open = spreadVoicing(close);
    expect(open.map((m) => m % 12).sort()).toEqual(close.map((m) => m % 12).sort());
    expect([...open].sort((a, b) => a - b)).toEqual(open);
  });

  it('leaves one or two notes alone', () => {
    expect(spreadVoicing([60])).toEqual([60]);
    expect(spreadVoicing([60, 67])).toEqual([60, 67]);
  });
});

describe('bandPassGain', () => {
  it('is 3 dB down at each edge and close to flat in the middle', () => {
    expect(bandPassGain(300, 300, 3000)).toBeCloseTo(-3, 0);
    expect(bandPassGain(3000, 300, 3000)).toBeCloseTo(-3, 0);
    expect(bandPassGain(950, 300, 3000)).toBeGreaterThan(-0.2);
  });

  it('cuts the lows and the highs by 12 dB per octave', () => {
    expect(bandPassGain(75, 300, 3000)).toBeCloseTo(-24, 0);
    expect(bandPassGain(12000, 300, 3000)).toBeCloseTo(-24, 0);
  });
});
