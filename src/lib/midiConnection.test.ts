/**
 * @file src/lib/midiConnection.test.ts
 * @author Asifur Rahman
 * @description Unit tests for `src/lib/midiConnection.ts` with a fake Web MIDI: connecting,
 * permission refused, notes reaching the store and the synth, choosing one instrument, turning
 * the sound off, and unplugging mid-note.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/audio/context', () => ({ getAudioContext: vi.fn(() => null) }));
vi.mock('@/audio/synth', () => ({ synthNoteOn: vi.fn(), synthNoteOff: vi.fn() }));

import { synthNoteOff, synthNoteOn } from '@/audio/synth';
import { useMidiInput } from '@/store/midiInput';
import {
  chooseMidiDevice,
  connectMidi,
  disconnectMidi,
  midiSupported,
  setMidiSound,
} from './midiConnection';
import { NO_KEYS } from './midiInput';

interface FakeInput {
  id: string;
  name: string;
  state: 'connected' | 'disconnected';
  onmidimessage: ((e: { data: Uint8Array }) => void) | null;
}

/** A stand-in for MIDIAccess: a map of inputs and the plug/unplug callback. */
function fakeAccess(inputs: FakeInput[]) {
  const map = new Map(inputs.map((i) => [i.id, i]));
  return {
    inputs: map,
    onstatechange: null as (() => void) | null,
    plug(input: FakeInput) {
      map.set(input.id, input);
      this.onstatechange?.();
    },
    unplug(id: string) {
      map.delete(id);
      this.onstatechange?.();
    },
  };
}

const input = (id: string, name: string): FakeInput => ({
  id,
  name,
  state: 'connected',
  onmidimessage: null,
});
const send = (i: FakeInput, ...bytes: number[]) =>
  i.onmidimessage?.({ data: new Uint8Array(bytes) });

let access: ReturnType<typeof fakeAccess>;
let hichord: FakeInput;
let keyboard: FakeInput;

beforeEach(() => {
  hichord = input('a', 'HiChord');
  keyboard = input('b', 'Keystation 49');
  access = fakeAccess([hichord, keyboard]);
  vi.stubGlobal('navigator', { requestMIDIAccess: vi.fn(async () => access) });
  useMidiInput.setState({
    status: 'idle',
    devices: [],
    deviceId: null,
    sound: true,
    keys: NO_KEYS,
    held: [],
  });
  vi.mocked(synthNoteOn).mockClear();
  vi.mocked(synthNoteOff).mockClear();
});

afterEach(() => {
  disconnectMidi();
  vi.unstubAllGlobals();
});

describe('connecting', () => {
  it('knows whether the browser has Web MIDI', () => {
    expect(midiSupported()).toBe(true);
    vi.stubGlobal('navigator', {});
    expect(midiSupported()).toBe(false);
  });

  it('lists the instruments once the browser allows it', async () => {
    await connectMidi();
    const s = useMidiInput.getState();
    expect(s.status).toBe('ready');
    expect(s.devices).toEqual([
      { id: 'a', name: 'HiChord' },
      { id: 'b', name: 'Keystation 49' },
    ]);
  });

  it('says so when permission is refused', async () => {
    vi.stubGlobal('navigator', {
      requestMIDIAccess: vi.fn(async () => {
        throw new DOMException('no', 'NotAllowedError');
      }),
    });
    await connectMidi();
    expect(useMidiInput.getState().status).toBe('denied');
  });

  it('picks up an instrument plugged in later', async () => {
    await connectMidi();
    access.plug(input('c', 'Launchkey'));
    expect(useMidiInput.getState().devices.map((d) => d.name)).toContain('Launchkey');
  });
});

