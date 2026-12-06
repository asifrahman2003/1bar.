/**
 * @file src/store/chords.test.ts
 * @author Asifur Rahman
 * @description Unit tests for `store/chords.ts`: melody length, grid and slots, the editable chord
 * loop and its presets, following the scale, smooth voicing and chord types.
 */

import { beforeEach, describe, expect, it } from 'vitest';
import { useChords } from './chords';
import { useTransport } from './transport';
import { DEFAULT_MELODY, REST } from '@/theory/melody';
import { MAJOR_PROGRESSIONS, MINOR_PROGRESSIONS } from '@/theory/progressions';
import { CHORD_RHYTHMS } from '@/theory/rhythms';
import { SCALES } from '@/theory/scales';
import { activeLoop, loopChordNotes, rhythmSteps, stepHits } from '@/theory/loop';

beforeEach(() =>
  useChords.setState({ melody: [...DEFAULT_MELODY], melodyBars: 1, melodyGrid: 16 }),
);

describe('melody length and grid', () => {
  it('starts as one bar of 16ths', () => {
    const c = useChords.getState();
    expect(c.melodyBars).toBe(1);
    expect(c.melodyGrid).toBe(16);
    expect(c.melody).toHaveLength(16);
  });

  it('copies the bar when lengthening', () => {
    useChords.getState().setMelodyBars(2);
    const c = useChords.getState();
    expect(c.melodyBars).toBe(2);
    expect(c.melody).toEqual([...DEFAULT_MELODY, ...DEFAULT_MELODY]);
  });

  it('drops the extra bars when shortening', () => {
    const two = [...DEFAULT_MELODY, ...Array<number>(16).fill(5)];
    useChords.setState({ melody: two, melodyBars: 2 });
    useChords.getState().setMelodyBars(1);
    expect(useChords.getState().melody).toEqual(DEFAULT_MELODY);
  });

  it('keeps notes on the off-16ths when switching to the 1/8 grid', () => {
    // DEFAULT_MELODY has notes on steps 3 and 11, between the 1/8 cells.
    useChords.getState().setMelodyGrid(8);
    expect(useChords.getState().melodyGrid).toBe(8);
    expect(useChords.getState().melody).toEqual(DEFAULT_MELODY);
    expect(useChords.getState().melody[3]).not.toBe(REST);
  });
});

describe('melody slots', () => {
  beforeEach(() =>
    useChords.setState({
      melodySlots: [null, null, null],
      melodyHow: -1,
      melodyCall: null,
    }),
  );

  it('start empty, and recalling an empty slot does nothing', () => {
    expect(useChords.getState().melodySlots).toEqual([null, null, null]);
    useChords.getState().loadMelody(1);
    expect(useChords.getState().melody).toEqual(DEFAULT_MELODY);
  });

  it('keep a melody with its length and idea, and bring it back', () => {
    const two = [...DEFAULT_MELODY, ...Array<number>(16).fill(REST)];
    useChords.setState({ melody: two, melodyBars: 2, melodyHow: 3 });
    useChords.getState().keepMelody(0);
    useChords.setState({ melody: [...DEFAULT_MELODY].reverse(), melodyBars: 1, melodyHow: 5 });
    useChords.getState().keepMelody(2);
    expect(useChords.getState().melodySlots[1]).toBeNull();

    useChords.getState().loadMelody(0);
    let c = useChords.getState();
    expect(c.melody).toEqual(two);
    expect(c.melodyBars).toBe(2);
    expect(c.melodyHow).toBe(3);

    useChords.getState().loadMelody(2);
    c = useChords.getState();
    expect(c.melody).toEqual([...DEFAULT_MELODY].reverse());
    expect(c.melodyBars).toBe(1);
  });

  it('keep a copy, so editing the grid leaves the slot alone', () => {
    useChords.getState().keepMelody(0);
    const m = [...useChords.getState().melody];
    m[0] = 5;
    useChords.setState({ melody: m });
    expect(useChords.getState().melodySlots[0]!.melody[0]).toBe(DEFAULT_MELODY[0]);
  });

  it('keep the melody a Counter-melody answers', () => {
    const call = [...DEFAULT_MELODY];
    useChords.setState({ melodyCall: call });
    useChords.getState().keepMelody(1);
    useChords.setState({ melodyCall: null });
    useChords.getState().loadMelody(1);
    expect(useChords.getState().melodyCall).toEqual(call);
  });

  it('ignore slots that do not exist', () => {
    useChords.getState().keepMelody(3);
    useChords.getState().keepMelody(-1);
    expect(useChords.getState().melodySlots).toEqual([null, null, null]);
  });

  it('match the loop by default', () => {
    expect(useChords.getState().melodyMatchLoop).toBe(true);
  });
});

