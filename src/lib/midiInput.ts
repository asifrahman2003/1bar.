/**
 * @file src/lib/midiInput.ts
 * @author Asifur Rahman
 * @description Reading a MIDI instrument, as pure functions: `parseMidiMessage` turns the raw
 * bytes from Web MIDI into note and pedal events, and `applyMidiEvent` keeps track of which
 * keys are down and which the sustain pedal is holding, and says which notes to start and stop.
 *
 * No browser APIs here, so every rule is unit tested. `midiConnection.ts` is the browser glue.
 */

export type MidiEvent =
  | { type: 'noteon'; channel: number; note: number; velocity: number }
  | { type: 'noteoff'; channel: number; note: number }
  | { type: 'sustain'; channel: number; down: boolean }
  | { type: 'allnotesoff'; channel: number };

// Status bytes: the high nibble is the message type, the low nibble the channel.
const NOTE_OFF = 0x80;
const NOTE_ON = 0x90;
const CONTROL_CHANGE = 0xb0;
// Controller numbers.
const CC_SUSTAIN = 64;
const CC_ALL_SOUND_OFF = 120;
const CC_ALL_NOTES_OFF = 123;

/**
 * One Web MIDI message to an event, or null for anything this site does not use (clock,
 * active sensing, pitch bend, other controllers, system exclusive).
 */
export function parseMidiMessage(data: ArrayLike<number>): MidiEvent | null {
  const status = data[0];
  // System messages (0xF0 and up) carry no channel, and real-time bytes like the clock can
  // arrive between any two others; none of them are notes.
  if (status === undefined || status >= 0xf0 || data.length < 3) return null;
  const kind = status & 0xf0;
  const channel = status & 0x0f;
  const a = data[1]! & 0x7f;
  const b = data[2]! & 0x7f;
  // A note-on with velocity 0 is a note-off: many instruments send it that way.
  if (kind === NOTE_ON && b > 0) return { type: 'noteon', channel, note: a, velocity: b };
  if (kind === NOTE_ON || kind === NOTE_OFF) return { type: 'noteoff', channel, note: a };
  if (kind === CONTROL_CHANGE) {
    // Half pedal and up counts as down, the usual reading for an on/off pedal.
    if (a === CC_SUSTAIN) return { type: 'sustain', channel, down: b >= 64 };
    if (a === CC_ALL_SOUND_OFF || a === CC_ALL_NOTES_OFF) return { type: 'allnotesoff', channel };
  }
  return null;
}

/** Keys held down, notes the pedal is holding after their key came up, and the pedal. */
export interface KeyState {
  down: readonly number[];
  sustained: readonly number[];
  pedal: boolean;
}

export const NO_KEYS: KeyState = { down: [], sustained: [], pedal: false };

/** What an event changes: the new state, and the notes to start and to release. */
export interface KeyChange {
  state: KeyState;
  start: number[];
  stop: number[];
}

/** Every note sounding, low to high: keys down plus notes the pedal holds. */
export function heldNotes(s: KeyState): number[] {
  return [...new Set([...s.down, ...s.sustained])].sort((x, y) => x - y);
}

const without = (list: readonly number[], n: number) => list.filter((x) => x !== n);

/**
 * Apply one event. Channels are merged: the site plays every channel through one sound, which
 * is what a single keyboard or a HiChord sends anyway.
 */
export function applyMidiEvent(s: KeyState, e: MidiEvent): KeyChange {
  switch (e.type) {
    case 'noteon':
      // Striking a key the pedal is holding plays it again, like a piano.
      return {
        state: {
          ...s,
          down: [...without(s.down, e.note), e.note],
          sustained: without(s.sustained, e.note),
        },
        start: [e.note],
        stop: [],
      };
    case 'noteoff': {
      if (!s.down.includes(e.note)) return { state: s, start: [], stop: [] };
      const down = without(s.down, e.note);
      if (s.pedal) {
        return {
          state: { ...s, down, sustained: [...without(s.sustained, e.note), e.note] },
          start: [],
          stop: [],
        };
      }
      return { state: { ...s, down }, start: [], stop: [e.note] };
    }
    case 'sustain':
      if (e.down) return { state: { ...s, pedal: true }, start: [], stop: [] };
      // Pedal up: release what it was holding, except keys still down.
      return {
        state: { ...s, pedal: false, sustained: [] },
        start: [],
        stop: s.sustained.filter((n) => !s.down.includes(n)),
      };
    case 'allnotesoff':
      return { state: NO_KEYS, start: [], stop: heldNotes(s) };
  }
}

/**
 * Whether the site's synth should play an instrument's notes before anyone chooses: off for
 * instruments with their own speaker (the HiChord), so you do not hear every note twice.
 */
export function defaultSiteSound(deviceName: string): boolean {
  return !/hichord/i.test(deviceName);
}

/** MIDI channel 10 (9 counted from 0), where drum machines, a HiChord's beats included, send drums. */
export const DRUM_CHANNEL = 9;

/** Whether an event belongs to the drums, which must not count as notes of a chord. */
export const isDrumEvent = (e: MidiEvent): boolean => e.channel === DRUM_CHANNEL;
