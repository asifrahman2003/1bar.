/**
 * @file src/content/devices/ds-clap.ts
 * @author Asifur Rahman
 * @description The device guide for DS Clap, the clap Drum Synth: hotspots on the Live 12 Reference
 * Manual's figure of DS Clap, with text checked against the Live 12 manual, section 34.1.2.
 */

import type { DeviceGuide } from './types';

export const DS_CLAP: DeviceGuide = {
  slug: 'ds-clap',
  name: 'DS Clap',
  kind: 'instrument',
  family: 'Samplers and drums',
  edition: 'Standard',
  what: 'A clap synth built in Max for Live: filtered noise and an impulse through panned delays, from tight electronic claps to loose, human ones.',
  manualSection: '34.1',
  manualUrl: 'https://www.ableton.com/en/live-manual/12/max-for-live-devices/#ds-clap',
  images: [
    {
      id: 'ds-clap/device',
      label: 'Device',
      alt: 'DS Clap in Live 12: a display with a clapping hands icon, Sloppy and Tail values, Spread/Tone fields, and Tune, Decay and Volume knobs below.',
      source: 'manual',
      hotspots: [
        {
          id: 'preview',
          x: 10,
          y: 42,
          w: 294,
          h: 112,
          name: 'Display',
          does: 'Click anywhere in the top half to hear the clap with its current settings.',
          kind: 'section',
        },
        {
          id: 'sloppy',
          x: 14,
          y: 160,
          w: 92,
          h: 92,
          name: 'Sloppy',
          does: 'The time between the two panned delays: how loosely the claps line up.',
          start: 'Low for a tight machine clap, higher for a group of hands.',
        },
        {
          id: 'tail',
          x: 110,
          y: 160,
          w: 92,
          h: 92,
          name: 'Tail',
          does: 'Adds filtered noise after the impulse, for a longer, roomier clap.',
        },
        {
          id: 'spreadtone',
          x: 206,
          y: 160,
          w: 98,
          h: 94,
          name: 'Spread/Tone',
          does: 'Spread sets the stereo width, from mono to wide. Tone sets brightness.',
          start: 'Spread around 70% for a wide clap that leaves the centre clear.',
        },
        {
          id: 'tune',
          x: 18,
          y: 264,
          w: 92,
          h: 108,
          name: 'Tune',
          does: 'The pitch of the clap.',
        },
        {
          id: 'decay',
          x: 112,
          y: 264,
          w: 92,
          h: 108,
          name: 'Decay',
          does: 'How long the clap lasts.',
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
    useFor: 'Claps you shape from scratch: tight or loose, dry or roomy, narrow or wide.',
    goodOn: ['House and disco claps', 'Layering with a snare', 'Off-beat accents'],
    startHere: [
      'Sloppy 20%, Tail 40%, Spread 70%, Tone 40%, for a classic house clap.',
      'Sloppy high and Decay longer for a loose, human handclap.',
      'Spread 0% when you want the clap dead centre and punchy.',
    ],
    watchOut:
      'A wide clap can disappear in mono. Check it with Utility’s Mono switch, or lower Spread.',
    pairsWith: ['Drum Rack', 'DS Snare', 'Reverb', 'EQ Eight'],
  },
  tryThis: [
    'Click the display while raising Sloppy: the clap spreads from one hit into several hands.',
    'Turn Spread from 0 to 100%: the clap widens from the centre to both speakers.',
    'Layer DS Clap with DS Snare on beats 2 and 4: a fuller, brighter backbeat.',
  ],
  mistakes: ['Setting Tone very high on every clap: it gets harsh. Leave room for hats.'],
};
