/**
 * @file src/content/play.ts
 * @author Asifur Rahman
 * @description Copy for the Play page: play a chord on a MIDI instrument and see its name, its
 * number in your key and the chords of that key, plus tips for taking it into Live.
 */

import type { InfoCard } from './bass';

export const PLAY_COPY = {
  title: 'Play a chord, see what it is',
  intro:
    'Connect a MIDI keyboard, pad controller or HiChord and hold a chord. You get its name, its number in your key and where it sits on the keyboard. Change the key in the transport above.',
  unsupported:
    'Your browser cannot read MIDI instruments. Open this page in Chrome, Edge or Firefox on a computer or an Android phone. Safari and iPhone and iPad browsers do not support it.',
  connectIntro:
    'Plug your instrument into this computer over USB, then connect. Your browser asks for permission first.',
  connect: 'Connect instrument',
  noDevices: 'Connected, but no instrument found yet. Plug one in over USB and it shows up here.',
  waiting: 'Hold a chord…',
  oneNote: 'One note',
  twoNotes: 'Interval',
  noName: 'No chord name for these notes. Try fewer, or fewer next to each other.',
  inKey: (key: string) => `From ${key}: every note is in the key.`,
  borrowed: (key: string) => `Borrowed: not every note is in ${key}.`,
  noFifth: 'Played without its 5th.',
  keyChords: (key: string) => `The chords of ${key}`,
  keyChordsNote: 'The chord you play lights up when it belongs to the key. Click one to hear it.',
  notSevenNotes:
    'This scale does not have seven notes, so it has no row of chords. Pick a major or minor key to see them.',
} as const;

export const PLAY_TIPS: readonly InfoCard[] = [
  {
    source: 'added',
    title: 'Find the key of an idea',
    body: 'Play the chords of a loop you like. If each one says "From" your key, you are in it. If one says "Borrowed", try a different key in the transport until they all fit.',
  },
  {
    source: 'added',
    title: 'Record it in Live',
    body: "This page listens; it does not record. In Live, turn on your instrument's Track input in Settings, under Link, Tempo & MIDI, then arm a MIDI track and record. On Windows, some instruments work in only one app at a time, so close this page first if Live does not see it.",
  },
  {
    source: 'added',
    title: 'Build it again on the Chords page',
    body: 'Once you know the name and the number, find the same chord on the Chords page, give the loop a rhythm and export it as MIDI.',
    link: { label: 'Open the Chords page', href: '/chords' },
  },
];
