/**
 * @file src/theory/phrase.test.ts
 * @author Asifur Rahman
 * @description Unit tests for `theory/phrase.ts`: call-and-response structure at 4, 8 and 16 bars,
 * the example melody, the helpers and the 16-bar worked example.
 */

import { describe, expect, it } from 'vitest';
import {
  COMBINED,
  COMBINED_BARS,
  PHRASE_SIZES,
  clipSpan,
  combinedMelody,
  degreeMidi,
  lastDegree,
  notesIn,
  phraseFills,
  phraseMelody,
  phraseParts,
  sharedBars,
} from './phrase';

const whole = (size: (typeof PHRASE_SIZES)[number]) => {
  const [call, response] = phraseParts(size);
  return { call: call!, response: response! };
};

describe('phrase structure', () => {
  it('splits every size in half: the response starts where the call ends', () => {
    for (const size of PHRASE_SIZES) {
      const { call, response } = whole(size);
      expect(call).toMatchObject({ role: 'call', level: 'whole', from: 0, bars: size / 2 });
      expect(response.role).toBe('response');
      expect(response.from).toBe(call.from + call.bars);
      expect(response.from + response.bars).toBe(size);
    }
  });

  it('nests 16 bars: each 8 is a 4-bar call and a 4-bar response', () => {
    expect(phraseParts(4)).toHaveLength(2);
    expect(phraseParts(8)).toHaveLength(2);
    const inner = phraseParts(16).filter((p) => p.level === 'inner');
    expect(inner.map((p) => [p.role, p.from, p.bars])).toEqual([
      ['call', 0, 4],
      ['response', 4, 4],
      ['call', 8, 4],
      ['response', 12, 4],
    ]);
  });

  it('puts fills at the end of long phrases only', () => {
    expect(phraseFills(4)).toEqual([]);
    expect(phraseFills(8)).toEqual([{ from: 7, bars: 1 }]);
    expect(phraseFills(16)).toEqual([
      { from: 7, bars: 1 },
      { from: 14, bars: 2 },
    ]);
  });
});

describe('phrase melody', () => {
  it('fills the phrase, in time order, with nothing past the end', () => {
    for (const size of PHRASE_SIZES) {
      const notes = phraseMelody(size);
      expect(notes[0]!.at).toBe(0);
      for (let i = 1; i < notes.length; i++)
        expect(notes[i]!.at).toBeGreaterThanOrEqual(notes[i - 1]!.at + notes[i - 1]!.len);
      const last = notes.at(-1)!;
      expect(last.at + last.len).toBeLessThanOrEqual(size);
      // Every bar has notes.
      for (let b = 0; b < size; b++)
        expect(notesIn(notes, { from: b, bars: 1 }).length).toBeGreaterThan(0);
    }
  });

  it('gives each note to the part that plays it', () => {
    for (const size of PHRASE_SIZES) {
      const parts = phraseParts(size);
      const level = size === 16 ? 'inner' : 'whole';
      for (const n of phraseMelody(size)) {
        const part = parts.find(
          (p) => p.level === level && n.at >= p.from && n.at < p.from + p.bars,
        );
        expect(part?.role).toBe(n.role);
      }
    }
  });

  it('starts the response like the call and changes the ending', () => {
    expect(sharedBars(phraseMelody(4), whole(4).call, whole(4).response)).toBe(1);
    expect(sharedBars(phraseMelody(8), whole(8).call, whole(8).response)).toBe(2);
    // 16 bars: the second half repeats six bars of the first, then ends differently.
    expect(sharedBars(phraseMelody(16), whole(16).call, whole(16).response)).toBe(6);
  });

  it('ends the call away from the root and the response on it', () => {
    for (const size of PHRASE_SIZES) {
      const notes = phraseMelody(size);
      const { call, response } = whole(size);
      expect(lastDegree(notes, call)).not.toBe(0);
      expect(lastDegree(notes, response)).toBe(0);
    }
    // 4 and 8 bars: the call stops on the second note of the scale.
    expect(lastDegree(phraseMelody(4), whole(4).call)).toBe(1);
    expect(lastDegree(phraseMelody(8), whole(8).call)).toBe(1);
  });

  it('leaves the first half of 16 bars open, on the fifth note of the scale', () => {
    const notes = phraseMelody(16);
    const ends = phraseParts(16)
      .filter((p) => p.level === 'inner')
      .map((p) => lastDegree(notes, p));
    expect(ends).toEqual([1, 4, 1, 0]);
  });

  it('leaves the last beat of every ending empty, for a fill or a gap', () => {
    for (const size of PHRASE_SIZES) {
      const notes = phraseMelody(size);
      for (const p of phraseParts(size)) {
        const end = p.from + p.bars;
        expect(notes.some((n) => n.at + n.len > end - 0.25 && n.at < end)).toBe(false);
      }
    }
  });
});

describe('helpers', () => {
  it('turns scale degrees into MIDI notes, going up an octave past the top', () => {
    const minor = [0, 2, 3, 5, 7, 8, 10];
    expect(degreeMidi(69, minor, 0)).toBe(69);
    expect(degreeMidi(69, minor, 1)).toBe(71);
    expect(degreeMidi(69, minor, 4)).toBe(76);
    expect(degreeMidi(69, minor, 7)).toBe(81);
    // Five-note scales work too.
    expect(degreeMidi(60, [0, 3, 5, 7, 10], 6)).toBe(75);
  });

  it('clips a span to a row of the chart', () => {
    expect(clipSpan({ from: 0, bars: 16 }, 8, 8)).toEqual({ from: 0, bars: 8 });
    expect(clipSpan({ from: 14, bars: 2 }, 8, 8)).toEqual({ from: 6, bars: 2 });
    expect(clipSpan({ from: 6, bars: 4 }, 0, 8)).toEqual({ from: 6, bars: 2 });
    expect(clipSpan({ from: 0, bars: 4 }, 8, 8)).toBeNull();
  });
});

describe('the worked example', () => {
  it('lets the answer fill exactly the gaps the lead leaves', () => {
    const covered = Array.from({ length: COMBINED_BARS }, () => 0);
    for (const s of [...COMBINED.calls, ...COMBINED.answers])
      for (let b = s.from; b < s.from + s.bars; b++) covered[b]! += 1;
    expect(covered.every((n) => n === 1)).toBe(true);
    COMBINED.answers.forEach((a, i) => {
      const c = COMBINED.calls[i]!;
      expect(a.from).toBe(c.from + c.bars);
    });
  });

  it('plays calls only in call bars and answers only in answer bars', () => {
    const inAny = (spans: readonly { from: number; bars: number }[], at: number) =>
      spans.some((s) => at >= s.from && at < s.from + s.bars);
    for (const n of combinedMelody())
      expect(inAny(n.role === 'call' ? COMBINED.calls : COMBINED.answers, n.at)).toBe(true);
  });

  it('changes the answer at bar 8 and comes home at bar 16', () => {
    const notes = combinedMelody();
    const ends = COMBINED.answers.map((a) => lastDegree(notes, a));
    expect(ends).toEqual([0, 4, 0, 0]);
    const last = notes.at(-1)!;
    expect(last.at + last.len).toBeLessThanOrEqual(COMBINED.gapFrom);
  });
});
