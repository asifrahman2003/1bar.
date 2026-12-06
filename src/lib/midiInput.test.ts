/**
 * @file src/lib/midiInput.test.ts
 * @author Asifur Rahman
 * @description Unit tests for `src/lib/midiInput.ts`: parsing raw MIDI bytes, and the key state
 * with the sustain pedal (which notes start, which release, and when).
 */

import { describe, expect, it } from 'vitest';
import {
  NO_KEYS,
  applyMidiEvent,
  defaultSiteSound,
  isDrumEvent,
  heldNotes,
  parseMidiMessage,
  type KeyState,
  type MidiEvent,
} from './midiInput';

describe('parseMidiMessage', () => {
  it('reads note-on and note-off with their channel', () => {
    expect(parseMidiMessage([0x90, 60, 100])).toEqual({
      type: 'noteon',
      channel: 0,
      note: 60,
      velocity: 100,
    });
    expect(parseMidiMessage([0x83, 64, 0])).toEqual({ type: 'noteoff', channel: 3, note: 64 });
  });

  it('treats a note-on with velocity 0 as a note-off', () => {
    expect(parseMidiMessage([0x90, 60, 0])).toEqual({ type: 'noteoff', channel: 0, note: 60 });
  });

  it('reads the sustain pedal and the all-notes-off controllers', () => {
    expect(parseMidiMessage([0xb0, 64, 127])).toEqual({ type: 'sustain', channel: 0, down: true });
    expect(parseMidiMessage([0xb0, 64, 0])).toEqual({ type: 'sustain', channel: 0, down: false });
    expect(parseMidiMessage([0xb1, 123, 0])).toEqual({ type: 'allnotesoff', channel: 1 });
    expect(parseMidiMessage([0xb0, 120, 0])).toEqual({ type: 'allnotesoff', channel: 0 });
  });

  it('ignores clock, active sensing, pitch bend, other controllers and short messages', () => {
    expect(parseMidiMessage([0xf8])).toBeNull();
    expect(parseMidiMessage([0xfe])).toBeNull();
    expect(parseMidiMessage([0xe0, 0, 64])).toBeNull();
    expect(parseMidiMessage([0xb0, 1, 64])).toBeNull();
    expect(parseMidiMessage([0x90, 60])).toBeNull();
    expect(parseMidiMessage([])).toBeNull();
  });
});

/** Play a list of events from no keys, returning the last change and every note started/stopped. */
function play(events: MidiEvent[], from: KeyState = NO_KEYS) {
  let state = from;
  const started: number[] = [];
  const stopped: number[] = [];
  for (const e of events) {
    const c = applyMidiEvent(state, e);
    state = c.state;
    started.push(...c.start);
    stopped.push(...c.stop);
  }
  return { state, started, stopped };
}

const on = (note: number): MidiEvent => ({ type: 'noteon', channel: 0, note, velocity: 100 });
const off = (note: number): MidiEvent => ({ type: 'noteoff', channel: 0, note });
const pedal = (down: boolean): MidiEvent => ({ type: 'sustain', channel: 0, down });

describe('applyMidiEvent', () => {
  it('starts a note on key down and releases it on key up', () => {
    const r = play([on(60), on(64), on(67), off(64)]);
    expect(r.started).toEqual([60, 64, 67]);
    expect(r.stopped).toEqual([64]);
    expect(heldNotes(r.state)).toEqual([60, 67]);
  });

  it('ignores a note-off for a key that is not down', () => {
    const r = play([off(60)]);
    expect(r.stopped).toEqual([]);
    expect(r.state).toEqual(NO_KEYS);
  });

  it('holds notes while the pedal is down and releases them when it comes up', () => {
    const r = play([pedal(true), on(60), on(64), off(60), off(64)]);
    expect(r.stopped).toEqual([]);
    expect(heldNotes(r.state)).toEqual([60, 64]);
    const up = play([pedal(false)], r.state);
    expect(up.stopped).toEqual([60, 64]);
    expect(heldNotes(up.state)).toEqual([]);
  });

  it('keeps a key that is still down when the pedal comes up', () => {
    const r = play([pedal(true), on(60), on(67), off(60), pedal(false)]);
    expect(r.stopped).toEqual([60]);
    expect(heldNotes(r.state)).toEqual([67]);
  });

  it('plays a held note again when its key is struck under the pedal', () => {
    const r = play([pedal(true), on(60), off(60), on(60)]);
    expect(r.started).toEqual([60, 60]);
    expect(r.state.sustained).toEqual([]);
    expect(r.state.down).toEqual([60]);
  });

  it('all notes off releases everything and lifts the pedal', () => {
    const r = play([pedal(true), on(60), off(60), on(64), { type: 'allnotesoff', channel: 0 }]);
    expect(r.stopped).toEqual([60, 64]);
    expect(r.state).toEqual(NO_KEYS);
  });
});

describe('defaultSiteSound', () => {
  it('starts with the site sound off for instruments with their own speaker', () => {
    expect(defaultSiteSound('HiChord')).toBe(false);
    expect(defaultSiteSound('HICHORD MIDI 1')).toBe(false);
    expect(defaultSiteSound('Keystation 49 MK3')).toBe(true);
  });
});

describe('isDrumEvent', () => {
  it('picks out channel 10, where a HiChord sends its beats', () => {
    expect(isDrumEvent(parseMidiMessage([0x99, 36, 100])!)).toBe(true);
    expect(isDrumEvent(parseMidiMessage([0x90, 60, 100])!)).toBe(false);
    expect(isDrumEvent(parseMidiMessage([0x96, 60, 100])!)).toBe(false);
  });
});
