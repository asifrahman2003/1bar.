/**
 * @file src/content/devices/ds-snare.ts
 * @author Asifur Rahman
 * @description The device guide for DS Snare, the snare Drum Synth: hotspots on the Live 12
 * Reference Manual's figure of DS Snare, with text checked against the Live 12 manual, section
 * 34.1.7.
 */

import type { DeviceGuide } from './types';

export const DS_SNARE: DeviceGuide = {
  slug: 'ds-snare',
  name: 'DS Snare',
  kind: 'instrument',
  family: 'Samplers and drums',
  edition: 'Standard',
  what: 'A snare synth built in Max for Live: a pitched tone plus filtered noise, from acoustic-style snares to gated electronic ones.',
  note: 'make-your-own-drums',
  manualSection: '34.1',
  manualUrl: 'https://www.ableton.com/en/live-manual/12/max-for-live-devices/#ds-snare',
  images: [
    {
      id: 'ds-snare/device',
      label: 'Device',
      alt: 'DS Snare in Live 12: a display with a snare drum icon, Color and Tone values, LP, HP and BP filter buttons, and Decay, Tune and Volume knobs below.',
      source: 'manual',
      hotspots: [
        {
          id: 'preview',
          x: 10,
          y: 42,
          w: 294,
          h: 112,
          name: 'Display',
          does: 'Click anywhere in the top half to hear the snare with its current settings.',
          kind: 'section',
        },
        {
          id: 'color',
          x: 14,
          y: 160,
          w: 94,
          h: 92,
          name: 'Color',
          does: 'The tone of the pitched body of the snare.',
        },
        {
          id: 'tone',
          x: 110,
          y: 160,
          w: 94,
          h: 92,
          name: 'Tone',
          does: 'How much noise, the rattle of the snare wires, comes through.',
          start: 'Higher for a bright, splashy snare; lower for a tight, tonal one.',
        },
        {
          id: 'filter',
          x: 206,
          y: 160,
          w: 98,
          h: 94,
          name: 'LP · HP · BP',
          does: 'The filter on the noise: low-pass, high-pass or band-pass.',
          start: 'HP for a crisp, modern snare; LP for a darker, softer one.',
        },
        {
          id: 'decay',
          x: 18,
          y: 264,
          w: 92,
          h: 108,
          name: 'Decay',
          does: 'How long the snare rings.',
          start: 'Short for tight electronic snares, longer for a roomy hit.',
        },
        {
          id: 'tune',
          x: 112,
          y: 264,
          w: 92,
          h: 108,
          name: 'Tune',
          does: 'The pitch of the whole snare.',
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
      'Synthesised snares you can tune and shape, from tight electronic hits to noisy, gated ones.',
    goodOn: ['Electronic snares', 'Layering under sampled snares', 'Rimshot-like ticks'],
    startHere: [
      'HP, Tone 60%, Color 50%, Decay 25%, for a crisp electronic snare.',
      'BP with a short Decay for a tight, boxy hit.',
      'Tune the snare a fourth or fifth above the kick so they sit together.',
    ],
    watchOut:
      'Lots of noise with a long Decay fills the mix fast. Shorten it, or tame the top with EQ Eight.',
    pairsWith: ['Drum Rack', 'Reverb', 'Gate', 'Drum Buss'],
  },
  tryThis: [
    'Click the display while switching LP, HP and BP: the snare goes from dark to crisp to boxy.',
    'Turn Tone from 0 to 100%: the snare moves from a pitched tom-like body to mostly noise.',
    'Add Reverb and then Gate after DS Snare: a big, cut-off gated snare.',
  ],
  menus: [
    {
      id: 'noise-filter',
      title: 'Noise filter',
      where: 'Filter buttons, display',
      columns: ['Type', 'What it does'],
      groups: [
        {
          rows: [
            { term: 'LP', text: 'Low-pass: keeps the low part of the noise; darker.' },
            { term: 'HP', text: 'High-pass: keeps the high part of the noise; crisper.' },
            { term: 'BP', text: 'Band-pass: keeps a middle band of the noise; boxy.' },
          ],
        },
      ],
    },
  ],
  mistakes: ['Leaving Decay long on a busy beat: the snare tails blur into each other.'],
};
