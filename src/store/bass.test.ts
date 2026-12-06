/**
 * @file src/store/bass.test.ts
 * @author Asifur Rahman
 * @description Unit tests for `store/bass.ts`: loading presets, click and shift-click edits, length
 * and grid changes, and the generators and modifiers.
 */

import { beforeEach, describe, expect, it } from 'vitest';
import { BASS_PATTERNS } from '@/theory/bass';
import { patternLine, type Kicks } from '@/theory/bassline';
import { useBass, type WriteInput } from './bass';

const kicks: Kicks = { row: Array.from({ length: 16 }, (_, i) => i % 4 === 0), bars: 1 };
const input: WriteInput = { kicks, changeEvery: 16, rng: () => 0.1 };
const s = useBass.getState;
const starts = () => s().line.flatMap((n, i) => (n ? [i] : []));

beforeEach(() => {
  useBass.setState({ bars: 1, grid: 16 });
  s().loadPattern(1);
});

describe('bass store', () => {
  it('starts on off-beat house, one bar, not edited', () => {
    expect(s().patternIndex).toBe(1);
    expect(s().edited).toBe(false);
    expect(s().line).toEqual(patternLine(BASS_PATTERNS[1]!));
  });

  it('loads a preset across the current length', () => {
    s().setBars(3);
    s().loadPattern(0);
    expect(s().line).toHaveLength(48);
    expect(starts()).toEqual([0, 8, 16, 24, 32, 40]);
    expect(s().edited).toBe(false);
  });

  it('marks the line edited after a click, and remembers the preset', () => {
    s().cycle(0);
    expect(s().line[0]).toMatchObject({ role: 'R', length: 1 });
    expect(s().edited).toBe(true);
    expect(s().patternIndex).toBe(1);
    s().resetToPreset();
    expect(s().edited).toBe(false);
    expect(s().line).toEqual(patternLine(BASS_PATTERNS[1]!));
  });

  it('cycles a note through the roles and clears it', () => {
    const roles = [];
    for (let k = 0; k < 4; k++) {
      s().cycle(2);
      roles.push(s().line[2]?.role ?? null);
    }
    expect(roles).toEqual(['5', '8', 'A', null]);
  });

  it('adds one-cell notes on the 1/8 grid', () => {
    s().setGrid(8);
    s().cycle(0);
    expect(s().line[0]!.length).toBe(2);
  });

  it('caps a longer note at the next note and frees cells when shorter', () => {
    s().nudgeLength(2, 1);
    s().nudgeLength(2, 1);
    s().nudgeLength(2, 1);
    expect(s().line[2]!.length).toBe(4); // the next note is on 6
    s().nudgeLength(2, -1);
    s().nudgeLength(2, -1);
    s().nudgeLength(2, -1);
    s().nudgeLength(2, -1);
    expect(s().line[2]!.length).toBe(1);
  });

  it('stretches the note before a shift-clicked cell', () => {
    s().stretch(4);
    expect(s().line[2]!.length).toBe(3);
  });

  it('changes octave and accent, and deletes', () => {
    s().updateNote(2, { octave: -1 });
    s().updateNote(2, { accent: false });
    expect(s().line[2]).toMatchObject({ octave: -1, accent: false });
    s().remove(2);
    expect(s().line[2]).toBeNull();
    // Out of range and empty steps are ignored.
    s().updateNote(3, { octave: 1 });
    s().remove(99);
    expect(s().line[3]).toBeNull();
  });

  it('repeats bars when it gets longer and drops them when shorter', () => {
    s().cycle(0);
    s().setBars(2);
    expect(s().line).toHaveLength(32);
    expect(s().line[16]).toEqual(s().line[0]);
    s().setBars(1);
    expect(s().line).toHaveLength(16);
  });

  it('caps notes at the new end when the loop gets shorter', () => {
    s().setBars(2);
    s().loadPattern(7); // Long sub
    s().remove(16);
    s().stretch(31);
    expect(s().line[0]!.length).toBe(32);
    s().setBars(1);
    expect(s().line[0]!.length).toBe(16);
  });

  it('writes ideas from the kick and says how', () => {
    s().generate('avoid', input);
    expect(starts()).toEqual([1, 2, 3, 5, 6, 7, 9, 10, 11, 13, 14, 15]);
    expect(s().how).toBe('avoid');
    expect(s().edited).toBe(true);
    s().cycle(0);
    expect(s().how).toBeNull();
  });

  it('varies the last bar, making a one-bar loop two bars first', () => {
    s().modify('vary', input);
    expect(s().bars).toBe(2);
    expect(s().line.slice(0, 16)).toEqual(patternLine(BASS_PATTERNS[1]!));
    expect(s().line[31]).toMatchObject({ role: 'A' });
  });

  it('walks into each change and clears', () => {
    s().modify('walk', input);
    expect(s().line[15]).toMatchObject({ role: 'A' });
    s().modify('clear', input);
    expect(starts()).toEqual([]);
  });
});
