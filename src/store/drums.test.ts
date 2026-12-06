/**
 * @file src/store/drums.test.ts
 * @author Asifur Rahman
 * @description Unit tests for `store/drums.ts`: swing, pattern loading and toggling, loop length
 * and grid, the mute, solo and Main gain maths, and `setRowRhythm`.
 */

import { beforeEach, describe, expect, it } from 'vitest';
import { DRUM_PATTERNS, DRUM_ROW_IDS, patternToHits } from '@/content/drumPatterns';
import {
  DEFAULT_VOLUME,
  chordOutputGain,
  drumOutputGain,
  mainGain,
  mainScale,
  rowGain,
  stripGain,
  useDrums,
} from './drums';

beforeEach(() =>
  useDrums.setState({ swing: 0, mute: {}, solo: {}, volume: { ...DEFAULT_VOLUME } }),
);

describe('drums store', () => {
  it('starts straight', () => {
    expect(useDrums.getState().swing).toBe(0);
  });

  it('stores swing as a whole percentage between 0 and 100', () => {
    useDrums.getState().setSwing(42.6);
    expect(useDrums.getState().swing).toBe(43);
    useDrums.getState().setSwing(250);
    expect(useDrums.getState().swing).toBe(100);
    useDrums.getState().setSwing(-5);
    expect(useDrums.getState().swing).toBe(0);
  });

  it('applies mute and solo to row gain', () => {
    const d = useDrums.getState();
    expect(rowGain(d, 'k')).toBe(d.volume.k);
    d.toggleSolo('s');
    expect(rowGain(useDrums.getState(), 'k')).toBe(0);
    expect(rowGain(useDrums.getState(), 's')).toBe(d.volume.s);
    useDrums.getState().toggleMute('s');
    expect(rowGain(useDrums.getState(), 's')).toBe(0);
  });

  it('starts at the prototype fader levels, with the added rows beside them', () => {
    expect(useDrums.getState().volume).toEqual({
      k: 0.9,
      s: 0.8,
      cl: 0.8,
      c: 0.6,
      o: 0.6,
      sh: 0.5,
      pc: 0.6,
      ch: 0.8,
      m: 0.9,
    });
  });

  it('has hits for all seven rows', () => {
    useDrums.getState().selectPattern(0);
    expect(Object.keys(useDrums.getState().hits)).toEqual([...DRUM_ROW_IDS]);
    expect(DRUM_ROW_IDS).toEqual(['k', 's', 'cl', 'c', 'o', 'sh', 'pc']);
  });

  it('mutes and solos the clap, shaker and perc like any other row', () => {
    const d = useDrums.getState();
    expect(rowGain(d, 'cl')).toBe(0.8);
    expect(rowGain(d, 'sh')).toBe(0.5);
    expect(rowGain(d, 'pc')).toBe(0.6);
    d.toggleSolo('sh');
    expect(rowGain(useDrums.getState(), 'sh')).toBe(0.5);
    expect(rowGain(useDrums.getState(), 'cl')).toBe(0);
    expect(rowGain(useDrums.getState(), 'k')).toBe(0);
    useDrums.getState().toggleMute('sh');
    expect(rowGain(useDrums.getState(), 'sh')).toBe(0);
  });

  it('clamps fader levels to 0–1', () => {
    useDrums.getState().setVolume('ch', 1.4);
    expect(useDrums.getState().volume.ch).toBe(1);
    useDrums.getState().setVolume('m', -1);
    expect(useDrums.getState().volume.m).toBe(0);
  });
});

describe('length and grid', () => {
  const house = DRUM_PATTERNS[0]!;
  const techHouse = DRUM_PATTERNS.find((p) => p.name === 'Tech house')!;

  beforeEach(() =>
    useDrums.setState({ bars: 1, grid: 16, patternIndex: 0, hits: patternToHits(house) }),
  );

  it('starts as one bar of 16ths', () => {
    const d = useDrums.getState();
    expect(d.bars).toBe(1);
    expect(d.grid).toBe(16);
    expect(d.hits.k).toHaveLength(16);
  });

  it('copies bar 1 into new bars, like Duplicate Loop', () => {
    useDrums.getState().setBars(2);
    const { bars, hits } = useDrums.getState();
    expect(bars).toBe(2);
    for (const row of DRUM_ROW_IDS) {
      expect(hits[row], row).toHaveLength(32);
      expect(hits[row].slice(16), row).toEqual(hits[row].slice(0, 16));
    }
  });

  it('repeats the existing bars, edits included, when lengthening again', () => {
    const d = useDrums.getState();
    d.setBars(2);
    useDrums.getState().toggle('s', 16 + 15); // a pickup snare at the end of bar 2
    useDrums.getState().setBars(4);
    const s = useDrums.getState().hits.s;
    expect(s).toHaveLength(64);
    expect(s[31]).toBe(true);
    expect(s[63]).toBe(true);
    expect(s[15]).toBe(false);
    expect(s[47]).toBe(false);
  });

  it('drops the extra bars when shortening', () => {
    useDrums.getState().setBars(3);
    useDrums.getState().toggle('k', 32 + 2);
    useDrums.getState().setBars(1);
    expect(useDrums.getState().hits.k).toEqual(patternToHits(house).k);
  });

  it('loads presets as one bar repeated across the length', () => {
    useDrums.getState().setBars(3);
    useDrums.getState().selectPattern(DRUM_PATTERNS.indexOf(techHouse));
    const { hits, bars } = useDrums.getState();
    expect(bars).toBe(3);
    const one = patternToHits(techHouse).c;
    expect(hits.c).toEqual([...one, ...one, ...one]);
  });

  it('keeps off-16th hits when switching to the 1/8 grid', () => {
    useDrums.getState().selectPattern(DRUM_PATTERNS.indexOf(techHouse));
    const before = useDrums.getState().hits;
    useDrums.getState().setGrid(8);
    expect(useDrums.getState().grid).toBe(8);
    expect(useDrums.getState().hits).toBe(before);
    expect(before.c[1]).toBe(true);
    // Editing an on-beat cell leaves the hidden 16th after it alone.
    useDrums.getState().toggle('c', 0);
    expect(useDrums.getState().hits.c[0]).toBe(true);
    expect(useDrums.getState().hits.c[1]).toBe(true);
  });

  it('toggles absolute steps and ignores steps outside the loop', () => {
    useDrums.getState().setBars(2);
    useDrums.getState().toggle('o', 20);
    expect(useDrums.getState().hits.o[20]).toBe(true);
    expect(useDrums.getState().hits.o[4]).toBe(false);
    const before = useDrums.getState().hits;
    useDrums.getState().toggle('o', 32);
    expect(useDrums.getState().hits).toBe(before);
  });

  it('clears every bar', () => {
    useDrums.getState().setBars(4);
    useDrums.getState().clear();
    const { hits } = useDrums.getState();
    expect(hits.k).toHaveLength(64);
    for (const row of DRUM_ROW_IDS) expect(hits[row], row).toHaveLength(64);
    expect(Object.values(hits).flat().some(Boolean)).toBe(false);
  });
});

