/**
 * @file src/content/devices/midi-monitor.ts
 * @author Asifur Rahman
 * @description The device guide for MIDI Monitor: hotspots on the owner's screenshot of MIDI Monitor
 * in Live 12, with text checked against the Live 12 manual, section 34.3.3.
 */

import type { DeviceGuide } from './types';

export const MIDI_MONITOR: DeviceGuide = {
  slug: 'midi-monitor',
  name: 'MIDI Monitor',
  kind: 'MIDI effect',
  family: 'Expression and control',
  edition: 'Standard',
  what: 'Shows the MIDI and MPE coming in: notes, chords, velocity, controllers and pitch bend. It does not change anything.',
  manualSection: '34.3',
  manualUrl: 'https://www.ableton.com/en/live-manual/12/max-for-live-devices/#midi-monitor',
  images: [
    {
      id: 'midi-monitor/device',
      label: 'Device',
      alt: 'MIDI Monitor in Live 12 in its Note display: Note, Root, Chord and Velocity readouts above a keyboard, with Note, Flow and MPE buttons and a colour key on the right.',
      hotspots: [
        {
          id: 'notedisplay',
          x: 2038,
          y: 124,
          w: 514,
          h: 338,
          name: 'Note display',
          does: 'Shows incoming notes on a keyboard, with their root, the chord they make and their velocity.',
          kind: 'section',
        },
        {
          id: 'readouts',
          x: 2044,
          y: 86,
          w: 504,
          h: 32,
          name: 'Note · Root · Chord · Velocity',
          does: 'The note you play, its root, the chord name when you play several, and how hard.',
          start: 'Play a chord to have Live name it for you.',
        },
        {
          id: 'keyboard',
          x: 2124,
          y: 198,
          w: 366,
          h: 220,
          name: 'Keyboard',
          does: 'Lights up the keys that are playing.',
        },
        {
          id: 'note',
          x: 2566,
          y: 90,
          w: 196,
          h: 34,
          name: 'Note',
          does: 'Switches to the Note display.',
        },
        {
          id: 'flow',
          x: 2566,
          y: 126,
          w: 196,
          h: 34,
          name: 'Flow',
          does: 'A running list of notes and other data such as pitch bend and aftertouch. Freeze and Clear control it.',
        },
        {
          id: 'mpe',
          x: 2566,
          y: 162,
          w: 196,
          h: 34,
          name: 'MPE',
          does: 'A running view of note, velocity, slide, pressure and per-note pitch data.',
        },
        {
          id: 'legend',
          x: 2566,
          y: 204,
          w: 180,
          h: 172,
          name: 'Note pitch · CC · Pitchbend · Aftertouch · SysEx',
          does: 'The colour key: each kind of message gets its own colour.',
        },
      ],
    },
  ],
  guide: {
    useFor: 'Checking what a controller or clip actually sends, and naming the chords you play.',
    goodOn: ['MIDI tracks', 'New controllers', 'MPE controllers', 'Debugging MIDI effect chains'],
    startHere: [
      'Put it first on the track to see what comes in.',
      'Put it last, after other MIDI effects, to see what they send out.',
      'Use Flow when a sound jumps, to spot stray CC or pitch bend.',
    ],
    watchOut:
      'It only shows what reaches its place in the chain; move it to check a different point.',
    pairsWith: ['CC Control', 'MPE Control', 'Chord'],
  },
  tryThis: [
    'Put it after Chord and play one key: the display shows every note Chord adds, and names the chord.',
    'Switch to Flow and move your mod wheel: a stream of CC messages scrolls past.',
  ],
};