describe('the editable chord loop', () => {
  const MAJOR = SCALES.findIndex((s) => s.name === 'Major');
  const MINOR = SCALES.findIndex((s) => s.name === 'Minor');
  const HIRAJOSHI = SCALES.findIndex((s) => s.name === 'Hirajoshi');
  const c = useChords.getState;

  beforeEach(() => {
    useTransport.setState({ scaleIndex: MINOR, root: 9 });
    c().loadProgression(0);
    c().loadRhythm(2);
    useChords.setState({ rhythmGrid: 16, changeEvery: 16 });
  });

  it('starts on the first starting loop and the off-beat stabs, unedited', () => {
    expect(c().degrees).toEqual(MINOR_PROGRESSIONS[0]!.degrees);
    expect(c().rhythm).toEqual(rhythmSteps(CHORD_RHYTHMS[2]!));
    expect(c().progEdited).toBe(false);
    expect(c().rhythmEdited).toBe(false);
  });

  it('loads presets into the editor', () => {
    c().loadProgression(3);
    expect(c().progIndex).toBe(3);
    expect(c().degrees).toEqual(MINOR_PROGRESSIONS[3]!.degrees);
    c().loadRhythm(0);
    expect(c().rhythmIndex).toBe(0);
    expect(stepHits(c().rhythm)).toEqual([0]);
  });

  it('edits a slot, and counts a match with a preset as that preset', () => {
    c().setChord(1, 3);
    expect(c().degrees).toEqual([0, 3, 2, 6]);
    expect(c().progEdited).toBe(true);
    c().setChord(1, 5);
    expect(c().progEdited).toBe(false);
    c().removeChord(3);
    c().removeChord(2);
    c().setChord(1, 3);
    // [0, 3] is the minor Two-chord vamp.
    expect(c().progEdited).toBe(false);
    expect(c().progIndex).toBe(1);
  });

  it('keeps between two and eight chords', () => {
    c().loadProgression(1);
    c().removeChord(0);
    expect(c().degrees).toHaveLength(2);
    for (let i = 0; i < 10; i++) c().addChord(4);
    expect(c().degrees).toHaveLength(8);
    expect(c().degrees.slice(2)).toEqual([4, 4, 4, 4, 4, 4]);
    expect(c().progEdited).toBe(true);
  });

  it('draws a rhythm: a click strikes one cell, shift-click and Longer stop at the next hit', () => {
    c().strike(0);
    expect(c().rhythm[0]).toBe(1);
    expect(c().rhythmEdited).toBe(true);
    c().stretchHit(1);
    expect(c().rhythm[0]).toBe(2);
    c().nudgeHit(0, 1);
    expect(c().rhythm[0]).toBe(2); // the off-beat stab at 1.1.3 is next
    c().removeHit(0);
    expect(c().rhythm[0]).toBe(0);
    // Back to exactly the off-beat stabs: no longer edited.
    expect(c().rhythmEdited).toBe(false);
  });

  it('edits one 1/8 cell (two 16ths) at a time on the 1/8 grid', () => {
    c().loadRhythm(0);
    c().setRhythmGrid(8);
    c().strike(8);
    expect(c().rhythm[0]).toBe(8);
    expect(c().rhythm[8]).toBe(2);
    c().nudgeHit(8, 1);
    expect(c().rhythm[8]).toBe(4);
  });

  it('goes back to the preset', () => {
    c().loadProgression(2);
    c().loadRhythm(4);
    c().setChord(0, 4);
    c().strike(1);
    c().resetLoopToPreset();
    expect(c().degrees).toEqual(MINOR_PROGRESSIONS[2]!.degrees);
    expect(c().rhythm).toEqual(rhythmSteps(CHORD_RHYTHMS[4]!));
    expect(c().progEdited).toBe(false);
    expect(c().rhythmEdited).toBe(false);
  });

  it('an unedited loop follows the scale to its preset list, through a scale without chords', () => {
    c().loadProgression(1);
    useTransport.getState().setScale(HIRAJOSHI);
    expect(c().degrees).toEqual(MINOR_PROGRESSIONS[1]!.degrees);
    useTransport.getState().setScale(MAJOR);
    expect(c().degrees).toEqual(MAJOR_PROGRESSIONS[1]!.degrees);
    expect(c().progEdited).toBe(false);
  });

  it('your own progression keeps its degrees when the key or scale changes', () => {
    c().setChord(0, 1);
    const own = [...c().degrees];
    useTransport.getState().setRoot(2);
    useTransport.getState().setScale(MAJOR);
    expect(c().degrees).toEqual(own);
    expect(c().progEdited).toBe(true);
  });
});

