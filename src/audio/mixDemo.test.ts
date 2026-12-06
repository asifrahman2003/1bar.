/**
 * @file src/audio/mixDemo.test.ts
 * @author Asifur Rahman
 * @description Unit tests for `mixDemo`: which tracks hit on which steps, and when each
 * strip meter lights (mutes, solos and sends to the returns).
 */
import { describe, expect, it } from 'vitest';
import { stripHot, trackHitAt } from './mixDemo';
import { DELAY, MAIN, REVERB } from '@/store/mixer';

describe('mix demo parts', () => {
  it('puts the kick on every beat and the clap on 2 and 4', () => {
    const kicks = Array.from({ length: 16 }, (_, i) => i).filter((i) => trackHitAt(0, i));
    expect(kicks).toEqual([0, 4, 8, 12]);
    const claps = Array.from({ length: 16 }, (_, i) => i).filter((i) => trackHitAt(1, i));
    expect(claps).toEqual([4, 12]);
  });

  it('is silent when stopped', () => {
    for (let t = 0; t < 8; t++) expect(trackHitAt(t, -1)).toBe(false);
  });
});

describe('strip meters', () => {
  const base = () => ({
    volume: [0.86, 0.68, 0.54, 0.5, 0.76, 0.6, 0.62, 0.72, 0.58, 0.54, 0.8],
    sendA: [0, 0.3, 0.15, 0.2, 0, 0.5, 0.4, 0.5],
    sendB: [0, 0, 0, 0.15, 0, 0.2, 0.5, 0.4],
    mute: {} as Record<number, boolean>,
    solo: {} as Record<number, boolean>,
    step: 0,
  });

  it('lights nothing when stopped', () => {
    const m = { ...base(), step: -1 };
    for (let i = 0; i <= MAIN; i++) expect(stripHot(i, m)).toBe(false);
  });

  it('lights the kick and the main on beat 1, but not a muted or unsoloed kick', () => {
    expect(stripHot(0, base())).toBe(true);
    expect(stripHot(MAIN, base())).toBe(true);
    expect(stripHot(0, { ...base(), mute: { 0: true } })).toBe(false);
    expect(stripHot(0, { ...base(), solo: { 4: true } })).toBe(false);
  });

  it('lights a return only when an audible playing track sends to it', () => {
    // Step 0: kick (no sends), chords and lead (both send to A and B) play.
    expect(stripHot(REVERB, base())).toBe(true);
    expect(stripHot(REVERB, { ...base(), mute: { 5: true } })).toBe(true);
    expect(stripHot(REVERB, { ...base(), mute: { 5: true, 6: true } })).toBe(false);
    expect(stripHot(DELAY, { ...base(), sendB: [0, 0, 0, 0, 0, 0, 0, 0] })).toBe(false);
    expect(stripHot(REVERB, { ...base(), mute: { [REVERB]: true } })).toBe(false);
  });
});
