/**
 * @file src/store/midiInput.ts
 * @author Asifur Rahman
 * @description Zustand store for a connected MIDI instrument: whether the browser allowed MIDI,
 * the instruments plugged in, which one the site listens to, whether it plays through the site's
 * synth, and the notes held right now. `src/lib/midiConnection.ts` writes to it; the header's
 * Instrument menu reads it.
 */

import { create } from 'zustand';
import { NO_KEYS, heldNotes, type KeyState } from '@/lib/midiInput';

/**
 * 'idle': not asked yet. 'asking': waiting for the browser's permission prompt. 'denied': the
 * browser or the person said no. 'ready': listening.
 */
export type MidiStatus = 'idle' | 'asking' | 'denied' | 'ready';

export interface MidiDevice {
  id: string;
  name: string;
}

export interface MidiInputState {
  status: MidiStatus;
  devices: readonly MidiDevice[];
  /** The instrument to listen to, or null for all of them. */
  deviceId: string | null;
  /** Play notes through the site's synth. Off, the notes still show (for later phases). */
  sound: boolean;
  keys: KeyState;
  /** Every note sounding, low to high. Kept with `keys` so components can select one array. */
  held: readonly number[];

  setStatus: (status: MidiStatus) => void;
  setDevices: (devices: readonly MidiDevice[]) => void;
  setDeviceId: (id: string | null) => void;
  setSound: (on: boolean) => void;
  setKeys: (keys: KeyState) => void;
}

export const useMidiInput = create<MidiInputState>()((set) => ({
  status: 'idle',
  devices: [],
  deviceId: null,
  sound: true,
  keys: NO_KEYS,
  held: [],

  setStatus: (status) => set({ status }),
  setDevices: (devices) => set({ devices }),
  setDeviceId: (deviceId) => set({ deviceId }),
  setSound: (sound) => set({ sound }),
  setKeys: (keys) => set({ keys, held: heldNotes(keys) }),
}));

/** The instrument being listened to: the chosen one, or the only one plugged in. */
export function activeMidiDevice(
  s: Pick<MidiInputState, 'devices' | 'deviceId'>,
): MidiDevice | null {
  if (s.deviceId !== null) return s.devices.find((d) => d.id === s.deviceId) ?? null;
  return s.devices.length === 1 ? s.devices[0]! : null;
}
