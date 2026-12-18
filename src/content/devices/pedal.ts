/**
 * @file src/content/devices/pedal.ts
 * @author Asifur Rahman
 * @description The device guide for Pedal: hotspots on the owner's screenshot of Pedal in Live 12,
 * with text checked against the Live 12 manual, section 30.28.
 */

import type { DeviceGuide } from './types';

export const PEDAL: DeviceGuide = {
  slug: 'pedal',
  name: 'Pedal',
  kind: 'audio effect',
  family: 'Distortion and colour',
  edition: 'Suite',
  standardAlternative: 'Overdrive or Saturator',
  what: 'A guitar distortion pedal with three types, overdrive, distortion and fuzz, and a three-band EQ after the distortion.',
  manualSection: '30.28',
  manualUrl: 'https://www.ableton.com/en/live-manual/12/live-audio-effect-reference/#pedal',
  images: [
    {
      id: 'pedal/device',
      label: 'Device',
      alt: 'Pedal in Live 12: Drive and Output knobs, the OD, Distort and Fuzz switch, Bass, Mid and Treble knobs with the Mid frequency switch, and Sub and Dry/Wet.',
      hotspots: [
        {
          id: 'drive',
          x: 92,
          y: 68,
          w: 80,
          h: 112,
          name: 'Drive',
          does: 'How much distortion. Even 0% is not clean.',
          start: 'Start at 0% and raise it slowly until it sits right.',
        },
        {
          id: 'output',
          x: 188,
          y: 68,
          w: 100,
          h: 112,
          name: 'Output',
          does: 'The level coming out of the device.',
          start: 'Lower it as Drive goes up, so the level stays the same.',
        },
        {
          id: 'type',
          x: 30,
          y: 188,
          w: 308,
          h: 44,
          name: 'OD · Distort · Fuzz',
          does: 'The pedal type: warm overdrive, tight distortion, or unstable fuzz.',
          start: 'OD for warmth; Distort for techno kicks; Fuzz for broken-speaker sounds.',
        },
        {
          id: 'bass',
          x: 44,
          y: 250,
          w: 88,
          h: 122,
          name: 'Bass',
          does: 'A peak EQ at 100 Hz, after the distortion. Boost for punch, cut for less low end.',
        },
        {
          id: 'mid',
          x: 144,
          y: 250,
          w: 82,
          h: 122,
          name: 'Mid',
          does: 'A boost or cut in the mids, at the frequency the switch below sets.',
        },
        {
          id: 'treble',
          x: 238,
          y: 250,
          w: 92,
          h: 122,
          name: 'Treble',
          does: 'A shelf from 3.3 kHz up. Cut it to remove harshness.',
        },
        {
          id: 'midfreq',
          x: 146,
          y: 374,
          w: 74,
          h: 30,
          name: 'Mid Frequency switch',
          does: 'Sets the Mid frequency: 500 Hz (narrow), 1 kHz or 2 kHz (wide).',
        },
        {
          id: 'sub',
          x: 28,
          y: 424,
          w: 80,
          h: 34,
          name: 'Sub',
          does: 'A low shelf boost below 250 Hz.',
          start: 'On for kicks and sub basses that need weight.',
        },
        {
          id: 'drywet',
          x: 138,
          y: 424,
          w: 202,
          h: 34,
          name: 'Dry/Wet',
          does: 'The mix of clean and distorted signal.',
          start: 'Lower it for parallel distortion that keeps the original attack.',
        },
      ],
    },
  ],
  guide: {
    useFor: 'Guitar-style grit on anything: guitars, synths, vocals and drums.',
    goodOn: ['Guitars', 'Kicks', 'Sub basses', 'Drum groups', 'Vocals'],
    startHere: [
      'OD, Sub on, Bass up, then raise Drive slowly: warmth on a sub bass.',
      'Distort, Sub on, Mid switch right with Mid up: a techno kick with more whack.',
      'Fuzz, Drive 50%, Sub off, Bass and Mid at -100%, Treble 100%: fizz on a drum group.',
    ],
    watchOut:
      'Distortion raises the level. Turn Output down as you add Drive, or the change will just sound louder.',
    pairsWith: ['Amp', 'Cabinet', 'Tuner', 'Compressor', 'EQ Eight'],
  },
  tryThis: [
    'Put Pedal on a long kick, choose Distort, switch on Sub and raise Drive: the kick gets a thick, driven tail.',
    'On a drum group choose Fuzz, set Output to -20 dB and Dry/Wet to 0%, then raise Dry/Wet: the drums start to fizz.',
    'Add a Compressor before Pedal: the distortion becomes more even from note to note.',
  ],
  menus: [
    {
      id: 'type',
      title: 'Type',
      where: 'Type buttons, above the EQ',
      columns: ['Type', 'What it does'],
      groups: [
        {
          rows: [
            { term: 'OD', text: 'Overdrive: warm and smooth.' },
            { term: 'Distort', text: 'Distortion: tight and aggressive.' },
            { term: 'Fuzz', text: 'Unstable, with a broken-amp sound.' },
          ],
        },
      ],
    },
    {
      id: 'mid-frequency',
      title: 'Mid Frequency',
      where: 'Switch under the Mid knob',
      columns: ['Position', 'What it does'],
      groups: [
        {
          rows: [
            { term: 'Left', text: 'Centres **Mid** on 500 Hz, with a narrow range.' },
            { term: 'Middle', text: 'Centres **Mid** on 1 kHz.' },
            { term: 'Right', text: 'Centres **Mid** on 2 kHz, with a wide range.' },
          ],
        },
      ],
    },
  ],
  mistakes: [
    'Expecting a clean sound at Drive 0%: Pedal always distorts a little. Put Utility before it to lower the input further.',
  ],
};
