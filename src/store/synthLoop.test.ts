/**
 * @file src/store/synthLoop.test.ts
 * @author Asifur Rahman
 * @description Unit tests for `store/synthLoop.ts`: the starting pattern, adding and removing
 * notes, note length, loading a pattern and the play-along switches.
 */

import { beforeEach, describe, expect, it } from 'vitest';
import { useSynthLoop } from './synthLoop';
import { PLAY_KEY_COUNT, SYNTH_LOOPS } from '@/content/synths';

const s = () => useSynthLoop.getState();

beforeEach(() => {
  s().setPattern(0);
  s().setNoteLen(1);
  s().setDrums(false);
  s().setBass(false);
});

describe('synth loop store', () => {
  it('starts on the first pattern, unedited, with nothing playing along', () => {
    expect(s().pattern).toBe(0);
    expect(s().notes).toBe(SYNTH_LOOPS[0]!.notes);
    expect(s().edited).toBe(false);
    expect(s().drums).toBe(false);
    expect(s().bass).toBe(false);
  });

  it('a click on a note removes it and marks the loop as edited', () => {
    const before = s().notes.length;
    s().toggleCell(0, 0);
    expect(s().notes).toHaveLength(before - 1);
    expect(s().edited).toBe(true);
    // The preset itself is untouched.
    expect(SYNTH_LOOPS[0]!.notes).toHaveLength(before);
  });

  it('adds a note of the chosen length, cut short at the end of the bar', () => {
    s().clear();
    s().setNoteLen(4);
    s().toggleCell(2, 4);
    s().toggleCell(2, 14);
    expect(s().notes).toEqual([
      { step: 4, key: 2, len: 4 },
      { step: 14, key: 2, len: 2 },
    ]);
  });

  it('ignores a click outside the roll', () => {
    const notes = s().notes;
    s().toggleCell(1, 16);
    expect(s().notes).toBe(notes);
    expect(s().edited).toBe(false);
  });

  it('Clear empties the loop; choosing a pattern brings its notes back', () => {
    s().clear();
    expect(s().notes).toEqual([]);
    expect(s().edited).toBe(true);
    s().setPattern(2);
    expect(s().notes).toBe(SYNTH_LOOPS[2]!.notes);
    expect(s().edited).toBe(false);
    // Choosing the same pattern again also restores it.
    s().toggleCell(PLAY_KEY_COUNT - 1, 15);
    s().setPattern(2);
    expect(s().notes).toBe(SYNTH_LOOPS[2]!.notes);
  });

  it('ignores a pattern that does not exist', () => {
    s().setPattern(99);
    expect(s().pattern).toBe(0);
  });
});
