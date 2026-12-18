/**
 * @file src/content/devices/erosion.ts
 * @author Asifur Rahman
 * @description The device guide for Erosion: hotspots on the owner's screenshot of Erosion in Live 12,
 * with text checked against the Live 12 manual, section 30.17.
 */

import type { DeviceGuide } from './types';

export const EROSION: DeviceGuide = {
  slug: 'erosion',
  name: 'Erosion',
  kind: 'audio effect',
  family: 'Distortion and colour',
  edition: 'Standard',
  what: 'Digital degradation: it wobbles a very short delay with a sine wave and filtered noise, for noisy artefacts and downsampling-like grit.',
  note: 'saturation-and-distortion',
  manualSection: '30.17',
  manualUrl: 'https://www.ableton.com/en/live-manual/12/live-audio-effect-reference/#erosion',
  images: [
    {
      id: 'erosion/device',
      label: 'Device',
      alt: 'Erosion in Live 12: an X-Y display with Width and Stereo below it, then Freq, Noise Blend and Amount knobs.',
      hotspots: [
        {
          id: 'xy',
          x: 30,
          y: 82,
          w: 470,
          h: 164,
          name: 'X-Y display',
          does: 'Shows the spectrum and the modulation. Drag sideways for Freq, up and down for Amount.',
          start: 'Hold Alt (Win) or Option (Mac) and drag up or down to set Width instead.',
          kind: 'section',
        },
        {
          id: 'width',
          x: 42,
          y: 254,
          w: 150,
          h: 38,
          name: 'Width',
          does: 'The noise filter’s width: narrow or spread across the spectrum. Greyed out at Noise Blend 0%.',
        },
        {
          id: 'icons',
          x: 224,
          y: 254,
          w: 82,
          h: 38,
          name: 'Sine · Noise icons',
          does: 'Light up to show whether the sine or the noise is doing most of the work.',
        },
        {
          id: 'stereo',
          x: 322,
          y: 254,
          w: 160,
          h: 38,
          name: 'Stereo',
          does: 'Morphs the modulation from mono at 0% to stereo at 100%.',
          start: 'A little adds subtle width.',
        },
        {
          id: 'freq',
          x: 72,
          y: 328,
          w: 106,
          h: 120,
          name: 'Freq',
          does: 'The sine wave’s frequency and the noise filter’s centre.',
          start: 'Sweep it to find where the grit sounds best.',
        },
        {
          id: 'blend',
          x: 192,
          y: 312,
          w: 136,
          h: 146,
          name: 'Noise Blend',
          does: 'Mixes the two modulators: 0% is only the sine, 100% only noise.',
        },
        {
          id: 'amount',
          x: 356,
          y: 328,
          w: 112,
          h: 120,
          name: 'Amount',
          does: 'How strongly the delay is modulated: how much damage.',
          start: 'Low values for texture; high for obvious digital wreckage.',
        },
      ],
    },
  ],
  guide: {
    useFor:
      'Digital grit and noisy, broken textures, as a creative effect rather than a tone shaper.',
    goodOn: ['Hats and percussion', 'Synth pads', 'Vocal effects', 'Sound design'],
    startHere: [
      'Noise Blend 0%, Amount low, then sweep Freq: clean sine-based ringing.',
      'Noise Blend 100% with a narrow Width for focused noisy grit.',
      'Stereo around 25% to widen the effect slightly.',
    ],
    watchOut:
      'It adds noise and artefacts more than distortion. Use it on parts that can take damage, not on a clean lead vocal.',
    pairsWith: ['Redux', 'Auto Filter', 'Reverb'],
  },
  tryThis: [
    'Put Erosion on a hi-hat loop, set Noise Blend to 100% and raise Amount: the hats turn crackly and broken.',
    'Drag the dot in the X-Y display slowly left and right while a pad plays: the grit sweeps through the frequencies.',
    'Move Noise Blend from 0% to 100% and watch the two icons: the tone shifts from a ringing whine to hiss.',
  ],
  mistakes: [
    'Turning Width and expecting a change at Noise Blend 0%: Width only affects the noise.',
  ],
};
