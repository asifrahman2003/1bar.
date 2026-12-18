/**
 * @file src/content/devices/note-echo.ts
 * @author Asifur Rahman
 * @description The device guide for Note Echo: hotspots on the owner's screenshot of Note Echo in
 * Live 12, with text checked against the Live 12 manual, section 34.3.5.
 */

import type { DeviceGuide } from './types';

export const NOTE_ECHO: DeviceGuide = {
  slug: 'note-echo',
  name: 'Note Echo',
  kind: 'MIDI effect',
  family: 'Notes and chords',
  edition: 'Standard',
  what: 'An echo for notes: it plays extra copies of each note in time, each one quieter, and can transpose every repeat.',
  manualSection: '34.3',
  manualUrl: 'https://www.ableton.com/en/live-manual/12/max-for-live-devices/#note-echo',
  images: [
    {
      id: 'note-echo/device',
      label: 'Device',
      alt: 'Note Echo in Live 12: Delay Time buttons 1 to 16 with Sync on, Input set to Thru, Pitch, Delay and Fback knobs, and MPE with Press, Slide and Note PB sliders on the right.',
      hotspots: [
        {
          id: 'delaytime',
          x: 26,
          y: 68,
          w: 246,
          h: 102,
          name: 'Delay Time',
          does: 'With Sync on, the gap between repeats in 16th notes: 4 is one beat.',
          start: '3 gives a dotted-eighth echo; 2 an eighth note.',
        },
        {
          id: 'sync',
          x: 28,
          y: 170,
          w: 96,
          h: 34,
          name: 'Sync',
          does: 'On, the delay follows the tempo in 16ths. Off, it is set in milliseconds.',
        },
        {
          id: 'swing',
          x: 150,
          y: 170,
          w: 120,
          h: 34,
          name: 'Delay Time (%)',
          does: 'Shortens or stretches the synced delay a little, for a swung, drum-machine feel.',
        },
        {
          id: 'input',
          x: 26,
          y: 220,
          w: 100,
          h: 96,
          name: 'Input · Thru · Mute',
          does: 'Thru plays the note and its echoes. Mute silences the note and keeps only the echoes.',
        },
        {
          id: 'pitch',
          x: 150,
          y: 220,
          w: 120,
          h: 60,
          name: 'Pitch',
          does: 'Transposes each repeat further than the last.',
          start: '+12 st makes each echo climb an octave.',
        },
        {
          id: 'delay',
          x: 46,
          y: 332,
          w: 88,
          h: 116,
          name: 'Delay',
          does: 'The velocity of the echoes.',
        },
        {
          id: 'fback',
          x: 166,
          y: 332,
          w: 88,
          h: 116,
          name: 'Fback',
          does: 'Feedback: how much of each echo feeds the next, so how many repeats you hear.',
          start: 'Around 50% for a few repeats that die away.',
        },
        {
          id: 'mpe',
          x: 296,
          y: 94,
          w: 96,
          h: 36,
          name: 'MPE',
          does: 'Echoes MPE data along with the notes. Off, MPE data is filtered out.',
        },
        {
          id: 'mpefb',
          x: 296,
          y: 142,
          w: 96,
          h: 214,
          name: 'Press · Slide · Note PB',
          does: 'With MPE on, feedback for pressure, slide and per-note bend. Under 100% they fade each repeat.',
          kind: 'section',
        },
      ],
    },
  ],
  guide: {
    useFor:
      'Rhythmic echoes that you can play through any instrument, staying tight and dry instead of washing out.',
    goodOn: ['Plucks', 'Stabs', 'Arps', 'Drum hits'],
    startHere: [
      'Sync on, Delay Time 3, Fback 50% for a dotted-eighth bounce.',
      'Input Mute to hear only the echoes, offset from the beat.',
      'Pitch +7 st for echoes that climb in fifths.',
    ],
    watchOut:
      'High Fback piles up many notes at once; on a synth with few voices, later notes can cut earlier ones.',
    pairsWith: ['Arpeggiator', 'Scale', 'Delay'],
  },
  tryThis: [
    'Play a short stab with Sync on and Delay Time 3: the stab repeats in a dotted rhythm, each hit quieter.',
    'Set Pitch to +12 st: each repeat jumps up an octave, like a rising sparkle.',
    'Put Scale after it and set Pitch to +2 st: the rising echoes stay in key.',
  ],
  menus: [
    {
      id: 'input',
      title: 'Input',
      where: 'Input switches, left side',
      columns: ['Option', 'What it does'],
      groups: [
        {
          rows: [
            { term: 'Thru', text: 'Plays the note you play, then its echoes.' },
            { term: 'Mute', text: 'Silences the note you play; you only hear the echoes.' },
          ],
        },
      ],
    },
  ],
};
