/**
 * @file src/content/devices/random.ts
 * @author Asifur Rahman
 * @description The device guide for Random: hotspots on the owner's screenshot of Random in Live 12,
 * with text checked against the Live 12 manual, section 31.6.
 */

import type { DeviceGuide } from './types';

export const RANDOM: DeviceGuide = {
  slug: 'random',
  name: 'Random',
  kind: 'MIDI effect',
  family: 'Notes and chords',
  edition: 'Standard',
  what: 'Moves incoming notes to other pitches by chance, or cycles through pitches in turn, for variation you did not write.',
  manualSection: '31.6',
  manualUrl: 'https://www.ableton.com/en/live-manual/12/live-midi-effect-reference/#random',
  images: [
    {
      id: 'random/device',
      label: 'Device',
      alt: 'Random in Live 12: Chance, Choices and Interval knobs on the left, plus, zero and minus LEDs, and Mode set to Random and Sign set to Add on the right.',
      hotspots: [
        {
          id: 'usescale',
          x: 1184,
          y: 24,
          w: 38,
          h: 34,
          name: 'Use Current Scale',
          does: 'Keeps the random notes in the clip’s scale.',
          start: 'Switch it on: random notes in key sound far more musical.',
        },
        {
          id: 'chance',
          x: 1076,
          y: 70,
          w: 96,
          h: 116,
          name: 'Chance',
          does: 'How likely each note is to be changed. Think of it as a dry/wet for randomness.',
          start: '20–30% keeps the part recognisable.',
        },
        {
          id: 'leds',
          x: 1230,
          y: 86,
          w: 62,
          h: 88,
          name: '+ · 0 · −',
          does: 'Flash when a note goes up, stays the same, or goes down.',
        },
        {
          id: 'choices',
          x: 1076,
          y: 202,
          w: 96,
          h: 116,
          name: 'Choices',
          does: 'How many different pitches the note can move to, 1 to 24.',
        },
        {
          id: 'interval',
          x: 1076,
          y: 336,
          w: 96,
          h: 116,
          name: 'Interval',
          does: 'The distance between those pitches. Choices × Interval is the full spread.',
          start: 'Choices 1, Interval 12 jumps between octaves.',
        },
        {
          id: 'mode',
          x: 1196,
          y: 202,
          w: 126,
          h: 100,
          name: 'Mode',
          does: 'Random picks pitches by chance. Alt steps through them in a fixed order.',
        },
        {
          id: 'sign',
          x: 1196,
          y: 314,
          w: 126,
          h: 138,
          name: 'Sign',
          does: 'Whether new pitches go above the note (Add), below it (Sub) or both (Bi).',
        },
      ],
    },
  ],
  guide: {
    useFor:
      'Variation and happy accidents: melodies that never repeat exactly, octave jumps, alternating drum samples.',
    goodOn: ['Arps', 'Plucks and bells', 'Hi-hats in a Drum Rack', 'Generative parts'],
    startHere: [
      'Chance 25%, Choices 1, Interval 12, Sign Bi for occasional octave jumps.',
      'Use Current Scale on and Chance 50% for random notes that stay in key.',
      'Mode Alt, Chance 100%, Choices 2, Interval 2 to alternate two notes.',
    ],
    watchOut:
      'Without Use Current Scale or a Scale device after it, random notes land outside your key.',
    pairsWith: ['Scale', 'Arpeggiator', 'Note Echo'],
  },
  tryThis: [
    'Hold one note with Chance 50%, Choices 1 and Interval 12: about half the repeats jump up an octave.',
    'Set Mode to Alt, Chance 100%, Choices 2, Interval 2, and play C3 repeatedly: it alternates C3 and D3.',
    'Put Random after Arpeggiator with Use Current Scale on and Chance 30%: the arp becomes a shifting melody that stays in key.',
  ],
  menus: [
    {
      id: 'mode',
      title: 'Mode',
      where: 'Mode switches, right side',
      columns: ['Mode', 'What it does'],
      groups: [
        {
          rows: [
            { term: 'Random', text: 'Changed notes get a pitch in no particular order.' },
            {
              term: 'Alt',
              text: 'Cycles through the pitches in turn; **Chance** sets how often it moves on.',
            },
          ],
        },
      ],
    },
    {
      id: 'sign',
      title: 'Sign',
      where: 'Sign switches, below Mode',
      columns: ['Sign', 'What it does'],
      groups: [
        {
          rows: [
            { term: 'Add', text: 'New pitches are higher than the note you play.' },
            { term: 'Sub', text: 'New pitches are lower.' },
            { term: 'Bi', text: 'New pitches can be higher or lower.' },
          ],
        },
      ],
    },
  ],
  mistakes: [
    'Leaving Chance at 100% in Random mode: every note is changed, so the part you wrote is lost.',
  ],
};
