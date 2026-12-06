/**
 * @file src/lib/midiConnection.ts
 * @author Asifur Rahman
 * @description The browser side of MIDI input: asks for Web MIDI access, follows instruments as
 * they are plugged in and out, and sends their notes to the `useMidiInput` store and to the
 * Synths page voice. The rules for notes and the pedal live in `midiInput.ts`.
 *
 * Module-level, not in a component: the connection outlives page changes, like the header.
 *
 * The site-sound choice is remembered per instrument name in localStorage, so a HiChord (with its
 * own speaker) and a plain USB keyboard each start the way you left them.
 */

import { getAudioContext } from '@/audio/context';
import { synthNoteOff, synthNoteOn } from '@/audio/synth';
import {
  NO_KEYS,
  applyMidiEvent,
  defaultSiteSound,
  heldNotes,
  isDrumEvent,
  parseMidiMessage,
  type MidiEvent,
} from './midiInput';
import { activeMidiDevice, useMidiInput, type MidiDevice } from '@/store/midiInput';

/** Whether this browser has Web MIDI (Chrome, Edge, Firefox; not Safari or any iOS browser). */
export function midiSupported(): boolean {
  return typeof navigator !== 'undefined' && typeof navigator.requestMIDIAccess === 'function';
}

let access: MIDIAccess | null = null;

/** Voice ids for the synth, apart from the on-screen keyboard's `key-*` ids. */
const voiceId = (note: number) => `midi-${note}`;

const SOUND_KEY = 'onebar.midi-sound';

/** Saved site-sound choices by instrument name. Empty when storage is blocked or unreadable. */
function savedSounds(): Record<string, boolean> {
  try {
    const raw = typeof localStorage === 'undefined' ? null : localStorage.getItem(SOUND_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, boolean>) : {};
  } catch {
    return {};
  }
}

function saveSound(name: string, on: boolean): void {
  try {
    localStorage.setItem(SOUND_KEY, JSON.stringify({ ...savedSounds(), [name]: on }));
  } catch {
    // Private browsing or storage turned off: the choice just lasts for this visit.
  }
}

/** Release every note the instrument is sounding and forget the keys. */
function releaseAll(): void {
  const { keys } = useMidiInput.getState();
  for (const n of heldNotes(keys)) synthNoteOff(voiceId(n));
  useMidiInput.getState().setKeys(NO_KEYS);
}

/** Called with every event from the instrument being listened to, and when it happened. */
export type MidiListener = (event: MidiEvent, timeMs: number) => void;
const listeners = new Set<MidiListener>();

/**
 * Hear the instrument's events, for the recorder. `timeMs` is on the `performance.now()` clock:
 * the browser's own timestamp for the message, more exact than when the handler ran. Returns a
 * function that stops listening.
 */
export function onMidiEvent(listener: MidiListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function onMessage(deviceId: string, data: Uint8Array | null, timeStamp?: number): void {
  if (!data) return;
  const s = useMidiInput.getState();
  if (s.deviceId !== null && s.deviceId !== deviceId) return;
  const event = parseMidiMessage(data);
  // Drums on channel 10 would be read as chord notes (a kick on C0, a snare on D0).
  if (!event || isDrumEvent(event)) return;
  const at = typeof timeStamp === 'number' && timeStamp > 0 ? timeStamp : performance.now();
  for (const listener of listeners) listener(event, at);
  const change = applyMidiEvent(s.keys, event);
  // Read the setting now, not when the instrument was connected: it can change mid-phrase.
  if (s.sound) {
    for (const n of change.stop) synthNoteOff(voiceId(n));
    for (const n of change.start) synthNoteOn(voiceId(n), n);
  }
  s.setKeys(change.state);
}

/** List the connected inputs and listen to each. Runs on connect and on every plug or unplug. */
function refresh(): void {
  if (!access) return;
  const devices: MidiDevice[] = [];
  access.inputs.forEach((input) => {
    if (input.state !== 'connected') return;
    devices.push({ id: input.id, name: input.name?.trim() || 'MIDI instrument' });
    // Setting the handler also opens the port. Re-setting it on each refresh is harmless.
    input.onmidimessage = (e) => onMessage(input.id, e.data, e.timeStamp);
  });
  const s = useMidiInput.getState();
  // Unplugging an instrument mid-note would leave its notes ringing.
  if (s.deviceId !== null && !devices.some((d) => d.id === s.deviceId)) {
    releaseAll();
    s.setDeviceId(null);
  } else if (devices.length < s.devices.length) {
    releaseAll();
  }
  s.setDevices(devices);
  restoreSound();
}

/** Switch the site's sound without saving, silencing held notes when it goes off. */
function applySound(on: boolean): void {
  if (!on) {
    // Silence what is sounding, but keep the keys: they are still down.
    for (const n of heldNotes(useMidiInput.getState().keys)) synthNoteOff(voiceId(n));
  }
  useMidiInput.getState().setSound(on);
}

/** Use the saved choice, or the default, for the instrument being listened to. */
function restoreSound(): void {
  const device = activeMidiDevice(useMidiInput.getState());
  if (!device) return;
  applySound(savedSounds()[device.name] ?? defaultSiteSound(device.name));
}

/**
 * Ask for MIDI access and start listening. Call from a click: the browser shows its permission
 * prompt then, and the click also lets the audio context start, which the notes need.
 */
export async function connectMidi(): Promise<void> {
  const s = useMidiInput.getState();
  if (!midiSupported() || s.status === 'asking') return;
  getAudioContext();
  s.setStatus('asking');
  try {
    access = await navigator.requestMIDIAccess();
  } catch {
    access = null;
    useMidiInput.getState().setStatus('denied');
    return;
  }
  access.onstatechange = refresh;
  refresh();
  useMidiInput.getState().setStatus('ready');
}

/** Stop listening and silence anything still sounding. */
export function disconnectMidi(): void {
  releaseAll();
  if (access) {
    access.onstatechange = null;
    access.inputs.forEach((input) => {
      input.onmidimessage = null;
    });
  }
  access = null;
  const s = useMidiInput.getState();
  s.setDevices([]);
  s.setDeviceId(null);
  s.setStatus('idle');
}

/** Listen to one instrument, or to all with null. */
export function chooseMidiDevice(id: string | null): void {
  releaseAll();
  useMidiInput.getState().setDeviceId(id);
  restoreSound();
}

/** Turn the site's sound for the instrument on or off, and remember it for that instrument. */
export function setMidiSound(on: boolean): void {
  applySound(on);
  const device = activeMidiDevice(useMidiInput.getState());
  if (device) saveSound(device.name, on);
}
