/**
 * @file src/content/devices/ds-cymbal.ts
 * @author Asifur Rahman
 * @description The device guide for DS Cymbal, the cymbal Drum Synth: hotspots on the owner's
 * screenshot of DS Cymbal in Live 12, with text checked against the Live 12 manual, section 34.1.3.
 */

import type { DeviceGuide } from './types';

export const DS_CYMBAL: DeviceGuide = {
  slug: 'ds-cymbal',
  name: 'DS Cymbal',
  kind: 'instrument',
  family: 'Samplers and drums',
  edition: 'Standard',
  what: 'A cymbal synth built in Max for Live: sine and pulse waves with high-passed noise, from a thin ride to a heavy crash.',
  manualSection: '34.1',
  manualUrl: 'https://www.ableton.com/en/live-manual/12/max-for-live-devices/#ds-cymbal',
  images: [
    {
      id: 'ds-cymbal/device',
      label: 'Device',
      alt: 'DS Cymbal in Live 12: a display with a cymbal icon and the Tone value, and Pitch, Decay and Volume knobs below.',
      hotspots: [
        {
          id: 'preview',
          x: 22,
          y: 64,
          w: 350,
          h: 140,
          name: 'Display',
          does: 'Click anywhere in the top half to hear the cymbal with its current settings.',
          kind: 'section',
        },
        {
          id: 'tone',
          x: 150,
          y: 204,
          w: 94,
          h: 112,
          name: 'Tone',
          does: 'A high-pass filter on the cymbal. Higher values sound thinner and brighter.',
          start: 'Lower for a big crash, higher for a light ride.',
        },
        {
          id: 'pitch',
          x: 42,
          y: 334,
          w: 90,
          h: 114,
          name: 'Pitch',
          does: 'The pitch of the cymbal.',
        },
        {
          id: 'decay',
          x: 152,
          y: 334,
          w: 94,
          h: 114,
          name: 'Decay',
          does: 'How long the cymbal rings.',
          start: 'Long for crashes, shorter for rides.',
        },
        {
          id: 'volume',
          x: 266,
          y: 334,
          w: 96,
          h: 114,
          name: 'Volume',
          does: 'The instrument’s output level.',
        },
      ],
    },
  ],
  guide: {
    useFor: 'Synthesised rides and crashes that you can tune and shorten to fit the track.',
    goodOn: ['Crashes', 'Rides', 'Transitions and drops'],
    startHere: [
      'Tone around 30% and a long Decay for a crash at the start of a section.',
      'Tone higher and Decay shorter for a ride pattern.',
      'Tune Pitch by ear so the cymbal does not clash with the lead.',
    ],
    watchOut: 'A long crash can mask everything above the snare. Keep it quieter than you think.',
    pairsWith: ['Drum Rack', 'EQ Eight', 'Reverb', 'Utility'],
  },
  tryThis: [
    'Preview while you turn Decay from low to high: the cymbal grows from a short tap into a long wash.',
    'Drop Tone down and preview: the cymbal gets fuller and heavier, more like a crash.',
    'Place one long crash on the first beat of a new section: it marks the change clearly.',
  ],
};
