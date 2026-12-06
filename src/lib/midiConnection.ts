/**
 * @file src/lib/midiConnection.ts
 * @author Asifur Rahman
 * @description The browser side of MIDI input: asks for Web MIDI access, follows instruments as
 * they are plugged in and out, and sends their notes to the `useMidiInput` store and to the
 * Synths page voice. The rules for notes and the pedal live in `midiInput.ts`.
 *
 * Module-level, not in a component: the connection outlives page changes, like the header.
 */

import { getAudioContext } from '@/audio/context';
import { synthNoteOff, synthNoteOn } from '@/audio/synth';
import { NO_KEYS, applyMidiEvent, heldNotes, parseMidiMessage } from './midiInput';
import { useMidiInput, type MidiDevice } from '@/store/midiInput';

/** Whether this browser has Web MIDI (Chrome, Edge, Firefox; not Safari or any iOS browser). */
export function midiSupported(): boolean {
  return typeof navigator !== 'undefined' && typeof navigator.requestMIDIAccess === 'function';
}

let access: MIDIAccess | null = null;

/** Voice ids for the synth, apart from the on-screen keyboard's `key-*` ids. */
const voiceId = (note: number) => `midi-${note}`;

/** Release every note the instrument is sounding and forget the keys. */
function releaseAll(): void {
  const { keys } = useMidiInput.getState();
  for (const n of heldNotes(keys)) synthNoteOff(voiceId(n));
  useMidiInput.getState().setKeys(NO_KEYS);
}

function onMessage(deviceId: string, data: Uint8Array | null): void {
  if (!data) return;
  const s = useMidiInput.getState();
  if (s.deviceId !== null && s.deviceId !== deviceId) return;
  const event = parseMidiMessage(data);
  if (!event) return;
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
    input.onmidimessage = (e) => onMessage(input.id, e.data);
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
}

/** Turn the site's sound for the instrument on or off. */
export function setMidiSound(on: boolean): void {
  if (!on) {
    // Silence what is sounding, but keep the keys: they are still down.
    for (const n of heldNotes(useMidiInput.getState().keys)) synthNoteOff(voiceId(n));
  }
  useMidiInput.getState().setSound(on);
}
