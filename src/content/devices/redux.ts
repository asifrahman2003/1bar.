/**
 * @file src/content/devices/redux.ts
 * @author Asifur Rahman
 * @description The device guide for Redux: hotspots on the owner's screenshot of Redux in Live 12,
 * with text checked against the Live 12 manual, section 30.30.
 */

import type { DeviceGuide } from './types';

export const REDUX: DeviceGuide = {
  slug: 'redux',
  name: 'Redux',
  kind: 'audio effect',
  family: 'Distortion and colour',
  edition: 'Standard',
  what: 'A bitcrusher and downsampler: lowers the sample rate and the number of bits, from warm 8-bit grit to harsh digital aliasing.',
  note: 'saturation-and-distortion',
  manualSection: '30.30',
  manualUrl: 'https://www.ableton.com/en/live-manual/12/live-audio-effect-reference/#redux',
  images: [
    {
      id: 'redux/device',
      label: 'Device',
      alt: 'Redux in Live 12: Rate and Jitter with the Pre and Post filter on the left, and Bits, Shape, DC Shift and Dry/Wet on the right.',
      hotspots: [
        {
          id: 'rate',
          x: 52,
          y: 74,
          w: 106,
          h: 146,
          name: 'Rate',
          does: 'The sample rate the signal is reduced to. Lower adds more inharmonic, metallic tones.',
          start: 'Around 8 to 12 kHz for lo-fi; under 2 kHz for wrecked.',
        },
        {
          id: 'jitter',
          x: 58,
          y: 226,
          w: 94,
          h: 112,
          name: 'Jitter',
          does: 'Adds randomness to the downsampling: noisier and wider in stereo.',
        },
        {
          id: 'filter',
          x: 28,
          y: 354,
          w: 150,
          h: 56,
          name: 'Filter: Pre · Post',
          does: 'Pre filters before downsampling. Post adds a low-pass after it, to tame the harsh images.',
        },
        {
          id: 'octave',
          x: 28,
          y: 416,
          w: 150,
          h: 36,
          name: 'Post-Filter Octave',
          does: 'The Post filter’s cutoff, in octaves above or below half the Rate.',
        },
        {
          id: 'bits',
          x: 226,
          y: 74,
          w: 104,
          h: 146,
          name: 'Bits',
          does: 'How many bits are kept. Fewer bits: more noise and distortion, less dynamic range.',
          start: '8 bits for classic crunch; 4 or lower for jagged square waves.',
        },
        {
          id: 'shape',
          x: 236,
          y: 226,
          w: 88,
          h: 112,
          name: 'Shape',
          does: 'Changes the quantizer curve. Higher values leave quiet details less affected than loud ones.',
        },
        {
          id: 'dcshift',
          x: 204,
          y: 348,
          w: 148,
          h: 36,
          name: 'DC Shift',
          does: 'Offsets the signal before bit reduction: louder and crunchier, especially at low Bits.',
        },
        {
          id: 'drywet',
          x: 204,
          y: 388,
          w: 148,
          h: 64,
          name: 'Dry/Wet',
          does: 'The mix of clean and crushed signal.',
          start: '100% on a return track.',
        },
      ],
    },
  ],
  guide: {
    useFor: 'Lo-fi and digital grit: 8-bit textures, crunchy drums and aliased, metallic tones.',
    goodOn: ['Drums and hats', 'Synth leads', 'Vocal effects', 'Breakdowns and transitions'],
    startHere: [
      'Bits 8, Rate untouched: classic 8-bit crunch.',
      'Rate around 10 kHz with Post on: lo-fi without the harshest aliasing.',
      'Dry/Wet 30 to 50% to blend grit under the clean sound.',
    ],
    watchOut:
      'Low Rate and Bits remove a lot of the original sound. Blend with Dry/Wet instead of going all wet.',
    pairsWith: ['Auto Filter', 'Saturator', 'Erosion', 'EQ Eight'],
  },
  tryThis: [
    'Put Redux on a drum loop and lower Bits from 16 to 6: the drums get noisy and crunchy, like an old sampler.',
    'Sweep Rate down slowly on a synth lead: metallic, out-of-key tones appear as the rate drops.',
    'At Bits 4, switch DC Shift on: the crunch gets louder and harder.',
  ],
  mistakes: [
    'Automating Rate to the bottom on a full mix and losing the song; use it on single parts or keep Dry/Wet low.',
  ],
};
