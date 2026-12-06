/**
 * @file src/audio/callResponseDemo.test.ts
 * @author Asifur Rahman
 * @description Unit tests for `callResponseDemo`: the events of each phrase size and of
 * the worked 16-bar example (melody, kick gaps, fills, the bar-9 change and the final gap), the
 * lead's register and the playhead.
 */
import { describe, expect, it } from 'vitest';
import {
  barPosition,
  callResponseBars,
  callResponseEvents,
  leadTonicMidi,
  type CallResponseId,
} from './callResponseDemo';
import { COMBINED, COMBINED_BARS, phraseMelody } from '@/theory/phrase';

const IDS: readonly CallResponseId[] = [4, 8, 16, 'combined'];
const of = (id: CallResponseId, voice: string) =>
  callResponseEvents(id).filter((e) => e.voice === voice);

describe('call and response examples', () => {
  it('lasts as long as the phrase: 4, 8 and 16 bars', () => {
    expect(IDS.map(callResponseBars)).toEqual([4, 8, 16, 16]);
  });

  it('lists events in time order, with nothing before the start or past the end', () => {
    for (const id of IDS) {
      const events = callResponseEvents(id);
      expect(events.length).toBeGreaterThan(0);
      for (let i = 1; i < events.length; i++)
        expect(events[i]!.at).toBeGreaterThanOrEqual(events[i - 1]!.at);
      for (const e of events) {
        expect(e.at).toBeGreaterThanOrEqual(0);
        expect(e.at + (e.len ?? 0)).toBeLessThanOrEqual(callResponseBars(id));
      }
    }
  });

  it('plays the phrase melody: the response starts where the call ends', () => {
    for (const size of [4, 8, 16] as const) {
      const calls = of(size, 'call');
      const responses = of(size, 'response');
      expect(calls.length + responses.length).toBe(phraseMelody(size).length);
      expect(calls[0]!.at).toBe(0);
      // The first response note falls on the bar line where the first call ends.
      expect(responses[0]!.at).toBe(size === 16 ? 4 : size / 2);
      expect(calls.every((e) => e.degree !== undefined)).toBe(true);
    }
  });

  it('answers the first half of 16 bars with the second: same start, ending on the root', () => {
    const melody = callResponseEvents(16).filter((e) => e.degree !== undefined);
    const half = (from: number) =>
      melody.filter((e) => e.at >= from && e.at < from + 8).map((e) => [e.at - from, e.degree]);
    const [first, second] = [half(0), half(8)];
    const until = (rows: (number | undefined)[][], bars: number) =>
      rows.filter((r) => r[0]! < bars);
    expect(until(second, 6)).toEqual(until(first, 6));
    expect(second).not.toEqual(first);
    expect(first.at(-1)![1]).toBe(4);
    expect(second.at(-1)![1]).toBe(0);
  });

  it('keeps a quiet kick on every beat, and drops it for the last beat before a fill mark', () => {
    expect(of(4, 'kick').map((e) => e.at)).toEqual(Array.from({ length: 16 }, (_, i) => i / 4));
    const eight = of(8, 'kick').map((e) => e.at);
    expect(eight).toHaveLength(31);
    expect(eight).not.toContain(7.75);
    const sixteen = of(16, 'kick').map((e) => e.at);
    expect(sixteen).toHaveLength(62);
    expect(sixteen).not.toContain(7.75);
    expect(sixteen).not.toContain(15.75);
    for (const e of of(8, 'kick')) expect(e.vol).toBeLessThan(0.5);
  });
});

describe('the worked example', () => {
  it('keeps bass and drums going under every bar', () => {
    for (let bar = 0; bar < COMBINED_BARS; bar++) {
      const inBar = (voice: string) =>
        of('combined', voice).filter((e) => Math.floor(e.at) === bar).length;
      expect(inBar('kick'), `kick, bar ${bar + 1}`).toBeGreaterThanOrEqual(3);
      // Bar 16 loses its last beat to the gap.
      expect(inBar('bass'), `bass, bar ${bar + 1}`).toBe(bar === COMBINED.lastBar ? 3 : 4);
    }
  });

  it('fills the end of bar 8 and opens bar 9 with a crash', () => {
    const fill = of('combined', 'snare').filter((e) => e.at < 8);
    expect(fill).toHaveLength(8);
    expect(fill[0]!.at).toBe(7.5);
    expect(fill.at(-1)!.vol).toBeGreaterThan(fill[0]!.vol);
    expect(of('combined', 'crash').map((e) => e.at)).toEqual([8]);
  });

  it('changes one small thing at bar 9: the hat opens', () => {
    expect(of('combined', 'hat').every((e) => e.at < COMBINED.changeAt)).toBe(true);
    expect(of('combined', 'openHat').every((e) => e.at >= COMBINED.changeAt)).toBe(true);
    expect(of('combined', 'openHat').length).toBeGreaterThan(0);
  });

  it('leaves one beat of nothing at the end of bar 16', () => {
    const events = callResponseEvents('combined');
    expect(events.some((e) => e.at >= COMBINED.gapFrom)).toBe(false);
    expect(events.every((e) => e.at + (e.len ?? 0) <= COMBINED.gapFrom)).toBe(true);
    // A short fill on beat 3 leads into it.
    expect(of('combined', 'snare').filter((e) => e.at >= 15.5)).toHaveLength(4);
  });
});

describe('helpers', () => {
  it('puts the lead root between C3 and B3 in Live (MIDI 60 to 71)', () => {
    expect(leadTonicMidi(9)).toBe(69);
    expect(leadTonicMidi(0)).toBe(60);
    expect(leadTonicMidi(11)).toBe(71);
  });

  it('reports the playhead in bars, only while the example runs', () => {
    expect(barPosition(9.9, 10, 2, 8)).toBeNull();
    expect(barPosition(10, 10, 2, 8)).toBe(0);
    expect(barPosition(18, 10, 2, 8)).toBe(4);
    expect(barPosition(26.1, 10, 2, 8)).toBeNull();
  });
});
