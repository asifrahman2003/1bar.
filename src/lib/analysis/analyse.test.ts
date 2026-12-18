/**
 * @file src/lib/analysis/analyse.test.ts
 * @author Asifur Rahman
 * @description Unit tests for `analyse`: a whole synthetic track end to end (tempo,
 * loudness, bands and sections) and mixing channels to mono.
 *
 * Inputs are synthetic signals from `testSignals.ts`, so the expected answers are known.
 */
import { describe, expect, it } from 'vitest';
import { analyse, mixToMono } from './analyse';
import { partsSignal } from './testSignals';

const BANDS = [
  { lo: 20, hi: 60 },
  { lo: 60, hi: 250 },
  { lo: 250, hi: 500 },
  { lo: 500, hi: 2000 },
  { lo: 2000, hi: 4000 },
  { lo: 4000, hi: 6000 },
  { lo: 6000, hi: 20000 },
];

describe('analyse', () => {
  it('measures a whole synthetic track: tempo, loudness, bands and sections', async () => {
    const sr = 48000;
    const x = partsSignal(
      [
        { bars: 16, full: true },
        { bars: 8, full: false },
        { bars: 16, full: true },
      ],
      sr,
    );
    const stages: string[] = [];
    let last = 0;
    const r = await analyse({ channels: [x], sampleRate: sr, bands: BANDS }, (f, stage) => {
      expect(f).toBeGreaterThanOrEqual(last);
      last = f;
      if (!stages.includes(stage)) stages.push(stage);
    });
    expect(stages).toEqual(['loudness', 'spectrum', 'tempo', 'sections']);
    expect(last).toBe(1);
    expect(Math.abs(r.tempo.bpm - 124)).toBeLessThanOrEqual(0.5);
    expect(r.loudness.integrated).toBeLessThan(0);
    expect(r.loudness.integrated).toBeGreaterThan(-30);
    // Sub and bass dominate this track.
    expect(Math.max(...r.bands)).toBe(r.bands[0]);
    expect(r.spectrum.freqs).toHaveLength(r.spectrum.db.length);
    expect(r.sections.map((s) => [s.label, s.start, s.end])).toEqual([
      ['Drop', 0, 16],
      ['Breakdown', 16, 24],
      ['Drop', 24, 40],
    ]);
  }, 20_000); // A whole track of audio: slow when the machine is busy.

  it('mixes channels to mono', () => {
    const m = mixToMono([Float32Array.from([1, 0]), Float32Array.from([0, 1])]);
    expect(Array.from(m)).toEqual([0.5, 0.5]);
  });
});
