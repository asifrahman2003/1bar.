/**
 * @file src/content/devices/vector-fm.ts
 * @author Asifur Rahman
 * @description The device guide for Vector FM, the particle FM synth from the Inspired by Nature
 * pack. The Live 12 manual has no section for it, so the text keeps to what the owner's screenshot
 * shows and to Ableton's pack page.
 */

import type { DeviceGuide } from './types';

export const VECTOR_FM: DeviceGuide = {
  slug: 'vector-fm',
  name: 'Vector FM',
  kind: 'instrument',
  family: 'Synths',
  edition: 'Suite',
  standardAlternative:
    'Drift or Analog. Inspired by Nature also runs on Standard with the Max for Live add-on.',
  what: 'An FM synth from the Inspired by Nature pack where each particle is an oscillator. Moving the particles makes swoops, wobbles and warps.',
  manualSection: '34.1',
  manualUrl:
    'https://www.ableton.com/en/live-manual/12/max-for-live-devices/#max-for-live-instruments',
  images: [
    {
      id: 'vector-fm/device',
      label: 'Device',
      alt: 'Vector FM in Live 12: a round particle display on the left, Voices, Scale, Speed and Gain in the middle, and an Attack, Decay, Sustain and Release column on the right.',
      hotspots: [
        {
          id: 'display',
          x: 18,
          y: 50,
          w: 398,
          h: 398,
          name: 'Particle display',
          does: 'The particles move here. Each one is an FM oscillator, or a pair, so their layout shapes the tone.',
          kind: 'section',
        },
        {
          id: 'voices',
          x: 428,
          y: 58,
          w: 120,
          h: 98,
          name: 'Voices · MIDI · Lock',
          does: 'How the voices are set up. MIDI means notes you play start the voices.',
        },
        {
          id: 'scale',
          x: 428,
          y: 166,
          w: 92,
          h: 88,
          name: 'Scale',
          does: 'Scales the particle layout. Turn it while a note holds and listen.',
        },
        {
          id: 'speed',
          x: 428,
          y: 260,
          w: 92,
          h: 88,
          name: 'Speed',
          does: 'How fast the particles move.',
          start: 'Lower it for slow swoops, raise it for fast wobbles.',
        },
        {
          id: 'gain',
          x: 428,
          y: 354,
          w: 104,
          h: 88,
          name: 'Gain',
          does: 'The output level.',
        },
        {
          id: 'adsr',
          x: 634,
          y: 58,
          w: 128,
          h: 390,
          name: 'Attack · Decay · Sustain · Release',
          does: 'The volume envelope for each note.',
          start: 'Long Attack and Release for evolving pads.',
          kind: 'section',
        },
      ],
    },
  ],
  guide: {
    useFor:
      'Moving FM tones that change by themselves: swoops, wobbles, metallic drones and sci-fi effects.',
    goodOn: ['Drones', 'Sound effects', 'Evolving pads', 'Metallic leads'],
    startHere: [
      'Hold one note and watch the display before you change anything.',
      'Speed low for slow, swooping changes.',
      'Attack and Release longer for pads; Attack 5 ms for plucks.',
    ],
    watchOut: 'FM tones can turn harsh and loud. Start with Gain low and bring it up.',
    pairsWith: ['Reverb', 'Auto Filter', 'EQ Eight', 'Chorus-Ensemble'],
  },
  tryThis: [
    'Hold a note and turn Speed down, then up: the tone shifts slowly, then wobbles and warps fast.',
    'Hold a note and turn Scale: the tone changes as the particle layout grows or shrinks.',
    'Set Attack to 2 s and Release to 3 s, then play a chord: it swells into a moving pad.',
  ],
};
