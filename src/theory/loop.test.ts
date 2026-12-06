/**
 * @file src/theory/loop.test.ts
 * @author Asifur Rahman
 * @description Unit tests for `theory/loop.ts`: `activeLoop`, the rhythm as steps, rhythm edits
 * (strike, stretch, nudge, remove) and progression edits.
 */

import { describe, expect, it } from 'vitest';
import {
  activeLoop,
  addSlot,
  capSteps,
  chordStepCells,
  hitAt,
  maxHitLength,
  nudgeHit,
  progressionPresetIndex,
  removeSlot,
  rhythmPresetIndex,
  rhythmSteps,
  setSlot,
  stepHits,
  stretchHit,
  toggleHit,
} from './loop';
import { CHORD_RHYTHMS, rhythmCells } from './rhythms';
import { MINOR_PROGRESSIONS } from './progressions';
import { SCALES } from './scales';

const scale = (name: string) => SCALES.find((s) => s.name === name)!;
const empty = () => Array<number>(16).fill(0);

describe('activeLoop', () => {
  it('passes the stored progression, rhythm and change through for a seven-note scale', () => {
    const rhythm = rhythmSteps(CHORD_RHYTHMS[0]!);
    const loop = activeLoop({ degrees: [0, 3, 4], rhythm, changeEvery: 8 }, scale('Minor'));
    expect(loop).toEqual({ degrees: [0, 3, 4], rhythm, changeEvery: 8, hasChords: true });
  });

  it('has no chords for a scale without seven-note chords', () => {
    const loop = activeLoop(
      { degrees: [0, 3], rhythm: rhythmSteps(CHORD_RHYTHMS[2]!), changeEvery: 16 },
      scale('Hirajoshi'),
    );
    expect(loop.hasChords).toBe(false);
    expect(loop.degrees).toEqual([]);
  });
});

describe('rhythm steps', () => {
  it('turns every preset into the same cells as before', () => {
    for (const r of CHORD_RHYTHMS) {
      expect(chordStepCells(rhythmSteps(r))).toEqual(rhythmCells(r));
      expect(stepHits(rhythmSteps(r))).toEqual([...r.hits]);
    }
  });

  it('finds the preset a rhythm came from', () => {
    CHORD_RHYTHMS.forEach((r, i) => expect(rhythmPresetIndex(rhythmSteps(r))).toBe(i));
    expect(rhythmPresetIndex(toggleHit(rhythmSteps(CHORD_RHYTHMS[2]!), 0))).toBe(-1);
  });

  it('caps lengths at the next hit and the bar end', () => {
    const s = empty();
    s[0] = 10;
    s[4] = 2;
    s[14] = 9;
    expect(capSteps(s).filter((x) => x > 0)).toEqual([4, 2, 2]);
  });
});

describe('rhythm edits', () => {
  it('strikes and clears a hit with a click', () => {
    const on = toggleHit(empty(), 4, 2);
    expect(on[4]).toBe(2);
    expect(toggleHit(on, 4)[4]).toBe(0);
  });

  it('cuts a ringing chord short when a hit is placed inside it', () => {
    const held = rhythmSteps(CHORD_RHYTHMS[0]!); // one hit at 1.1, 15 long
    const out = toggleHit(held, 8);
    expect(out[0]).toBe(8);
    expect(out[8]).toBe(1);
  });

  it('never lets a hit ring into the next one', () => {
    const s = toggleHit(toggleHit(empty(), 0), 4);
    expect(maxHitLength(s, 0)).toBe(4);
    expect(nudgeHit(s, 0, 10)[0]).toBe(4);
    expect(nudgeHit(s, 0, -5)[0]).toBe(1);
    expect(maxHitLength(s, 4)).toBe(12);
  });

  it('shift-click grows a hit, then wraps it back to one cell', () => {
    let s = toggleHit(toggleHit(empty(), 0), 2);
    s = stretchHit(s, 0);
    expect(s[0]).toBe(2);
    s = stretchHit(s, 0);
    expect(s[0]).toBe(1);
  });

  it('shift-click on a later cell stretches the hit before it', () => {
    const s = stretchHit(toggleHit(empty(), 4), 7);
    expect(s[4]).toBe(4);
    expect(hitAt(s, 7)).toBe(4);
    expect(hitAt(s, 8)).toBe(-1);
    // Nothing before it: no change.
    expect(stretchHit(empty(), 3)).toEqual(empty());
  });

  it('ignores steps outside the bar', () => {
    expect(toggleHit(empty(), 16)).toEqual(empty());
    expect(toggleHit(empty(), -1)).toEqual(empty());
  });
});

describe('progression edits', () => {
  it('sets a slot to another degree', () => {
    expect(setSlot([0, 5, 2, 6], 1, 3)).toEqual([0, 3, 2, 6]);
    expect(setSlot([0, 5], 1, 9)).toEqual([0, 5]);
  });

  it('keeps between two and eight chords', () => {
    expect(addSlot([0, 3])).toEqual([0, 3, 0]);
    expect(addSlot([0, 1, 2, 3, 4, 5, 6, 0])).toHaveLength(8);
    expect(removeSlot([0, 3, 4], 1)).toEqual([0, 4]);
    expect(removeSlot([0, 3], 0)).toEqual([0, 3]);
  });

  it('finds the preset a progression came from', () => {
    expect(progressionPresetIndex([0, 3], MINOR_PROGRESSIONS)).toBe(1);
    expect(progressionPresetIndex([0, 3, 3], MINOR_PROGRESSIONS)).toBe(-1);
  });
});