describe('smooth voicing', () => {
  const MINOR = SCALES.findIndex((s) => s.name === 'Minor');
  const c = useChords.getState;
  /** The loop's chords as the engine and the .mid download read them. */
  const notes = () => {
    const scale = SCALES[MINOR]!;
    return loopChordNotes(activeLoop(c(), scale).degrees, 9, scale, c());
  };

  beforeEach(() => {
    useTransport.setState({ scaleIndex: MINOR, root: 9 });
    c().loadProgression(0);
    useChords.setState({ chordType: 'triad', doubleRoot: true, smoothVoicing: true });
  });

  it('is on by default', () => {
    expect(useChords.getInitialState().smoothVoicing).toBe(true);
  });

  it('voices the loop, and stacks from the roots when switched off', () => {
    // Deep loop in A minor with the House stack: Am F C G.
    expect(notes()).toEqual([
      [57, 60, 64, 69],
      [57, 60, 65, 69],
      [55, 60, 64, 67],
      [55, 59, 62, 67],
    ]);
    c().set({ smoothVoicing: false });
    expect(notes()).toEqual([
      [57, 60, 64, 69],
      [53, 57, 60, 65],
      [48, 52, 55, 60],
      [55, 59, 62, 67],
    ]);
  });
});

describe('chord type', () => {
  const MINOR = SCALES.findIndex((s) => s.name === 'Minor');
  const c = useChords.getState;
  const notes = () => {
    const scale = SCALES[MINOR]!;
    return loopChordNotes(activeLoop(c(), scale).degrees, 9, scale, c());
  };

  beforeEach(() => {
    useTransport.setState({ scaleIndex: MINOR, root: 9 });
    c().loadProgression(0);
    useChords.setState({ chordType: 'triad', doubleRoot: false, smoothVoicing: false });
  });

  it('starts as triads, so the page opens as before', () => {
    expect(useChords.getInitialState().chordType).toBe('triad');
    expect(useChords.getInitialState().doubleRoot).toBe(true);
  });

  it('changes what the loop plays, keeping the progression and the House stack', () => {
    const degrees = [...c().degrees];
    c().set({ chordType: 'add9' });
    // Am(add9) F(add9) C(add9) G(add9) in root position: the 9th on top.
    expect(notes()).toEqual([
      [57, 60, 64, 71],
      [53, 57, 60, 67],
      [48, 52, 55, 62],
      [55, 59, 62, 69],
    ]);
    c().set({ chordType: 'sus4', doubleRoot: true });
    // F has no sus4 in A minor (B is a tritone above F), so it plays F.
    expect(notes()).toEqual([
      [57, 62, 64, 69],
      [53, 57, 60, 65],
      [48, 53, 55, 60],
      [55, 60, 62, 67],
    ]);
    expect(c().degrees).toEqual(degrees);
    expect(c().progEdited).toBe(false);
  });
});
