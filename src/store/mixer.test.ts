/**
 * @file src/store/mixer.test.ts
 * @author Asifur Rahman
 * @description Unit tests for `store/mixer.ts`: the default strip, applying a mixing move over the
 * default mix, and reset.
 */

import { beforeEach, describe, expect, it } from 'vitest';
import { DEFAULT_STRIP, useMixer } from './mixer';
import { MIX_MOVES, MIX_STRIPS } from '@/content/mix';

describe('mixer store', () => {
  beforeEach(() => {
    useMixer.getState().reset();
    useMixer.getState().select(DEFAULT_STRIP);
  });

  it('opens on the bass strip with every strip described', () => {
    expect(MIX_STRIPS).toHaveLength(11);
    expect(MIX_STRIPS[useMixer.getState().selected]?.name).toBe('Bass');
  });

  it('applies a move on top of the default mix', () => {
    const m = useMixer.getState();
    m.setVolume(0, 0.1);
    m.toggleMute(3);
    const drown = MIX_MOVES.findIndex((x) => x.label === 'Drown the vocal in reverb');
    m.applyMove(drown, MIX_MOVES[drown]!.preset);
    const s = useMixer.getState();
    expect(s.move).toBe(drown);
    expect(s.volume[0]).toBe(0.86);
    expect(s.mute).toEqual({});
    expect(s.solo).toEqual({ 7: true, 5: true });
    expect(s.sendA[7]).toBe(1);
    expect(s.sendB[7]).toBe(0);
    expect(s.sendA[5]).toBe(0.5);
  });

  it('reset clears the last move and keeps the selected strip', () => {
    const m = useMixer.getState();
    m.select(0);
    m.applyMove(4, MIX_MOVES[4]!.preset);
    expect(useMixer.getState().mute).toEqual({ 0: true });
    m.reset();
    expect(useMixer.getState().move).toBe(-1);
    expect(useMixer.getState().mute).toEqual({});
    expect(useMixer.getState().selected).toBe(0);
  });
});
