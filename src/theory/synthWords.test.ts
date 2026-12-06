/**
 * @file src/theory/synthWords.test.ts
 * @author Asifur Rahman
 * @description Unit tests for `theory/synthWords.ts`: the low cut and high cut slider, resonance
 * and descriptions, unison detune and pan, and counting the voices a clip needs.
 */

import { describe, expect, it } from 'vitest';
import {
  CUTOFF_STEPS,
  beatsPerSecond,
  centsRatio,
  cutEffect,
  cutFilterDb,
  cutFilterPeakDb,
  cutFilterSpoken,
  cutFilterSummary,
  cutoffToSlider,
  detunedSine,
  mostNotesAtOnce,
  resonanceQ,
  resonanceWord,
  sliderToCutoff,
  soundingAt,
  unisonDetunes,
  unisonPans,
  voicesWithTails,
  type CutFilter,
} from './synthWords';

describe('low cut and high cut', () => {
  it('the cutoff slider runs from 20 Hz to 20 kHz on a log scale', () => {
    expect(sliderToCutoff(0)).toBe(20);
    expect(sliderToCutoff(CUTOFF_STEPS)).toBe(20000);
    // The middle of the slider is the middle of the range in octaves: about 630 Hz.
    expect(sliderToCutoff(CUTOFF_STEPS / 2)).toBeCloseTo(632, -1);
    for (const hz of [50, 400, 1000, 6000]) {
      expect(sliderToCutoff(cutoffToSlider(hz)) / hz).toBeGreaterThan(0.96);
      expect(sliderToCutoff(cutoffToSlider(hz)) / hz).toBeLessThan(1.04);
    }
  });

  it('a high cut passes the lows and turns the highs down', () => {
    const f: CutFilter = { kind: 'highcut', hz: 1000, resonance: 0 };
    expect(cutFilterDb(f, 100)).toBeCloseTo(0, 0);
    expect(cutFilterDb(f, 1000)).toBeCloseTo(-3, 0);
    // About 12 dB per octave, a few octaves above the cutoff.
    const octave = cutFilterDb(f, 4000) - cutFilterDb(f, 8000);
    expect(octave).toBeGreaterThan(11);
    expect(octave).toBeLessThan(13);
  });

  it('a low cut does the opposite', () => {
    const f: CutFilter = { kind: 'lowcut', hz: 1000, resonance: 0 };
    expect(cutFilterDb(f, 10000)).toBeCloseTo(0, 0);
    expect(cutFilterDb(f, 1000)).toBeCloseTo(-3, 0);
    expect(cutFilterDb(f, 100)).toBeLessThan(-35);
  });

  it('resonance grows a peak at the cutoff, from none to a lot', () => {
    expect(resonanceQ(0)).toBeCloseTo(0.707, 2);
    expect(resonanceQ(100)).toBeCloseTo(8);
    const none = cutFilterPeakDb({ kind: 'highcut', hz: 1000, resonance: 0 });
    const some = cutFilterPeakDb({ kind: 'highcut', hz: 1000, resonance: 50 });
    const lots = cutFilterPeakDb({ kind: 'highcut', hz: 1000, resonance: 100 });
    expect(none).toBeLessThan(0.5);
    expect(some).toBeGreaterThan(3);
    expect(lots).toBeGreaterThan(some);
    expect(lots).toBeCloseTo(18, 0);
  });

  it('names resonance in words, because the numbers differ between synths', () => {
    expect([0, 20, 50, 90].map(resonanceWord)).toEqual(['none', 'a little', 'some', 'a lot']);
  });

  it('says what each setting does, in words and for screen readers', () => {
    expect(cutEffect('highcut', 800)).toMatch(/dark and muffled/);
    expect(cutEffect('lowcut', 150)).toMatch(/room for the kick and bass/);
    const f: CutFilter = { kind: 'highcut', hz: 960, resonance: 80 };
    expect(cutFilterSummary(f)).toBe(
      'High cut at 960 Hz: dark and muffled, like music through a wall. A lot of resonance: the filter rings and whistles there.',
    );
    const spoken = cutFilterSpoken(f);
    expect(spoken).toMatch(/^Graph of a high cut, also called a low-pass filter, at 960 hertz/);
    expect(spoken).toMatch(/One octave above, at 1\.92 kilohertz, it is \d+ dB quieter\./);
    expect(spoken).toMatch(/a peak of about \d+ dB/);
    expect(cutFilterSpoken({ kind: 'lowcut', hz: 200, resonance: 0 })).toMatch(
      /smooth, with no peak/,
    );
  });
});

describe('unison', () => {
  it('spreads the copies evenly around the note, in pitch and from left to right', () => {
    expect(unisonDetunes(1, 20)).toEqual([0]);
    expect(unisonDetunes(3, 20)).toEqual([-10, 0, 10]);
    const seven = unisonDetunes(7, 30);
    expect(seven).toHaveLength(7);
    expect(seven.reduce((a, b) => a + b, 0)).toBeCloseTo(0);
    expect(unisonPans(1)).toEqual([0]);
    expect(unisonPans(3)).toEqual([-1, 0, 1]);
    expect(unisonPans(3, 0.5)).toEqual([-0.5, 0, 0.5]);
  });

  it('a detuned copy starts in step and drifts', () => {
    expect(centsRatio(1200)).toBeCloseTo(2);
    expect(detunedSine(0, 4, 50)).toBe(0);
    // An eighth of a cycle in, still rising, the copy tuned up is ahead of the one tuned down.
    expect(detunedSine(1 / 32, 4, 100)).toBeGreaterThan(detunedSine(1 / 32, 4, -100));
    // Two copies of A3 (MIDI 69, 440 Hz; Live calls it A3) 10 cents apart pulse about 2.5 times a second.
    expect(beatsPerSecond(440, 10)).toBeCloseTo(2.55, 1);
  });
});

describe('mono and poly', () => {
  const line = [
    { midi: 69, start: 0, length: 4 },
    { midi: 72, start: 4, length: 4 },
  ];
  const chord = [
    { midi: 69, start: 0, length: 8 },
    { midi: 72, start: 0, length: 8 },
    { midi: 76, start: 0, length: 8 },
  ];

  it('counts the notes sounding together', () => {
    expect(soundingAt(line, 3)).toBe(1);
    // The first note has ended on the step where the next one starts.
    expect(soundingAt(line, 4)).toBe(1);
    expect(mostNotesAtOnce(line)).toBe(1);
    expect(mostNotesAtOnce(chord)).toBe(3);
    expect(mostNotesAtOnce([])).toBe(0);
  });

  it('a held part with long release tails needs twice the notes', () => {
    expect(voicesWithTails(3)).toBe(6);
  });
});
