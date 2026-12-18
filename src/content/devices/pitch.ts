/**
 * @file src/content/devices/pitch.ts
 * @author Asifur Rahman
 * @description The device guide for Pitch: hotspots on the owner's screenshot of Pitch in Live 12,
 * with text checked against the Live 12 manual, section 31.5.
 */

import type { DeviceGuide } from './types';

export const PITCH: DeviceGuide = {
  slug: 'pitch',
  name: 'Pitch',
  kind: 'MIDI effect',
  family: 'Notes and chords',
  edition: 'Standard',
  what: 'Moves every incoming note up or down by a set amount, in semitones or scale degrees, and can block or fold notes outside a range.',
  manualSection: '31.5',
  manualUrl: 'https://www.ableton.com/en/live-manual/12/live-midi-effect-reference/#pitch',
  images: [
    {
      id: 'pitch/device',
      label: 'Device',
      alt: 'Pitch in Live 12: a large Pitch knob at 0 st, step buttons either side of a 12 st Step Width, and Lowest, Range and Mode set to Block.',
      hotspots: [
        {
          id: 'usescale',
          x: 878,
          y: 24,
          w: 38,
          h: 34,
          name: 'Use Current Scale',
          does: 'Transposes in the clip’s scale degrees instead of semitones, so notes stay in key.',
        },
        {
          id: 'pitch',
          x: 838,
          y: 82,
          w: 100,
          h: 164,
          name: 'Pitch',
          does: 'The transposition, up to ±128 semitones or ±30 scale degrees.',
          start: '+12 or −12 st moves a part by an octave.',
        },
        {
          id: 'stepdown',
          x: 800,
          y: 264,
          w: 36,
          h: 36,
          name: 'Step Down (−)',
          does: 'Lowers Pitch by the Step Width.',
        },
        {
          id: 'stepwidth',
          x: 840,
          y: 264,
          w: 94,
          h: 36,
          name: 'Step Width',
          does: 'How far each step button moves Pitch: 1 to 48 semitones, or 1 to 30 scale degrees.',
          start: 'Map the buttons to keys to jump octaves live.',
        },
        {
          id: 'stepup',
          x: 938,
          y: 264,
          w: 36,
          h: 36,
          name: 'Step Up (+)',
          does: 'Raises Pitch by the Step Width.',
        },
        {
          id: 'lowest',
          x: 754,
          y: 316,
          w: 130,
          h: 66,
          name: 'Lowest',
          does: 'The bottom of the range of notes allowed through.',
        },
        {
          id: 'range',
          x: 890,
          y: 316,
          w: 132,
          h: 66,
          name: 'Range',
          does: 'How wide the allowed range is. The LED flashes when Block stops a note.',
        },
        {
          id: 'mode',
          x: 754,
          y: 390,
          w: 268,
          h: 62,
          name: 'Mode',
          does: 'What happens to notes outside the range: Block, Fold or Limit.',
        },
      ],
    },
  ],
  guide: {
    useFor:
      'Shifting a whole part without editing the clip: octave jumps, trying a loop in a new key, live transposing.',
    goodOn: ['Basslines', 'Leads', 'Chord clips', 'Drum racks'],
    startHere: [
      'Pitch −12 st to drop a lead to a bass octave.',
      'Use Current Scale on and Pitch +2 to move a melody a third up, still in key.',
      'Lowest and Range around one octave with Mode Fold to keep a part in one register.',
    ],
    watchOut: 'In semitones, any Pitch other than octaves moves the part into a different key.',
    pairsWith: ['Scale', 'Chord', 'Random'],
  },
  tryThis: [
    'Put Pitch before a bass synth and set it to −12 st: the same clip now plays an octave lower.',
    'Set Step Width to 12 st and press Step Up twice while a loop plays: it jumps up an octave each time.',
  ],
  menus: [
    {
      id: 'mode',
      title: 'Mode',
      where: 'Mode chooser, bottom',
      columns: ['Mode', 'What it does'],
      groups: [
        {
          rows: [
            {
              term: 'Block',
              text: 'Notes outside the range do not play; the LED by **Range** flashes.',
            },
            { term: 'Fold', text: 'Notes outside the range are transposed to fit inside it.' },
            {
              term: 'Limit',
              text: 'Notes below go to the lowest note, notes above to the highest.',
            },
          ],
        },
      ],
    },
  ],
};
