/**
 * @file src/content/devices/eq-eight.ts
 * @author Asifur Rahman
 * @description The device guide for EQ Eight: hotspots on the Live 12 Reference Manual's figure of
 * EQ Eight, with text checked against the Live 12 manual, section 30.15.
 */

import type { DeviceGuide } from './types';

export const EQ_EIGHT: DeviceGuide = {
  slug: 'eq-eight',
  name: 'EQ Eight',
  kind: 'audio effect',
  family: 'EQ and filters',
  edition: 'Standard',
  what: 'Live’s main EQ: up to eight filter bands, each a cut, shelf, bell or notch, drawn over a live spectrum of the sound.',
  note: 'eq-in-depth',
  manualSection: '30.15',
  manualUrl: 'https://www.ableton.com/en/live-manual/12/live-audio-effect-reference/#eq-eight',
  images: [
    {
      id: 'eq-eight/device',
      label: 'Device',
      alt: 'EQ Eight in Live 12: Freq, Gain and Q knobs on the left, a large display with the EQ curve and numbered band dots over the spectrum, eight band choosers below, and Mode, Edit, Adapt. Q, Scale and Gain on the right.',
      source: 'manual',
      hotspots: [
        {
          id: 'expand',
          x: 40,
          y: 8,
          w: 30,
          h: 26,
          name: 'Expand (title bar)',
          does: 'Moves the display up into Live’s main window, with knobs for all eight bands below it.',
          start: 'Use it for detailed work on a whole mix or a vocal.',
        },
        {
          id: 'freq',
          x: 8,
          y: 40,
          w: 92,
          h: 96,
          name: 'Freq',
          does: 'The selected band’s frequency. Click near a band’s number to select it.',
        },
        {
          id: 'gain',
          x: 8,
          y: 150,
          w: 92,
          h: 108,
          name: 'Gain',
          does: 'Boost or cut for the selected band. Low cut, notch and high cut have no gain.',
          start: 'Cut more than you boost; small boosts of 2 to 3 dB go a long way.',
        },
        {
          id: 'q',
          x: 8,
          y: 274,
          w: 92,
          h: 100,
          name: 'Q',
          does: 'How narrow or wide the selected band is. Higher Q is narrower.',
          start: 'Narrow for cutting a ringing note, wide for gentle tone changes.',
        },
        {
          id: 'display',
          x: 108,
          y: 40,
          w: 750,
          h: 266,
          name: 'Display',
          does: 'The EQ curve over the sound’s spectrum. Drag a dot sideways for frequency, up or down for gain.',
          start: 'Hold Alt (Win) or Option (Mac) while dragging a dot to change its Q.',
          kind: 'section',
        },
        {
          id: 'bands',
          x: 108,
          y: 310,
          w: 750,
          h: 66,
          name: 'Bands 1–8',
          does: 'One chooser and one on switch for each of the eight bands.',
          kind: 'section',
        },
        {
          id: 'type1',
          x: 114,
          y: 316,
          w: 80,
          h: 26,
          name: 'Filter type',
          does: 'Picks the band’s shape: low cut, low shelf, peak, notch, high shelf or high cut.',
          start: 'Band 1 as a low cut is the classic first move on most tracks.',
        },
        {
          id: 'on1',
          x: 126,
          y: 346,
          w: 56,
          h: 26,
          name: 'Band on',
          does: 'Switches the band on or off. Bands you are not using can stay off to save CPU.',
        },
        {
          id: 'audition',
          x: 866,
          y: 50,
          w: 42,
          h: 28,
          name: 'Audition',
          does: 'With it on, click and hold a band’s dot to hear only what that band does.',
          start: 'Use it with a narrow boost to find a harsh or muddy spot.',
        },
        {
          id: 'analyze',
          x: 912,
          y: 50,
          w: 48,
          h: 28,
          name: 'Analyze',
          does: 'Shows or hides the spectrum behind the curve.',
          start: 'Switch it off now and then and set the EQ by ear.',
        },
        {
          id: 'mode',
          x: 864,
          y: 84,
          w: 100,
          h: 50,
          name: 'Mode',
          does: 'Stereo uses one curve for both sides. L/R and M/S give each side its own curve.',
        },
        {
          id: 'edit',
          x: 864,
          y: 140,
          w: 100,
          h: 52,
          name: 'Edit',
          does: 'In L/R or M/S mode, picks which of the two curves you are editing.',
        },
        {
          id: 'adaptq',
          x: 864,
          y: 198,
          w: 100,
          h: 52,
          name: 'Adapt. Q',
          does: 'Makes a band narrower as you boost or cut more, like classic analog EQs.',
        },
        {
          id: 'scale',
          x: 864,
          y: 256,
          w: 100,
          h: 54,
          name: 'Scale',
          does: 'Scales the gain of every shelf and peak band at once.',
          start: 'Drop it below 100% to make a whole EQ move more subtle.',
        },
        {
          id: 'output',
          x: 864,
          y: 316,
          w: 100,
          h: 54,
          name: 'Gain (output)',
          does: 'The level after the EQ, to make up for your boosts and cuts.',
          start: 'Match the level with the device on and off.',
        },
      ],
    },
  ],
  guide: {
    useFor:
      'Any EQ job: cutting rumble and mud, taming harsh spots, carving room for other parts, and gentle tone shaping.',
    goodOn: ['Every track', 'Vocals', 'Bass and kick', 'Groups and the Main track'],
    startHere: [
      'Band 1 as a 48 dB low cut at about 100 Hz on pads, vocals and guitars.',
      'A narrow cut of 3 to 6 dB, Q around 4, on a boxy spot between 200 and 500 Hz.',
      'A high shelf of +2 dB at about 10 kHz for air on a vocal.',
    ],
    watchOut:
      'Boosts make a track louder, and louder sounds better. Set the output Gain so on and off match before you judge.',
    pairsWith: ['Compressor', 'Saturator', 'Utility', 'Spectrum'],
  },
  tryThis: [
    'Turn on Audition, set a band to Peak with high gain and high Q, then hold its dot and sweep: you hear each part of the sound alone.',
    'Set Mode to M/S, edit S and cut the lows below 150 Hz: the low end becomes mono and the mix feels tighter.',
    'Raise band 1’s low cut slowly on a pad: it thins out, and the bass beside it suddenly sounds clearer.',
  ],
  menus: [
    {
      id: 'filter',
      title: 'Filter type',
      where: 'Band chooser, under the display',
      columns: ['Type', 'What it does'],
      groups: [
        {
          label: 'Low end',
          rows: [
            {
              term: 'Low cut',
              variants: '48 · 12',
              text: 'Removes everything below **Freq**; 48 is steep, 12 gentle.',
            },
            { term: 'Low shelf', text: 'Boosts or cuts everything below **Freq**.' },
          ],
        },
        {
          label: 'Middle',
          rows: [
            { term: 'Peak', text: 'Boosts or cuts a range around **Freq**.' },
            { term: 'Notch', text: 'Cuts a very narrow range sharply.' },
          ],
        },
        {
          label: 'High end',
          rows: [
            { term: 'High shelf', text: 'Boosts or cuts everything above **Freq**.' },
            {
              term: 'High cut',
              variants: '12 · 48',
              text: 'Removes everything above **Freq**; 12 is gentle, 48 steep.',
            },
          ],
        },
      ],
    },
    {
      id: 'mode',
      title: 'Mode',
      where: 'Mode chooser, right side',
      columns: ['Mode', 'What it does'],
      groups: [
        {
          rows: [
            { term: 'Stereo', text: 'One curve filters both channels the same.' },
            {
              term: 'L/R',
              text: 'A separate curve for the left and right channels; **Edit** picks which.',
            },
            {
              term: 'M/S',
              text: 'A separate curve for the mid and the sides; **Edit** picks which.',
            },
          ],
        },
      ],
    },
  ],
  mistakes: [
    'Boosting to fix a sound when a cut elsewhere would do it: cuts keep headroom and sound more natural.',
    'Leaving a low cut on a kick or bass and losing the weight of the track.',
    'Trusting the spectrum over your ears: the picture shows energy, not what sounds good.',
  ],
};
