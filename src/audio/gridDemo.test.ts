/**
 * @file src/audio/gridDemo.test.ts
 * @author Asifur Rahman
 * @description Unit tests for `gridDemo`: grid timing (bar and step lengths, triplets,
 * beat positions), the events on each step for grid, chord-rhythm and percussion demos, and the
 * playhead.
 */
import { describe, expect, it } from 'vitest';
import {
  barSeconds,
  beatPosition,
  demoSteps,
  gridStepDuration,
  gridStepEvents,
  isBeatStep,
  playheadFraction,
  stepOffset,
  stepsPerBeat,
  type StepMark,
} from './gridDemo';

describe('grid timing', () => {
  it('a bar of 4/4 at 120 BPM lasts two seconds', () => {
    expect(barSeconds(120)).toBe(2);
    expect(barSeconds(60)).toBe(4);
  });

  it('divides the bar evenly for each grid', () => {
    expect(gridStepDuration(120, 4)).toBe(0.5); // 1/4: one step per beat
    expect(gridStepDuration(120, 8)).toBe(0.25); // 1/8
    expect(gridStepDuration(120, 16)).toBe(0.125); // 1/16
    expect(gridStepDuration(120, 32)).toBe(0.0625); // 1/32
  });

  it('puts three triplet steps in every beat', () => {
    expect(stepsPerBeat(12)).toBe(3);
    expect(gridStepDuration(120, 12) * 3).toBeCloseTo(60 / 120);
    // 1/16 triplets: six per beat.
    expect(stepsPerBeat(24)).toBe(6);
  });

  it('places steps from the start of the bar', () => {
    expect(stepOffset(0, 120, 16)).toBe(0);
    expect(stepOffset(4, 120, 16)).toBe(0.5); // beat 2
    expect(stepOffset(3, 120, 12)).toBeCloseTo(0.5); // beat 2 on the triplet grid
    expect(stepOffset(2, 120, 12)).toBeCloseTo(1 / 3); // the "let" of beat 1
  });

  it('knows which steps are beats', () => {
    const beats16 = Array.from({ length: 16 }, (_, i) => i).filter((i) => isBeatStep(i, 16));
    expect(beats16).toEqual([0, 4, 8, 12]);
    const beats12 = Array.from({ length: 12 }, (_, i) => i).filter((i) => isBeatStep(i, 12));
    expect(beats12).toEqual([0, 3, 6, 9]);
    expect(Array.from({ length: 4 }, (_, i) => isBeatStep(i, 4))).toEqual([true, true, true, true]);
  });

  it('labels steps in beats and subdivisions', () => {
    expect(beatPosition(0, 16)).toEqual({ beat: 1, sub: 1 });
    expect(beatPosition(6, 16)).toEqual({ beat: 2, sub: 3 });
    expect(beatPosition(11, 12)).toEqual({ beat: 4, sub: 3 });
  });
});

describe('grid demo events', () => {
  it('ticks every grid step, louder on the beat, with a kick on each beat', () => {
    const demo = { kind: 'grid', steps: 12 } as const;
    expect(demoSteps(demo)).toBe(12);
    expect(gridStepEvents(demo, 0, 124)).toEqual({
      kick: true,
      hat: 0.45,
      chord: null,
      clap: null,
    });
    expect(gridStepEvents(demo, 1, 124)).toEqual({
      kick: false,
      hat: 0.22,
      chord: null,
      clap: null,
    });
    expect(gridStepEvents(demo, 3, 124).kick).toBe(true);
  });

  it('plays chord rhythms on the 1/16 grid', () => {
    const demo = { kind: 'rhythm', hits: [0, 3, 6, 8, 11, 14], len: 2 } as const;
    expect(demoSteps(demo)).toBe(16);
    const at120 = gridStepDuration(120, 16);
    expect(gridStepEvents(demo, 3, 120).chord).toBeCloseTo(2 * at120 * 0.92);
    expect(gridStepEvents(demo, 4, 120)).toEqual({
      kick: true,
      hat: null,
      chord: null,
      clap: null,
    });
  });

  it('keeps very short chords audible', () => {
    const demo = { kind: 'rhythm', hits: [2] } as const;
    expect(gridStepEvents(demo, 2, 200).chord).toBe(0.14);
  });

  it('holds a whole-bar chord for 15 steps', () => {
    const demo = { kind: 'rhythm', hits: [0], len: 15 } as const;
    expect(gridStepEvents(demo, 0, 120).chord).toBeCloseTo(15 * 0.125 * 0.92);
  });
});

describe('playhead', () => {
  const marks: StepMark[] = [0, 1, 2, 3].map((step) => ({ step, time: 1 + step * 0.5, dur: 0.5 }));

  it('is hidden before the first step', () => {
    expect(playheadFraction(0.9, marks, 4)).toBeNull();
    expect(playheadFraction(0.9, [], 4)).toBeNull();
  });

  it('moves smoothly through the bar', () => {
    expect(playheadFraction(1, marks, 4)).toBe(0);
    expect(playheadFraction(1.25, marks, 4)).toBeCloseTo(0.125);
    expect(playheadFraction(2.5, marks, 4)).toBeCloseTo(0.75);
  });

  it('is hidden after the last step ends', () => {
    expect(playheadFraction(2.75, marks, 4)).toBeCloseTo(0.875);
    expect(playheadFraction(3.01, marks, 4)).toBeNull();
  });
});

describe('percussion demo', () => {
  const demo = { kind: 'perc', hits: [0, 3, 6, 8, 11, 14] } as const;

  it('claps on the syncopated steps over a kick on every beat and quiet 8th hats', () => {
    expect(gridStepEvents(demo, 0, 124)).toEqual({
      kick: true,
      hat: 0.16,
      chord: null,
      clap: 0.75,
    });
    expect(gridStepEvents(demo, 3, 124)).toEqual({
      kick: false,
      hat: null,
      chord: null,
      clap: 0.75,
    });
    expect(gridStepEvents(demo, 4, 124)).toEqual({
      kick: true,
      hat: 0.16,
      chord: null,
      clap: null,
    });
    expect(gridStepEvents(demo, 5, 124)).toEqual({
      kick: false,
      hat: null,
      chord: null,
      clap: null,
    });
  });
});
