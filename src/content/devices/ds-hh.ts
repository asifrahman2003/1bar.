/**
 * @file src/content/devices/ds-hh.ts
 * @author Asifur Rahman
 * @description The device guide for DS HH, the hi-hat Drum Synth: hotspots on the owner's
 * screenshot of DS HH in Live 12, with text checked against the Live 12 manual, section 34.1.5.
 */

import type { DeviceGuide } from './types';

export const DS_HH: DeviceGuide = {
  slug: 'ds-hh',
  name: 'DS HH',
  kind: 'instrument',
  family: 'Samplers and drums',
  edition: 'Standard',
  what: 'A hi-hat synth built in Max for Live: noise blended with sine waves, from tight closed hats to sizzling open ones. No samples needed.',
  manualSection: '34.1',
  manualUrl: 'https://www.ableton.com/en/live-manual/12/max-for-live-devices/#ds-hh',
  images: [
    {
      id: 'ds-hh/device',
      label: 'Device',
      alt: 'DS HH in Live 12: a display with a hi-hat icon, Noise, Tone and Slope/Attck controls, and Pitch, Decay and Volume knobs below.',
      hotspots: [
        {
          id: 'preview',
          x: 26,
          y: 68,
          w: 350,
          h: 130,
          name: 'Display',
          does: 'Click anywhere in the top half to hear the hat with its current settings.',
          kind: 'section',
        },
        {
          id: 'noise',
          x: 30,
          y: 208,
          w: 114,
          h: 108,
          name: 'Noise',
          does: 'Picks white or pink noise. Pink is darker and softer.',
          start: 'White for bright, crisp hats.',
        },
        {
          id: 'tone',
          x: 158,
          y: 208,
          w: 86,
          h: 108,
          name: 'Tone',
          does: 'A high-pass filter on the hat. Higher values leave only the top, for a thinner, brighter hat.',
          start: 'Drag it up and down while previewing.',
        },
        {
          id: 'slope',
          x: 248,
          y: 208,
          w: 126,
          h: 108,
          name: 'Slope/Attck',
          does: 'The pitched part’s resonant high-pass: a 12 or 24 dB slope, and the Attack time below.',
        },
        {
          id: 'pitch',
          x: 38,
          y: 334,
          w: 96,
          h: 114,
          name: 'Pitch',
          does: 'The pitch of the whole hat.',
        },
        {
          id: 'decay',
          x: 156,
          y: 334,
          w: 92,
          h: 114,
          name: 'Decay',
          does: 'How long the hat rings.',
          start: 'Low for closed hats, high for open hats.',
        },
        {
          id: 'volume',
          x: 272,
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
    useFor: 'Synthesised closed and open hats you can tune and shape without hunting for samples.',
    goodOn: ['Closed hats', 'Open hats', 'Shakers and ticks'],
    startHere: [
      'Noise White, Tone around 90%, Decay low for a closed hat.',
      'Raise Decay well past 50% on a second DS HH for the open hat.',
      'Try Pink noise when the hats sound too harsh.',
    ],
    watchOut:
      'Bright hats with long Decay can get piercing fast. Check them at low volume and on small speakers.',
    pairsWith: ['Drum Rack', 'Drum Buss', 'EQ Eight', 'Reverb'],
  },
  tryThis: [
    'Click the top of the display while you turn Decay from low to high: the hat opens from a short tick to a long sizzle.',
    'Switch Noise from White to Pink and preview: the hat turns darker and softer.',
    'Put DS HH on a Drum Rack pad and program steady sixteenth notes: a full hat line with no samples at all.',
  ],
  menus: [
    {
      id: 'noise',
      title: 'Noise',
      where: 'Noise switch, display',
      columns: ['Noise', 'What it does'],
      groups: [
        {
          rows: [
            { term: 'White', text: 'Even noise across the range: bright and crisp.' },
            { term: 'Pink', text: 'Noise with less top end: darker and softer.' },
          ],
        },
      ],
    },
    {
      id: 'slope',
      title: 'Slope',
      where: 'Slope/Attck, display',
      columns: ['Slope', 'What it does'],
      groups: [
        {
          rows: [
            { term: '12', text: 'A gentler high-pass on the pitched part.' },
            { term: '24', text: 'A steeper high-pass on the pitched part.' },
          ],
        },
      ],
    },
  ],
};
