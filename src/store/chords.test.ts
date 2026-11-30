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
    useChords.setState({ seventh: false, doubleRoot: true, smoothVoicing: true });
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
