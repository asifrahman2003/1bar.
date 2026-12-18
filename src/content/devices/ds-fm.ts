/**
 * @file src/content/devices/ds-fm.ts
 * @author Asifur Rahman
 * @description The device guide for DS FM, the FM percussion Drum Synth: hotspots on the owner's
 * screenshot of DS FM in Live 12, with text checked against the Live 12 manual, section 34.1.4.
 */

import type { DeviceGuide } from './types';

export const DS_FM: DeviceGuide = {
  slug: 'ds-fm',
  name: 'DS FM',
  kind: 'instrument',
  family: 'Samplers and drums',
  edition: 'Standard',
  what: 'An FM percussion synth built in Max for Live, inspired by a classic Japanese FM synth: from static bursts to metallic lasers.',
  manualSection: '34.1',
  manualUrl: 'https://www.ableton.com/en/live-manual/12/max-for-live-devices/#ds-fm',
  images: [
    {
      id: 'ds-fm/device',
      label: 'Device',
      alt: 'DS FM in Live 12: a display with a waveform, Tone, Feedb. and Amnt/Mod values, and Pitch, Decay and Volume knobs below.',
      hotspots: [
        {
          id: 'preview',
          x: 26,
          y: 70,
          w: 352,
          h: 132,
          name: 'Display',
          does: 'Click anywhere in the top half to hear the sound with its current settings.',
          kind: 'section',
        },
        {
          id: 'tone',
          x: 56,
          y: 210,
          w: 80,
          h: 112,
          name: 'Tone',
          does: 'A low-pass filter. Higher values let more highs through.',
        },
        {
          id: 'feedb',
          x: 156,
          y: 210,
          w: 92,
          h: 112,
          name: 'Feedb.',
          does: 'Feedback in the FM algorithm. More feedback means more noise.',
          start: 'Push it high for noisy hits and static.',
        },
        {
          id: 'amntmod',
          x: 258,
          y: 210,
          w: 116,
          h: 112,
          name: 'Amnt/Mod',
          does: 'Amnt is how much FM there is. Mod blends between different kinds of modulation.',
          start: 'Raise Amnt from 0% for metallic overtones.',
        },
        {
          id: 'pitch',
          x: 48,
          y: 338,
          w: 94,
          h: 116,
          name: 'Pitch',
          does: 'The pitch of the whole sound.',
        },
        {
          id: 'decay',
          x: 158,
          y: 338,
          w: 94,
          h: 116,
          name: 'Decay',
          does: 'How long the sound lasts.',
          start: 'Short for blips and ticks; long for laser sweeps.',
        },
        {
          id: 'volume',
          x: 272,
          y: 338,
          w: 98,
          h: 116,
          name: 'Volume',
          does: 'The instrument’s output level.',
        },
      ],
    },
  ],
  guide: {
    useFor: 'Metallic percussion, zaps, lasers and noisy bursts that cut through a beat.',
    goodOn: ['Percussion and blips', 'Zaps and lasers', 'Noise hits', 'Fills and effects'],
    startHere: [
      'Amnt 0% first, so you hear the plain tone, then raise it slowly.',
      'Feedb. around 40% and Tone near 30% for a dark, gritty hit.',
      'Decay low for short percussion; raise it for sweeps.',
    ],
    watchOut: 'High Feedb. with high Tone gets harsh and loud quickly. Preview at low volume.',
    pairsWith: ['Drum Rack', 'Drum Buss', 'Reverb', 'Delay'],
  },
  tryThis: [
    'Preview while you raise Amnt from 0% upwards: the plain tone turns bright and metallic.',
    'Raise Feedb. towards 100% and preview: the sound breaks up into a noisy burst.',
    'Set a long Decay and play DS FM on several pads at different notes: you get pitched laser zaps.',
  ],
};
