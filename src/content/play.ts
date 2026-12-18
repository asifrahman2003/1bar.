/**
 * @file src/content/play.ts
 * @author Asifur Rahman
 * @description Copy for the Play page: play a chord on a MIDI instrument and see its name, its
 * number in your key and the chords of that key, record a take as a MIDI clip, and tips for
 * taking it into Live.
 */

import type { InfoCard } from './bass';

export const PLAY_COPY = {
  title: 'Play a chord, see what it is',
  intro:
    'Connect a MIDI keyboard, pad controller or HiChord and hold a chord. You get its name, its number in your key and where it sits on the keyboard.',
  unsupported:
    'Your browser cannot read MIDI instruments. Open this page in Chrome, Edge or Firefox on a computer or an Android phone. Safari and iPhone and iPad browsers do not support it.',
  connectIntro:
    'Plug your instrument into this computer over USB, then connect. Your browser asks for permission first.',
  connect: 'Connect instrument',
  noDevices: 'Connected, but no instrument found yet. Plug one in over USB and it shows up here.',
  waiting: 'Hold a chord…',
  key: 'Key',
  scale: 'Scale',
  keyHint:
    'Set the same key and scale as your instrument, so the numbers match. A HiChord starts in C Major.',
  inversion: (which: string, slash: string) => `${which}, written ${slash}`,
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

export const RECORD_COPY = {
  title: 'Record a take',
  intro:
    'Record what you play over the metronome, then download it as a MIDI clip and drag it into Live.',
  length: 'Length',
  countIn: 'Count-in',
  click: 'Metronome',
  grid: 'Quantize',
  grids: [
    { value: 0, label: 'Off' },
    { value: 1, label: '1/16' },
    { value: 2, label: '1/8' },
  ],
  record: 'Record',
  stop: 'Stop',
  play: 'Play take',
  download: 'Download .mid',
  clear: 'Clear',
  needsInstrument: 'Connect your instrument to record.',
  countingIn: 'Count-in… start on the next bar.',
  recording: 'Recording…',
  playing: 'Playing the take…',
  empty: 'Nothing was played in that take. Try again.',
  tempoNote: (bpm: number) =>
    `Records at ${bpm} BPM, the tempo in the transport. Quantize moves note starts to the grid, the way Live does; the clip keeps your timing if it is off.`,
  summary: (notes: number, bars: number, bpm: number) =>
    `${notes} ${notes === 1 ? 'note' : 'notes'}, ${bars} ${bars === 1 ? 'bar' : 'bars'} at ${bpm} BPM.`,
} as const;

export const PLAY_TIPS: readonly InfoCard[] = [
  {
    source: 'added',
    title: 'Find the key of an idea',
    body: 'Play the chords of a loop you like. If each one says "From" your key, you are in it. If one says "Borrowed", try a different key in the transport until they all fit.',
  },
  {
    source: 'added',
    title: 'Drop the take into Live',
    body: "Drag the downloaded .mid file onto a MIDI track in Session or Arrangement view; the clip keeps its length and notes. To record in Live itself instead, turn on your instrument's Track input in Settings, under Link, Tempo & MIDI, then arm a MIDI track. On Windows, some instruments work in only one app at a time, so close this page if Live does not see yours.",
  },
  {
    source: 'added',
    title: 'Build it again on the Chords page',
    body: 'Once you know the name and the number, find the same chord on the Chords page, give the loop a rhythm and export it as MIDI.',
    link: { label: 'Open the Chords page', href: '/chords' },
  },
];

/** Panel titles and short lines for the Play page's views (`?view=`). */
export const PLAY_VIEW_COPY = {
  instrument: 'Your instrument',
  /** The status field's label, and its value in a browser without Web MIDI. */
  midi: 'MIDI',
  unavailable: 'Not available',
  /** The status field's value, one or two words. */
  state: {
    idle: 'Not connected',
    asking: 'Waiting for permission',
    denied: 'Blocked by the browser',
    ready: 'Connected',
    empty: 'No instrument found',
  },
  listening: 'Listening to',
  allInstruments: 'All instruments',
  monitor: 'Playing',
  monitorIdle: 'Nothing held',
  reader: 'What you are playing',
  connectFirst: 'Connect your instrument',
  connectFirstNote: 'The chord you hold shows here, with its number in your key.',
  settings: 'Take settings',
  options: 'Options',
  /** The list of chords you have played, beside the reader. */
  log: {
    title: 'Chords you played',
    empty:
      'Each chord you hold shows here, newest first, so you can write down a progression you stumble on. Click one to hear it again.',
    count: (n: number) => `${n} ${n === 1 ? 'chord' : 'chords'}`,
    clear: 'Clear',
    borrowed: (numeral: string) => `${numeral} · borrowed`,
    hear: (chord: string, numeral: string) => `Hear ${chord} again, ${numeral} in your key`,
  },
  intoLive: {
    title: 'Take it into Live',
    intro: 'Naming a chord is the first step. Here is how to keep it.',
  },
} as const;
