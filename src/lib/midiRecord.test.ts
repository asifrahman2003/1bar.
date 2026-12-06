/**
 * @file src/lib/midiRecord.test.ts
 * @author Asifur Rahman
 * @description Unit tests for `src/lib/midiRecord.ts`: collecting a take with the sustain pedal,
 * closing it to its length (early, late and held notes), quantizing starts, and the file name.
 */

import { describe, expect, it } from 'vitest';
import type { MidiEvent } from './midiInput';
import {
  EMPTY_TAKE,
  addToTake,
  finishTake,
  previewTake,
  quantizeTake,
  stepAt,
  takeFileName,
  type TakeState,
} from './midiRecord';
import { encodeMidi } from './midi';

const on = (note: number, velocity = 100): MidiEvent => ({
  type: 'noteon',
  channel: 0,
  note,
  velocity,
});
const off = (note: number): MidiEvent => ({ type: 'noteoff', channel: 0, note });
const pedal = (down: boolean): MidiEvent => ({ type: 'sustain', channel: 0, down });

/** Play [event, step] pairs into an empty take. */
const record = (events: [MidiEvent, number][]): TakeState =>
  events.reduce((s, [e, step]) => addToTake(s, e, step), EMPTY_TAKE);

describe('recording a take', () => {
  it('writes each note with its start, length and velocity', () => {
    const take = record([
      [on(60, 90), 0],
      [off(60), 3.5],
      [on(64), 4],
      [off(64), 8],
    ]);
    expect(finishTake(take, 16)).toEqual([
      { pitch: 60, start: 0, length: 3.5, velocity: 90 },
      { pitch: 64, start: 4, length: 4, velocity: 100 },
    ]);
  });

  it('holds notes through the sustain pedal and ends them when it lifts', () => {
    const take = record([
      [pedal(true), 0],
      [on(60), 0],
      [off(60), 1],
      [pedal(false), 6],
    ]);
    expect(finishTake(take, 16)).toEqual([{ pitch: 60, start: 0, length: 6, velocity: 100 }]);
  });

  it('ends a sounding note when its key is struck again', () => {
    const take = record([
      [pedal(true), 0],
      [on(60), 0],
      [off(60), 1],
      [on(60), 4],
      [off(60), 5],
      [pedal(false), 8],
    ]);
    expect(finishTake(take, 16).map((n) => [n.start, n.length])).toEqual([
      [0, 4],
      [4, 4],
    ]);
  });

  it('ends notes still held at the end of the take', () => {
    const take = record([[on(60), 12]]);
    expect(finishTake(take, 16)).toEqual([{ pitch: 60, start: 12, length: 4, velocity: 100 }]);
  });

  it('moves a slightly early first note onto the downbeat and drops count-in notes', () => {
    const take = record([
      [on(48), -4],
      [off(48), -3],
      [on(60), -0.3],
      [off(60), 2],
    ]);
    expect(finishTake(take, 16)).toEqual([{ pitch: 60, start: 0, length: 2, velocity: 100 }]);
  });

  it('without a count-in, keeps a note played just after Record, before the first downbeat', () => {
    const take = record([
      [on(60), -1.5],
      [off(60), 2],
    ]);
    expect(finishTake(take, 16)).toEqual([]);
    expect(finishTake(take, 16, Infinity)).toEqual([
      { pitch: 60, start: 0, length: 2, velocity: 100 },
    ]);
  });

  it('leaves out notes after the end and cuts notes that run past it', () => {
    const take = record([
      [on(60), 14],
      [off(60), 20],
      [on(62), 16],
    ]);
    expect(finishTake(take, 16)).toEqual([{ pitch: 60, start: 14, length: 2, velocity: 100 }]);
  });

  it('keeps a very short tap', () => {
    const take = record([
      [on(60), 2],
      [off(60), 2.01],
    ]);
    expect(finishTake(take, 16)[0]?.length).toBe(0.25);
  });

  it('all notes off ends everything', () => {
    const take = record([
      [on(60), 0],
      [on(64), 1],
      [{ type: 'allnotesoff', channel: 0 }, 3],
    ]);
    expect(finishTake(take, 16).map((n) => n.start + n.length)).toEqual([3, 3]);
  });
});

describe('previewTake', () => {
  it('draws held notes up to now, so the roll grows while you record', () => {
    const take = record([
      [on(60), 0],
      [off(60), 2],
      [on(64), 4],
    ]);
    expect(previewTake(take, 6, 16).map((n) => [n.pitch, n.start, n.length])).toEqual([
      [60, 0, 2],
      [64, 4, 2],
    ]);
    // A note pressed this moment still shows, at the shortest length.
    expect(previewTake(take, 4, 16)[1]?.length).toBe(0.25);
  });
});

describe('quantizeTake', () => {
  const notes = [
    { pitch: 60, start: 0.3, length: 1.8, velocity: 100 },
    { pitch: 64, start: 3.6, length: 1, velocity: 100 },
    { pitch: 67, start: 15.7, length: 0.5, velocity: 100 },
  ];

  it('snaps starts to 16ths and keeps lengths', () => {
    expect(quantizeTake(notes, 1, 16).map((n) => [n.start, n.length])).toEqual([
      [0, 1.8],
      [4, 1],
      // Rounds to 16, the end of the take, so it stays on the last 16th.
      [15, 0.5],
    ]);
  });

  it('snaps to 8ths', () => {
    expect(quantizeTake(notes, 2, 16).map((n) => n.start)).toEqual([0, 4, 14]);
  });

  it('leaves the take as played with no grid', () => {
    expect(quantizeTake(notes, 0, 16)).toEqual(notes);
  });

  it('merges two notes of the same pitch that land on the same step', () => {
    const doubled = [
      { pitch: 60, start: 3.8, length: 1, velocity: 100 },
      { pitch: 60, start: 4.2, length: 2, velocity: 80 },
    ];
    expect(quantizeTake(doubled, 1, 16)).toEqual([
      { pitch: 60, start: 4, length: 2, velocity: 80 },
    ]);
  });
});

describe('timing and files', () => {
  it('measures positions in 16ths from the downbeat', () => {
    // 120 BPM: a 16th is 0.125 s.
    expect(stepAt(10.5, 10, 0.125)).toBe(4);
    expect(stepAt(9.9, 10, 0.125)).toBeCloseTo(-0.8);
  });

  it('names the file by tempo and length', () => {
    expect(takeFileName(124, 2)).toBe('onebar-take-124bpm-2bars.mid');
    expect(takeFileName(97.6, 1)).toBe('onebar-take-98bpm-1bar.mid');
  });

  it('makes a valid MIDI file from a take', () => {
    const notes = quantizeTake(
      finishTake(
        record([
          [on(60), 0.2],
          [off(60), 2],
        ]),
        16,
      ),
      1,
      16,
    );
    const bytes = encodeMidi(notes, { bpm: 120, lengthSteps: 16 });
    // "MThd" header.
    expect([...bytes.slice(0, 4)]).toEqual([0x4d, 0x54, 0x68, 0x64]);
  });
});
