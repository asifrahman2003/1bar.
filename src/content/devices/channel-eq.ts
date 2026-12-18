/**
 * @file src/content/devices/channel-eq.ts
 * @author Asifur Rahman
 * @description The device guide for Channel EQ: hotspots on the owner's screenshot of Channel EQ in
 * Live 12, with text checked against the Live 12 manual, section 30.7.
 */

import type { DeviceGuide } from './types';

export const CHANNEL_EQ: DeviceGuide = {
  slug: 'channel-eq',
  name: 'Channel EQ',
  kind: 'audio effect',
  family: 'EQ and filters',
  edition: 'Standard',
  what: 'A three-band EQ modelled on a mixing desk channel: a rumble filter, low and high shelves, and one sweepable mid band. Fast, musical tone shaping.',
  note: 'eq-in-depth',
  manualSection: '30.7',
  manualUrl: 'https://www.ableton.com/en/live-manual/12/live-audio-effect-reference/#channel-eq',
  images: [
    {
      id: 'channel-eq/device',
      label: 'Device',
      alt: 'Channel EQ in Live 12: a spectrum display with the EQ curve, the HP 80 Hz switch and Mid frequency below it, then Low, Mid, High and Output knobs.',
      hotspots: [
        {
          id: 'display',
          x: 42,
          y: 78,
          w: 564,
          h: 190,
          name: 'Display',
          does: 'Shows the EQ curve and the sound’s spectrum as it plays.',
          kind: 'section',
        },
        {
          id: 'hp',
          x: 48,
          y: 278,
          w: 56,
          h: 34,
          name: 'HP 80 Hz',
          does: 'Switches on a high-pass filter at 80 Hz that removes rumble below it.',
          start: 'On for most sounds that are not bass or kick.',
        },
        {
          id: 'midfreq',
          x: 176,
          y: 278,
          w: 120,
          h: 34,
          name: 'Mid frequency',
          does: 'Where the Mid band sits, from 120 Hz to 7.5 kHz.',
          start: 'Boost Mid, sweep this to find the problem, then cut there.',
        },
        {
          id: 'low',
          x: 78,
          y: 336,
          w: 84,
          h: 126,
          name: 'Low',
          does: 'A low shelf at 100 Hz: boosts or cuts the lows by up to 15 dB.',
          start: 'Small cuts of 2 to 3 dB clear mud from busy mixes.',
        },
        {
          id: 'mid',
          x: 196,
          y: 336,
          w: 84,
          h: 126,
          name: 'Mid',
          does: 'A bell at the Mid frequency: boosts or cuts by up to 12 dB.',
        },
        {
          id: 'high',
          x: 314,
          y: 336,
          w: 84,
          h: 126,
          name: 'High',
          does: 'Turned up, a high shelf adds air. Turned down, it also lowers a low-pass from 20 kHz to 8 kHz.',
          start: 'A few dB down tames a harsh sound or a bright reverb.',
        },
        {
          id: 'output',
          x: 482,
          y: 336,
          w: 100,
          h: 126,
          name: 'Output',
          does: 'The level after the EQ, to make up for what your boosts and cuts changed.',
          start: 'Match the level with the device on and off before you judge it.',
        },
      ],
    },
  ],
  guide: {
    useFor:
      'Quick tone shaping when you need a knob, not a surgical band: more or less low end, presence and air.',
    goodOn: ['Drum Rack pads', 'Whole drum kits', 'Reverb returns', 'First pass on any track'],
    startHere: [
      'HP 80 Hz on, to clear rumble from vocals, pads and guitars.',
      'Low down 2 dB and High down 3 dB after a reverb, for a darker tail.',
      'Mid up 3 dB at about 2 kHz to bring a vocal or lead forward.',
    ],
    watchOut:
      'Every boost makes the sound louder, and louder fools you into hearing better. Set Output so on and off match.',
    pairsWith: ['Saturator', 'Reverb', 'Compressor', 'EQ Eight'],
  },
  tryThis: [
    'Put Channel EQ on a drum loop and turn High down to -15 dB: the hats fade back as the low-pass closes.',
    'Turn Mid up to +12 dB and slowly sweep the Mid frequency: you hear each part of the sound jump forward in turn.',
    'Add Saturator after Channel EQ and boost Low: the low end gets fuller and a little distorted, like a desk channel.',
  ],
  mistakes: [
    'Leaving HP 80 Hz on for a kick or bass and wondering where the weight went.',
    'Using Channel EQ for a narrow cut: its bands are broad, so use EQ Eight for that.',
  ],
};
