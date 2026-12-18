/**
 * @file src/content/devices/tuner.ts
 * @author Asifur Rahman
 * @description The device guide for Tuner: hotspots on the owner's screenshot of Tuner in Live 12,
 * with text checked against the Live 12 manual, section 30.39.
 */

import type { DeviceGuide } from './types';

export const TUNER: DeviceGuide = {
  slug: 'tuner',
  name: 'Tuner',
  kind: 'audio effect',
  family: 'Utility and analysis',
  edition: 'Standard',
  what: 'A guitar-style tuner: shows the pitch of a single note and how far it is from the nearest semitone. It doesn’t change the sound.',
  manualSection: '30.39',
  manualUrl: 'https://www.ableton.com/en/live-manual/12/live-audio-effect-reference/#tuner',
  images: [
    {
      id: 'tuner/device',
      label: 'Device',
      alt: 'Tuner in Live 12 in Classic View: a curved scale from -50 to +50 with a target circle at 0, and the view switches, Target, ct and Reference 440 Hz below.',
      hotspots: [
        {
          id: 'display',
          x: 2168,
          y: 84,
          w: 710,
          h: 334,
          name: 'Display',
          does: 'The ball shows your pitch along the curve. Green is in tune, red is out.',
          kind: 'section',
        },
        {
          id: 'views',
          x: 2168,
          y: 424,
          w: 98,
          h: 44,
          name: 'View switches',
          does: 'Classic View, like an analog tuner, or Histogram View, which shows pitch over time.',
        },
        {
          id: 'target',
          x: 2278,
          y: 428,
          w: 96,
          h: 36,
          name: 'Target',
          does: 'Target Mode: you are in tune when the ball sits inside the circle. Strobe Mode rotates instead.',
          start: 'Target is the easiest to read.',
        },
        {
          id: 'hzct',
          x: 2380,
          y: 428,
          w: 48,
          h: 36,
          name: 'ct',
          does: 'Shows the distance from the note in cents, or the pitch in hertz.',
        },
        {
          id: 'reference',
          x: 2638,
          y: 426,
          w: 220,
          h: 40,
          name: 'Reference',
          does: 'The tuning reference for A, from 410 to 480 Hz.',
          start: '440 Hz, standard concert pitch.',
        },
      ],
    },
  ],
  guide: {
    useFor: 'Tuning guitars, basses, external synths and samples before you record or layer them.',
    goodOn: [
      'Guitar and bass inputs',
      'Hardware synths',
      'Single-note samples',
      'Vocals, for checking',
    ],
    startHere: [
      'Tuner first on the input track, Classic View, Target mode.',
      'Reference 440 Hz unless the rest of the song is tuned differently.',
      'Histogram View to watch a singer’s pitch over a whole phrase.',
    ],
    watchOut:
      'It reads one note at a time. Chords, noise and very rich sounds give wrong readings.',
    pairsWith: ['Amp', 'Cabinet', 'Pedal', 'Auto Shift'],
  },
  tryThis: [
    'Put Tuner on a guitar track and play an open string: tune until the ball sits inside the circle and turns green.',
    'Drop a one-shot sample on an audio track with Tuner: read its note, then transpose it to your song’s key.',
    'Switch to Histogram View and sing a long note: you see how steady your pitch is over time.',
  ],
  menus: [
    {
      id: 'view',
      title: 'View',
      where: 'View switches, bottom left',
      columns: ['View', 'What it does'],
      groups: [
        {
          rows: [
            { term: 'Classic', text: 'A ball on a curve, like an analog tuner.' },
            { term: 'Histogram', text: 'Pitch over time against each note’s in-tune line.' },
          ],
        },
      ],
    },
    {
      id: 'classic-mode',
      title: 'Classic View mode',
      where: 'Next to the view switches',
      columns: ['Mode', 'What it does'],
      groups: [
        {
          rows: [
            { term: 'Target', text: 'In tune when the ball is inside the circle.' },
            { term: 'Strobe', text: 'A band of lights spins right if sharp, left if flat.' },
          ],
        },
      ],
    },
    {
      id: 'hz-ct',
      title: 'Hertz/Cents switch',
      where: 'Below the display',
      columns: ['Setting', 'What it does'],
      groups: [
        {
          rows: [
            { term: 'Hz', text: 'Shows the input’s actual frequency.' },
            { term: 'ct', text: 'Shows how far you are from the target note, in cents.' },
          ],
        },
      ],
    },
    {
      id: 'spellings',
      title: 'Note spellings',
      where: 'Right-click the display',
      columns: ['Option', 'Shows'],
      groups: [
        {
          rows: [
            { term: 'Sharps', text: 'C♯, with sharps only.' },
            { term: 'Flats', text: 'D♭, with flats only.' },
            { term: 'Sharps and Flats', text: 'Both names, as C♯/D♭.' },
          ],
        },
      ],
    },
  ],
  mistakes: [
    'Tuning with effects such as distortion or chorus before Tuner: put Tuner first so it hears the clean note.',
  ],
};
