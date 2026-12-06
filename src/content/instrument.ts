/**
 * @file src/content/instrument.ts
 * @author Asifur Rahman
 * @description Copy for the header's Instrument menu, where you connect a MIDI keyboard, pad
 * controller or HiChord and play the site's sounds from it.
 */

import type { MidiStatus } from '@/store/midiInput';

export const INSTRUMENT_COPY = {
  button: 'MIDI',
  title: 'Play from your instrument',
  intro:
    'Plug a MIDI keyboard, pad controller or HiChord into this computer over USB, then connect. Play it on any page, and see the chord you hold on the Play page.',
  connect: 'Connect',
  retry: 'Try again',
  disconnect: 'Disconnect',
  listenTo: 'Listen to',
  allDevices: 'All instruments',
  sound: "Play through the site's synth",
  /** Under the sound button when one instrument is in use. */
  soundRemembered: (name: string) =>
    `Remembered for ${name}. Turn it off if the instrument has its own sound, so you do not hear every note twice.`,
  soundHint: 'Use the Synths page sound, or turn it off to hear only your instrument.',
  playPage: 'Open the Play page',
  held: 'Playing',
  nothingHeld: 'Play something…',
  noDevices: 'No instrument found yet. Plug one in over USB and it shows up here.',
} as const;

/** One line on where the connection is, read out when it changes. */
export const INSTRUMENT_STATUS: Record<MidiStatus, string> = {
  idle: 'Not connected.',
  asking: 'Allow MIDI in the prompt your browser shows.',
  denied:
    "Your browser blocked MIDI. Allow it in this site's settings (the icon left of the address), then try again.",
  ready: 'Connected.',
};