describe('mixer gain maths', () => {
  const base = { volume: { ...DEFAULT_VOLUME }, mute: {}, solo: {} };

  it('leaves the sound as it was at the defaults', () => {
    expect(mainScale(base)).toBeCloseTo(1);
    expect(drumOutputGain(base, 'k')).toBeCloseTo(0.9);
    expect(drumOutputGain(base, 'c')).toBeCloseTo(0.6);
    expect(chordOutputGain(base)).toBeCloseTo(0.8);
  });

  it('scales drums and chords together with Main', () => {
    const loud = { ...base, volume: { ...DEFAULT_VOLUME, m: 0.45 } };
    expect(mainGain(loud)).toBe(0.45);
    expect(drumOutputGain(loud, 'k')).toBeCloseTo(0.45);
    expect(chordOutputGain(loud)).toBeCloseTo(0.4);
    const full = { ...base, volume: { ...DEFAULT_VOLUME, m: 1 } };
    expect(chordOutputGain(full)).toBeCloseTo(0.8 / 0.9);
  });

  it('silences everything when Main is muted', () => {
    const muted = { ...base, mute: { m: true } };
    expect(mainGain(muted)).toBe(0);
    expect(drumOutputGain(muted, 's')).toBe(0);
    expect(chordOutputGain(muted)).toBe(0);
    // The strips themselves keep their level, so the meters still show them.
    expect(stripGain(muted, 's')).toBe(0.8);
  });

  it('follows the Chords fader and mute', () => {
    expect(chordOutputGain({ ...base, volume: { ...DEFAULT_VOLUME, ch: 0.4 } })).toBeCloseTo(0.4);
    expect(chordOutputGain({ ...base, mute: { ch: true } })).toBe(0);
    expect(drumOutputGain({ ...base, mute: { ch: true } }, 'k')).toBeCloseTo(0.9);
  });

  it('solos chords against drums, and drums against chords', () => {
    const chordsSolo = { ...base, solo: { ch: true } };
    expect(chordOutputGain(chordsSolo)).toBeCloseTo(0.8);
    expect(drumOutputGain(chordsSolo, 'k')).toBe(0);
    const kickSolo = { ...base, solo: { k: true } };
    expect(chordOutputGain(kickSolo)).toBe(0);
    expect(drumOutputGain(kickSolo, 'k')).toBeCloseTo(0.9);
  });

  it('falls back to the defaults for missing volumes', () => {
    const partial = { volume: { k: 0.5 }, mute: {}, solo: {} };
    expect(rowGain(partial, 'k')).toBe(0.5);
    expect(chordOutputGain(partial)).toBeCloseTo(0.8);
  });
});

describe('setRowRhythm', () => {
  it('writes a one-bar rhythm into every bar of one row and leaves the others', () => {
    const s = useDrums.getState();
    s.selectPattern(0);
    s.setBars(2);
    const kickBefore = [...useDrums.getState().hits.k];
    const snareBefore = [...useDrums.getState().hits.s];
    s.setRowRhythm('cl', [0, 3, 6, 8, 11, 14]);
    const clap = useDrums.getState().hits.cl;
    expect(clap).toHaveLength(32);
    expect(clap.flatMap((on, i) => (on ? [i] : []))).toEqual([
      0, 3, 6, 8, 11, 14, 16, 19, 22, 24, 27, 30,
    ]);
    expect(useDrums.getState().hits.k).toEqual(kickBefore);
    expect(useDrums.getState().hits.s).toEqual(snareBefore);
    s.setBars(1);
  });
});