describe('playing', () => {
  it('sends notes to the store and the synth', async () => {
    await connectMidi();
    send(hichord, 0x90, 60, 100);
    send(hichord, 0x90, 64, 100);
    expect(useMidiInput.getState().held).toEqual([60, 64]);
    expect(synthNoteOn).toHaveBeenCalledWith('midi-60', 60);
    send(hichord, 0x80, 60, 0);
    expect(synthNoteOff).toHaveBeenCalledWith('midi-60');
    expect(useMidiInput.getState().held).toEqual([64]);
  });

  it('leaves out drums on channel 10, so beats do not join the chord', async () => {
    await connectMidi();
    send(hichord, 0x90, 60, 100);
    send(hichord, 0x99, 36, 100);
    expect(useMidiInput.getState().held).toEqual([60]);
    expect(synthNoteOn).not.toHaveBeenCalledWith('midi-36', 36);
  });

  it('merges the other channels: a HiChord moves its live playing between channels', async () => {
    await connectMidi();
    send(hichord, 0x90, 60, 100);
    send(hichord, 0x92, 64, 100);
    expect(useMidiInput.getState().held).toEqual([60, 64]);
  });

  it('listens to one instrument when one is chosen', async () => {
    await connectMidi();
    chooseMidiDevice('b');
    send(hichord, 0x90, 60, 100);
    expect(useMidiInput.getState().held).toEqual([]);
    send(keyboard, 0x90, 67, 100);
    expect(useMidiInput.getState().held).toEqual([67]);
  });

  it('shows notes without sound when the sound is off', async () => {
    await connectMidi();
    send(hichord, 0x90, 60, 100);
    setMidiSound(false);
    expect(synthNoteOff).toHaveBeenCalledWith('midi-60');
    vi.mocked(synthNoteOn).mockClear();
    send(hichord, 0x90, 64, 100);
    expect(synthNoteOn).not.toHaveBeenCalled();
    expect(useMidiInput.getState().held).toEqual([60, 64]);
  });

  it('releases ringing notes when the chosen instrument is unplugged', async () => {
    await connectMidi();
    chooseMidiDevice('a');
    send(hichord, 0x90, 60, 100);
    access.unplug('a');
    expect(synthNoteOff).toHaveBeenCalledWith('midi-60');
    const s = useMidiInput.getState();
    expect(s.held).toEqual([]);
    expect(s.deviceId).toBeNull();
  });

  it('disconnecting stops listening and silences everything', async () => {
    await connectMidi();
    send(hichord, 0x90, 60, 100);
    disconnectMidi();
    expect(synthNoteOff).toHaveBeenCalledWith('midi-60');
    expect(hichord.onmidimessage).toBeNull();
    expect(useMidiInput.getState().status).toBe('idle');
  });
});

describe('remembering the sound for each instrument', () => {
  /** An in-memory localStorage. */
  function memoryStorage() {
    const data = new Map<string, string>();
    return {
      getItem: (k: string) => data.get(k) ?? null,
      setItem: (k: string, v: string) => void data.set(k, v),
      removeItem: (k: string) => void data.delete(k),
    };
  }

  beforeEach(() => {
    vi.stubGlobal('localStorage', memoryStorage());
  });

  it('starts a HiChord with the site sound off and a keyboard with it on', async () => {
    access = fakeAccess([hichord]);
    await connectMidi();
    expect(useMidiInput.getState().sound).toBe(false);
    disconnectMidi();

    access = fakeAccess([keyboard]);
    await connectMidi();
    expect(useMidiInput.getState().sound).toBe(true);
  });

  it('remembers a choice for the instrument and uses it next time', async () => {
    access = fakeAccess([hichord]);
    await connectMidi();
    setMidiSound(true);
    disconnectMidi();
    useMidiInput.setState({ sound: false });

    await connectMidi();
    expect(useMidiInput.getState().sound).toBe(true);
  });

  it('switches to the chosen instrument’s setting', async () => {
    await connectMidi();
    chooseMidiDevice('a');
    expect(useMidiInput.getState().sound).toBe(false);
    chooseMidiDevice('b');
    expect(useMidiInput.getState().sound).toBe(true);
  });

  it('still works when storage is blocked', async () => {
    vi.stubGlobal('localStorage', {
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => {
        throw new Error('blocked');
      },
    });
    access = fakeAccess([hichord]);
    await connectMidi();
    expect(useMidiInput.getState().sound).toBe(false);
    expect(() => setMidiSound(true)).not.toThrow();
    expect(useMidiInput.getState().sound).toBe(true);
  });
});
