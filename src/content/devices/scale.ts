/**
 * @file src/content/devices/scale.ts
 * @author Asifur Rahman
 * @description The device guide for Scale: hotspots on the owner's screenshot of Scale in Live 12,
 * with text checked against the Live 12 manual, section 31.7.
 */

import type { DeviceGuide } from './types';

export const SCALE: DeviceGuide = {
  slug: 'scale',
  name: 'Scale',
  kind: 'MIDI effect',
  family: 'Notes and chords',
  edition: 'Standard',
  what: 'Moves every incoming note onto a note of the scale you choose, through a grid that maps each input note to an output note.',
  manualSection: '31.7',
  manualUrl: 'https://www.ableton.com/en/live-manual/12/live-midi-effect-reference/#scale',
  images: [
    {
      id: 'scale/device',
      label: 'Device',
      alt: 'Scale in Live 12: the 13 by 13 Note Matrix on the left, with In and Out readouts, Base set to C, Scale Name set to User, Transpose, Fold, Lowest and Range on the right.',
      hotspots: [
        {
          id: 'usescale',
          x: 2162,
          y: 30,
          w: 40,
          h: 36,
          name: 'Use Current Scale',
          does: 'Takes the root and scale from the clip. Base and Scale Name then switch off.',
          start: 'The easiest setting: it follows whatever scale the clip uses.',
        },
        {
          id: 'matrix',
          x: 1746,
          y: 76,
          w: 354,
          h: 388,
          name: 'Note Matrix',
          does: 'Columns are the notes coming in, rows the notes going out. The root sits bottom left.',
          kind: 'section',
        },
        {
          id: 'inout',
          x: 2108,
          y: 76,
          w: 196,
          h: 34,
          name: 'In · Out',
          does: 'Shows the last note coming in and the note it became.',
        },
        {
          id: 'base',
          x: 2108,
          y: 122,
          w: 200,
          h: 34,
          name: 'Base',
          does: 'The root note of the scale.',
        },
        {
          id: 'scalename',
          x: 2108,
          y: 160,
          w: 200,
          h: 34,
          name: 'Scale Name',
          does: 'The scale. User lets you click squares in the matrix to build your own.',
          start: 'Major or Minor to start; User only when you need a custom mapping.',
        },
        {
          id: 'transpose',
          x: 2138,
          y: 206,
          w: 140,
          h: 132,
          name: 'Transpose',
          does: 'Shifts incoming notes up to 36 semitones either way.',
          start: '+7 st moves a C major part to G major.',
        },
        {
          id: 'fold',
          x: 2156,
          y: 348,
          w: 104,
          h: 36,
          name: 'Fold',
          does: 'With User, folds any note mapped more than six semitones away back towards it.',
        },
        {
          id: 'lowest',
          x: 2108,
          y: 400,
          w: 100,
          h: 64,
          name: 'Lowest',
          does: 'The lowest note that gets remapped. Notes outside the range pass through unchanged.',
        },
        {
          id: 'range',
          x: 2210,
          y: 400,
          w: 100,
          h: 64,
          name: 'Range',
          does: 'How many semitones above Lowest are remapped.',
        },
      ],
    },
  ],
  guide: {
    useFor: 'Never playing a wrong note: keeping played, random or generated notes inside one key.',
    goodOn: ['Melodies', 'Arps', 'Random and generative parts', 'Live jamming'],
    startHere: [
      'Use Current Scale on, so it follows the clip’s scale.',
      'Base A, Scale Name Minor if the clip has no scale set.',
      'Put it after Chord or Random so their added notes are corrected too.',
    ],
    watchOut:
      'Removing a note from the matrix in User mode means that note never plays, even when you press its key.',
    pairsWith: ['Chord', 'Random', 'Arpeggiator'],
  },
  tryThis: [
    'Set Base to A and Scale Name to Minor, then play any keys at random: every note lands in A minor.',
    'Set Transpose to +7 st on a melody in C major: it moves up a fifth, to G major.',
  ],
  mistakes: [
    'Putting Scale before Chord: the added chord notes are not corrected. Put Scale after it.',
    'Thinking the piano roll’s scale highlight changes notes: only the Scale device actually moves them.',
  ],
};
