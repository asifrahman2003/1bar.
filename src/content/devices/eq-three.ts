/**
 * @file src/content/devices/eq-three.ts
 * @author Asifur Rahman
 * @description The device guide for EQ Three: hotspots on the Live 12 Reference Manual's figure of
 * EQ Three, with text checked against the Live 12 manual, section 30.16.
 */

import type { DeviceGuide } from './types';

export const EQ_THREE: DeviceGuide = {
  slug: 'eq-three',
  name: 'EQ Three',
  kind: 'audio effect',
  family: 'EQ and filters',
  edition: 'Standard',
  what: 'A DJ-mixer style EQ: low, mid and high gain knobs that can remove a band completely, with on switches and adjustable crossovers.',
  note: 'eq-in-depth',
  manualSection: '30.16',
  manualUrl: 'https://www.ableton.com/en/live-manual/12/live-audio-effect-reference/#eq-three',
  images: [
    {
      id: 'eq-three/device',
      label: 'Device',
      alt: 'EQ Three in Live 12: three LEDs above GainLow, GainMid and GainHi knobs, L, M and H buttons, then FreqLow, the 24 and 48 switches and FreqHi.',
      source: 'manual',
      hotspots: [
        {
          id: 'leds',
          x: 46,
          y: 42,
          w: 220,
          h: 24,
          name: 'LEDs',
          does: 'Light when a band has signal above -24 dB, even if that band is switched off.',
        },
        {
          id: 'gainlow',
          x: 14,
          y: 70,
          w: 96,
          h: 98,
          name: 'GainLow',
          does: 'Level of the low band, from fully removed up to +6 dB.',
          start: 'Turn it fully down to take the kick and bass out of a loop.',
        },
        {
          id: 'gainmid',
          x: 110,
          y: 70,
          w: 94,
          h: 98,
          name: 'GainMid',
          does: 'Level of the mid band, from fully removed up to +6 dB.',
        },
        {
          id: 'gainhi',
          x: 206,
          y: 70,
          w: 94,
          h: 98,
          name: 'GainHi',
          does: 'Level of the high band, from fully removed up to +6 dB.',
        },
        {
          id: 'lmh',
          x: 22,
          y: 174,
          w: 270,
          h: 32,
          name: 'L · M · H',
          does: 'Switch each band on or off. Off removes the band completely.',
          start: 'Map them to computer keys for quick kills while you perform.',
        },
        {
          id: 'freqlow',
          x: 14,
          y: 268,
          w: 98,
          h: 104,
          name: 'FreqLow',
          does: 'The crossover between the low and mid bands.',
          start: 'Around 150 to 250 Hz keeps kick and bass in the low band.',
        },
        {
          id: 'slope',
          x: 122,
          y: 282,
          w: 68,
          h: 64,
          name: '24 · 48',
          does: 'How steeply the bands split at the crossovers. 48 is sharper and uses more CPU.',
          start: '24 when you want the cleanest, least coloured sound.',
        },
        {
          id: 'freqhi',
          x: 198,
          y: 268,
          w: 102,
          h: 104,
          name: 'FreqHi',
          does: 'The crossover between the mid and high bands.',
        },
      ],
    },
  ],
  guide: {
    useFor:
      'Fast, bold band kills and DJ-style blends: dropping the bass out of a loop, or isolating the highs for a breakdown.',
    goodOn: ['Drum loops', 'Whole songs in a DJ set', 'Group tracks', 'Breakdowns and transitions'],
    startHere: [
      'FreqLow at 200 Hz and FreqHi at 2 kHz as a neutral three-way split.',
      'GainLow fully down on a drum loop to play it without its kick.',
      'L, M and H mapped to keys to switch bands live.',
    ],
    watchOut:
      'EQ Three colours the sound a little even at 0 dB, most in 48 mode. For clean, precise EQ use EQ Eight.',
    pairsWith: ['EQ Eight', 'Auto Filter', 'Utility'],
  },
  tryThis: [
    'Play a full drum loop and click L off: the kick and bass vanish; click it on again for an instant drop.',
    'Turn GainLow and GainMid fully down: only the hats and cymbals remain, like a DJ build.',
    'Sweep FreqHi down from 10 kHz with GainHi off: more and more of the top end disappears.',
  ],
  menus: [
    {
      id: 'slope',
      title: 'Slope',
      where: '24/48 switch, between FreqLow and FreqHi',
      columns: ['Setting', 'What it does'],
      groups: [
        {
          rows: [
            { term: '24', text: 'Gentler split between bands; cleaner and lighter on CPU.' },
            { term: '48', text: 'Sharper split between bands; more colour and more CPU.' },
          ],
        },
      ],
    },
  ],
  mistakes: [
    'Using EQ Three for small, precise tone moves: its bands are broad, so EQ Eight is the better tool.',
    'Judging it with all gains at 0 dB and expecting no change: the 48 mode always colours the sound slightly.',
  ],
};
