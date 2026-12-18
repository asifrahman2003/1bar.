/**
 * @file src/content/devices/ds-clang.ts
 * @author Asifur Rahman
 * @description The device guide for DS Clang, the cowbell and clave Drum Synth: hotspots on the
 * Live 12 Reference Manual's figure of DS Clang, with text checked against the Live 12 manual,
 * section 34.1.1.
 */

import type { DeviceGuide } from './types';

export const DS_CLANG: DeviceGuide = {
  slug: 'ds-clang',
  name: 'DS Clang',
  kind: 'instrument',
  family: 'Samplers and drums',
  edition: 'Standard',
  what: 'A percussion synth built in Max for Live: two tones, white noise and a filter, for cowbells, claves and noisy metallic hits.',
  manualSection: '34.1',
  manualUrl: 'https://www.ableton.com/en/live-manual/12/max-for-live-devices/#ds-clang',
  images: [
    {
      id: 'ds-clang/device',
      label: 'Device',
      alt: 'DS Clang in Live 12: a display with a cowbell icon, Tone A/B, Filt./Noise and Repeat fields with a Clave switch, and Pitch, Decay and Volume knobs below.',
      source: 'manual',
      hotspots: [
        {
          id: 'preview',
          x: 10,
          y: 42,
          w: 294,
          h: 112,
          name: 'Display',
          does: 'Click anywhere in the top half to hear the sound with its current settings.',
          kind: 'section',
        },
        {
          id: 'toneab',
          x: 12,
          y: 160,
          w: 96,
          h: 66,
          name: 'Tone A/B',
          does: 'The levels of the two cowbell tones, set separately.',
          start: 'Both near 75% for a full cowbell; one alone for a thinner ping.',
        },
        {
          id: 'filtnoise',
          x: 108,
          y: 160,
          w: 98,
          h: 66,
          name: 'Filt./Noise',
          does: 'Filter sets the cutoff, higher is brighter. Noise adds white noise.',
        },
        {
          id: 'repeat',
          x: 206,
          y: 160,
          w: 98,
          h: 66,
          name: 'Clave · Repeat',
          does: 'Clave switches to a clave sound; Repeat adds repeats to it.',
          start: 'A little Repeat makes a quick, flammed clave.',
        },
        {
          id: 'pitch',
          x: 18,
          y: 264,
          w: 92,
          h: 108,
          name: 'Pitch',
          does: 'The pitch of the whole instrument.',
        },
        {
          id: 'decay',
          x: 112,
          y: 264,
          w: 92,
          h: 108,
          name: 'Decay',
          does: 'How long the hit rings.',
          start: 'Short for claves and ticks, longer for a ringing cowbell.',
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
      'Cowbells, claves and metallic percussion that add a hook or a groove on top of the main drums.',
    goodOn: ['Cowbell patterns', 'Clave rhythms', 'Latin and disco grooves', 'Metallic accents'],
    startHere: [
      'Tone A and B around 75%, Filter 0%, Noise 0%, short Decay, for a classic machine cowbell.',
      'Clave on, Repeat 30%, short Decay, for a clave with a quick flam.',
      'Noise up and Filter high for a hissy, metallic hit.',
    ],
    watchOut:
      'Cowbells cut through everything. Keep them lower in the mix than feels right, and check against the vocal.',
    pairsWith: ['Drum Rack', 'Reverb', 'Delay', 'EQ Eight'],
  },
  tryThis: [
    'Click the display while you raise Filter: the cowbell gets brighter and thinner.',
    'Switch Clave on and raise Repeat: the single hit becomes a quick burst of repeats.',
    'Program a cowbell on every off-beat eighth: an instant disco or Latin groove.',
  ],
  mistakes: ['Turning Repeat up and hearing no change: Repeat only works with Clave switched on.'],
};
