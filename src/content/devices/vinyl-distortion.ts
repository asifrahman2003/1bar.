/**
 * @file src/content/devices/vinyl-distortion.ts
 * @author Asifur Rahman
 * @description The device guide for Vinyl Distortion: hotspots on the owner's screenshot of Vinyl
 * Distortion in Live 12, with text checked against the Live 12 manual, section 30.41.
 */

import type { DeviceGuide } from './types';

export const VINYL_DISTORTION: DeviceGuide = {
  slug: 'vinyl-distortion',
  name: 'Vinyl Distortion',
  kind: 'audio effect',
  family: 'Distortion and colour',
  edition: 'Standard',
  what: 'The distortions of a needle playing a record, plus a crackle generator for surface noise.',
  manualSection: '30.41',
  manualUrl:
    'https://www.ableton.com/en/live-manual/12/live-audio-effect-reference/#vinyl-distortion',
  images: [
    {
      id: 'vinyl-distortion/device',
      label: 'Device',
      alt: 'Vinyl Distortion in Live 12: the Tracing Model display and its row of controls, the Pinch row with Soft, Hard, Stereo and Mono and its display, and Crackle Volume, Density and Drive on the right.',
      hotspots: [
        {
          id: 'tracing',
          x: 544,
          y: 80,
          w: 420,
          h: 150,
          name: 'Tracing Model',
          does: 'Adds even harmonics. Drag up for more, sideways for its frequency; Alt or Option-drag for bandwidth.',
          kind: 'section',
        },
        {
          id: 'tracingrow',
          x: 544,
          y: 232,
          w: 420,
          h: 36,
          name: 'On · Freq · B',
          does: 'Switches the Tracing Model on and shows its amount, frequency and bandwidth.',
        },
        {
          id: 'mode',
          x: 620,
          y: 276,
          w: 154,
          h: 34,
          name: 'Soft · Hard',
          does: 'The distortion mode: Soft sounds like a dub plate, Hard like a standard record.',
        },
        {
          id: 'stereo',
          x: 778,
          y: 276,
          w: 188,
          h: 34,
          name: 'Stereo · Mono',
          does: 'Whether the Pinch distortion is stereo or mono.',
          start: 'Stereo for the most realistic vinyl sound.',
        },
        {
          id: 'pinch',
          x: 544,
          y: 312,
          w: 420,
          h: 120,
          name: 'Pinch',
          does: 'Adds odd harmonics, out of phase between the sides, for a richer stereo image.',
          kind: 'section',
        },
        {
          id: 'pinchrow',
          x: 544,
          y: 434,
          w: 420,
          h: 36,
          name: 'On · Freq · B (Pinch)',
          does: 'Switches Pinch on and shows its amount, frequency and bandwidth.',
        },
        {
          id: 'volume',
          x: 974,
          y: 78,
          w: 108,
          h: 148,
          name: 'Crackle Volume',
          does: 'The level of the crackle noise.',
          start: 'Low: crackle works best just under the music.',
        },
        {
          id: 'density',
          x: 974,
          y: 230,
          w: 108,
          h: 118,
          name: 'Density',
          does: 'How many crackles: sparse pops or a dense hiss.',
        },
        {
          id: 'drive',
          x: 982,
          y: 352,
          w: 100,
          h: 118,
          name: 'Drive',
          does: 'The overall distortion of both the Tracing Model and Pinch.',
        },
      ],
    },
  ],
  guide: {
    useFor: 'Old-record character: soft harmonic distortion and surface crackle.',
    goodOn: ['Keys and pads', 'Samples and loops', 'Lo-fi beats', 'Intros and breakdowns'],
    startHere: [
      'Tracing Model on, Drive low, Soft mode: gentle warmth.',
      'Crackle Volume low with a moderate Density, both sections off: crackle only.',
      'Pinch on in Stereo for a wider, older sound.',
    ],
    watchOut:
      'Crackle runs all the time, even in silence. Automate Crackle Volume or the device on and off for sections.',
    pairsWith: ['Redux', 'Auto Filter', 'EQ Eight', 'Reverb'],
  },
  tryThis: [
    'Put Vinyl Distortion on a pad and raise Crackle Volume: you hear record crackle under the chords.',
    'Switch the Tracing Model on and drag its dot up: the pad gets a warm, slightly fuzzy edge.',
    'Toggle Pinch between Stereo and Mono with Pinch on: Stereo sounds wider and more like a real record.',
  ],
  menus: [
    {
      id: 'mode',
      title: 'Distortion mode',
      where: 'Pinch row, Soft · Hard',
      columns: ['Mode', 'What it does'],
      groups: [
        {
          rows: [
            { term: 'Soft', text: 'Like a dub plate.' },
            { term: 'Hard', text: 'Like a standard vinyl record.' },
          ],
        },
      ],
    },
    {
      id: 'stereo',
      title: 'Pinch stereo or mono',
      where: 'Pinch row, Stereo · Mono',
      columns: ['Setting', 'What it does'],
      groups: [
        {
          rows: [
            { term: 'Stereo', text: '**Pinch** distortion in stereo, the most realistic setting.' },
            { term: 'Mono', text: '**Pinch** distortion the same on both sides.' },
          ],
        },
      ],
    },
  ],
};
