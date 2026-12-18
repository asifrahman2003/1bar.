/**
 * @file src/content/devices/ds-tom.ts
 * @author Asifur Rahman
 * @description The device guide for DS Tom, the tom Drum Synth: hotspots on the Live 12 Reference
 * Manual's figure of DS Tom, with text checked against the Live 12 manual, section 34.1.8.
 */

import type { DeviceGuide } from './types';

export const DS_TOM: DeviceGuide = {
  slug: 'ds-tom',
  name: 'DS Tom',
  kind: 'instrument',
  family: 'Samplers and drums',
  edition: 'Standard',
  what: 'A tom synth built in Max for Live: an impulse and a pitched oscillator through resonant filters, from deep, thunderous toms to short, tappy ones.',
  manualSection: '34.1',
  manualUrl: 'https://www.ableton.com/en/live-manual/12/max-for-live-devices/#ds-tom',
  images: [
    {
      id: 'ds-tom/device',
      label: 'Device',
      alt: 'DS Tom in Live 12: a display with a tom icon and the note E1, Pitch, Color and Tone values, and Bend, Decay and Volume knobs below.',
      source: 'manual',
      hotspots: [
        {
          id: 'preview',
          x: 10,
          y: 42,
          w: 294,
          h: 112,
          name: 'Display',
          does: 'Click anywhere in the top half to hear the tom with its current settings.',
          kind: 'section',
        },
        {
          id: 'pitch',
          x: 14,
          y: 160,
          w: 94,
          h: 94,
          name: 'Pitch',
          does: 'Tunes the tom in hertz. The display shows the nearest note.',
          start: 'Make a high, mid and low tom a few notes apart.',
        },
        {
          id: 'color',
          x: 110,
          y: 160,
          w: 94,
          h: 94,
          name: 'Color',
          does: 'The filter’s gain and cutoff: darker or brighter.',
        },
        {
          id: 'tone',
          x: 206,
          y: 160,
          w: 98,
          h: 94,
          name: 'Tone',
          does: 'Level of resonant filters that copy the ring of a tuned drum skin.',
        },
        {
          id: 'bend',
          x: 18,
          y: 264,
          w: 92,
          h: 108,
          name: 'Bend',
          does: 'The pitch envelope: how far the pitch drops at the start of the hit.',
          start: 'Raise it for a classic electronic tom that dives in pitch.',
        },
        {
          id: 'decay',
          x: 112,
          y: 264,
          w: 92,
          h: 108,
          name: 'Decay',
          does: 'How long the tom rings.',
        },
        {
          id: 'volume',
          x: 206,
          y: 264,
          w: 98,
          h: 108,
          name: 'Volume',
          does: 'The instrument’s output level.',
        },
      ],
    },
  ],
  guide: {
    useFor:
      'Tuned toms and percussive tones for fills, builds and tribal rhythms, without hunting for samples.',
    goodOn: ['Tom fills', 'Percussion loops', 'Electronic zaps', 'Builds'],
    startHere: [
      'Three DS Toms on Drum Rack pads, Pitch a few notes apart, Decay 50%.',
      'Bend 60% and short Decay for a classic electronic tom.',
      'Tone up and Bend low for a ringing, melodic tom.',
    ],
    watchOut:
      'Low toms with long Decay can clash with the kick and bass. Tune them to the key and keep tails short.',
    pairsWith: ['Drum Rack', 'Reverb', 'Drum Buss', 'EQ Eight'],
  },
  tryThis: [
    'Click the display while you raise Bend: the hit starts to dive in pitch, like a vintage drum machine tom.',
    'Turn Tone from 0 to 100%: the tom gains a ringing, tuned skin sound.',
    'Program a fill of sixteenths across three toms tuned high to low: a classic roll into the next section.',
  ],
  mistakes: ['Using the same Pitch on every tom: fills sound flat. Spread them a few notes apart.'],
};
