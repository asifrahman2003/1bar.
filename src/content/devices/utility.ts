/**
 * @file src/content/devices/utility.ts
 * @author Asifur Rahman
 * @description The device guide for Utility: hotspots on the owner's screenshot of Utility in Live 12,
 * with text checked against the Live 12 manual, section 30.40.
 */

import type { DeviceGuide } from './types';

export const UTILITY: DeviceGuide = {
  slug: 'utility',
  name: 'Utility',
  kind: 'audio effect',
  family: 'Utility and analysis',
  edition: 'Standard',
  what: 'The everyday toolbox: phase flips, channel choice, stereo width, mono and bass mono, gain, balance and mute, anywhere in a chain.',
  note: 'mono-stereo-and-phase',
  manualSection: '30.40',
  manualUrl: 'https://www.ableton.com/en/live-manual/12/live-audio-effect-reference/#utility',
  images: [
    {
      id: 'utility/device',
      label: 'Device',
      alt: 'Utility in Live 12: the Input side with Ø L and Ø R, the Stereo chooser, Width, Mono, Bass Mono and 120 Hz, and the Output side with Gain, Balance, Mute and DC.',
      hotspots: [
        {
          id: 'phase',
          x: 34,
          y: 114,
          w: 140,
          h: 34,
          name: 'Ø L · Ø R',
          does: 'Inverts the phase of the left or right channel. Both on flips the whole track.',
          start: 'Flip a layer that thins out when added to another.',
        },
        {
          id: 'channel',
          x: 34,
          y: 154,
          w: 140,
          h: 34,
          name: 'Stereo',
          does: 'The Channel Mode: Left or Right plays just that side on both outputs.',
          start: 'Left or Right for a stereo file with different parts on each side.',
        },
        {
          id: 'width',
          x: 56,
          y: 198,
          w: 104,
          h: 132,
          name: 'Width',
          does: 'Stereo width: 0% is mono, 100% unchanged, more is wider. Its context menu switches to Mid/Side.',
          start: 'Under 100% on pads that crowd the centre; rarely above 120%.',
        },
        {
          id: 'mono',
          x: 34,
          y: 334,
          w: 140,
          h: 34,
          name: 'Mono',
          does: 'Sums the input to mono.',
          start: 'On, last on the Main track, to check the mix in mono.',
        },
        {
          id: 'bassmono',
          x: 34,
          y: 386,
          w: 140,
          h: 34,
          name: 'Bass Mono',
          does: 'Makes everything below the frequency mono, so the low end stays solid.',
        },
        {
          id: 'bassfreq',
          x: 34,
          y: 424,
          w: 142,
          h: 34,
          name: '120 Hz · Audition',
          does: 'The Bass Mono frequency, 50 to 500 Hz. The headphone button plays only the lows.',
          start: '100 to 150 Hz.',
        },
        {
          id: 'gain',
          x: 222,
          y: 128,
          w: 96,
          h: 128,
          name: 'Gain',
          does: 'Level, from silence to +35 dB. Automate it for fades and keep the fader for the mix.',
        },
        {
          id: 'balance',
          x: 222,
          y: 278,
          w: 96,
          h: 124,
          name: 'Balance',
          does: 'Pans the signal left or right.',
        },
        {
          id: 'mute',
          x: 204,
          y: 420,
          w: 80,
          h: 38,
          name: 'Mute',
          does: 'Silences the signal at this point in the chain, e.g. to cut a delay’s input but keep its tail.',
        },
        {
          id: 'dc',
          x: 286,
          y: 420,
          w: 50,
          h: 38,
          name: 'DC',
          does: 'Filters out DC offset and sub-audible lows. Matters before compressors or waveshapers.',
        },
      ],
    },
  ],
  guide: {
    useFor: 'Level, width and phase fixes anywhere in a chain, and mono checks on the Main track.',
    goodOn: ['Every track', 'Main track', 'Bass and kick', 'Wide pads'],
    startHere: [
      'Bass Mono on at 100 to 150 Hz on wide synths and the Main track.',
      'Utility last on the Main track with Mono on, to check the mix.',
      'Gain automation for fades, leaving the track fader for balance.',
      'Width 0% on a bass for a solid, centred low end.',
    ],
    watchOut: 'Width above 100% can fall apart in mono. Check with Mono on after widening.',
    pairsWith: ['EQ Eight', 'Spectrum', 'Compressor', 'Saturator'],
  },
  tryThis: [
    'Put Utility on the Main track and switch Mono on: anything that disappears or thins out has a phase problem.',
    'On a kick layered with another kick, switch on both Ø L and Ø R: if the low end gets fuller, keep it flipped.',
    'Turn on Bass Mono and its headphone button: you hear only the lows below the frequency, now in mono.',
  ],
  menus: [
    {
      id: 'channel',
      title: 'Channel Mode',
      where: 'Chooser under Ø L and Ø R',
      columns: ['Mode', 'What it does'],
      groups: [
        {
          rows: [
            {
              term: 'Stereo',
              text: 'Both channels as they are; **Width** works only in this mode.',
            },
            { term: 'Left', text: 'The left channel on both outputs.' },
            { term: 'Right', text: 'The right channel on both outputs.' },
          ],
        },
      ],
    },
    {
      id: 'width',
      title: 'Width control',
      where: 'Width knob context menu',
      columns: ['Control', 'What it does'],
      groups: [
        {
          rows: [
            {
              term: 'Width',
              text: '**Width** from 0%, mono, to above 100%, wider than the input.',
            },
            { term: 'Mid/Side', text: 'From 100M, mono, to 100S, only the side signal.' },
          ],
        },
      ],
    },
  ],
  mistakes: [
    'Widening everything with Width: a wide mix can collapse in mono. Keep bass and kick narrow.',
    'Choosing Left or Right and wondering why Width does nothing: it is disabled in those modes.',
  ],
};
