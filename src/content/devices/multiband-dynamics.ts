/**
 * @file src/content/devices/multiband-dynamics.ts
 * @author Asifur Rahman
 * @description The device guide for Multiband Dynamics: hotspots on the owner's screenshot of
 * Multiband Dynamics in Live 12, with text checked against the Live 12 manual, section 30.26.
 */

import type { DeviceGuide } from './types';

export const MULTIBAND_DYNAMICS: DeviceGuide = {
  slug: 'multiband-dynamics',
  name: 'Multiband Dynamics',
  kind: 'audio effect',
  family: 'Dynamics',
  edition: 'Standard',
  what: 'Splits the sound into up to three frequency bands and compresses or expands each one on its own, above and below two thresholds per band.',
  manualSection: '30.26',
  manualUrl:
    'https://www.ableton.com/en/live-manual/12/live-audio-effect-reference/#multiband-dynamics',
  images: [
    {
      id: 'multiband-dynamics/device',
      label: 'Device',
      alt: 'Multiband Dynamics in Live 12: High, Mid and Low band rows with Split Freq, solo and Input controls, a display of Below and Above blocks per band, threshold, ratio and Att/Rel columns, per-band Output knobs, and global Output, Time and Amount.',
      hotspots: [
        {
          id: 'sc-fold',
          x: 36,
          y: 80,
          w: 36,
          h: 72,
          name: 'Sidechain (unfold · listen)',
          does: 'The triangle unfolds the external sidechain controls. The headphones let you hear only the sidechain input.',
        },
        {
          id: 'high',
          x: 90,
          y: 126,
          w: 114,
          h: 70,
          name: 'High · Split Freq',
          does: 'Switches the high band on. The slider below sets where it starts.',
          start: 'Around 5 kHz, high band only, for de-essing.',
        },
        {
          id: 'mid',
          x: 110,
          y: 244,
          w: 74,
          h: 40,
          name: 'Mid',
          does: 'The middle band: everything between the Low and High split points. With both off, it is the whole signal.',
        },
        {
          id: 'low',
          x: 90,
          y: 334,
          w: 114,
          h: 70,
          name: 'Low · Split Freq',
          does: 'Switches the low band on. The slider below sets where it ends.',
          start: '120 Hz keeps the kick and bass in their own band.',
        },
        {
          id: 'band-buttons',
          x: 206,
          y: 126,
          w: 44,
          h: 278,
          name: 'Activator · S',
          does: 'Each band’s on switch and solo. Off bypasses that band’s processing; solo mutes the others.',
          start: 'Solo a band while you set it, so you hear what you change.',
        },
        {
          id: 'input',
          x: 260,
          y: 82,
          w: 96,
          h: 336,
          name: 'Input',
          does: 'Each band’s level before the dynamics.',
        },
        {
          id: 'soft-knee',
          x: 90,
          y: 430,
          w: 160,
          h: 36,
          name: 'Soft Knee',
          does: 'Compression or expansion starts gradually as the level nears a threshold.',
        },
        {
          id: 'rms',
          x: 260,
          y: 430,
          w: 96,
          h: 36,
          name: 'RMS',
          does: 'Switches between Peak, which reacts to short peaks, and RMS, which reacts to the level over time.',
        },
        {
          id: 'below',
          x: 376,
          y: 86,
          w: 112,
          h: 322,
          name: 'Below',
          does: 'Each band’s lower threshold and ratio, typed in as numbers.',
        },
        {
          id: 'below-blocks',
          x: 494,
          y: 98,
          w: 120,
          h: 334,
          name: 'Below blocks (display)',
          does: 'The level under each Below threshold. Drag an edge for the threshold; drag inside up or down for the ratio.',
          start: 'Drag down to push quiet noise down; up to lift quiet detail.',
        },
        {
          id: 'meters',
          x: 616,
          y: 98,
          w: 218,
          h: 334,
          name: 'Meters',
          does: 'Large bars show each band’s output, small bars its input, on the dB scale along the bottom.',
        },
        {
          id: 'above-blocks',
          x: 836,
          y: 98,
          w: 120,
          h: 334,
          name: 'Above blocks (display)',
          does: 'The level over each Above threshold. Drag down to compress loud parts; up to expand them.',
          start: 'Drag down for ordinary compression of one band.',
        },
        {
          id: 'above',
          x: 966,
          y: 86,
          w: 108,
          h: 322,
          name: 'Above',
          does: 'Each band’s upper threshold and ratio, typed in as numbers. A ratio over 1 compresses.',
        },
        {
          id: 'att-rel',
          x: 1094,
          y: 86,
          w: 124,
          h: 322,
          name: 'Att/Rel',
          does: 'Each band’s attack and release times.',
          start: 'Fast times for de-essing.',
        },
        {
          id: 'band-output',
          x: 1230,
          y: 82,
          w: 104,
          h: 336,
          name: 'Output',
          does: 'Each band’s level after the dynamics.',
        },
        {
          id: 'output',
          x: 1350,
          y: 82,
          w: 100,
          h: 126,
          name: 'Output (global)',
          does: 'The level of the whole device.',
        },
        {
          id: 'time',
          x: 1350,
          y: 220,
          w: 100,
          h: 126,
          name: 'Time',
          does: 'Scales every attack and release together, keeping their balance.',
        },
        {
          id: 'amount',
          x: 1350,
          y: 352,
          w: 100,
          h: 116,
          name: 'Amount',
          does: 'How much of all the compression and expansion is applied. At 0%, nothing happens.',
          start: 'Pull it back after setting up to dial the whole effect in.',
        },
      ],
    },
  ],
  guide: {
    useFor:
      'Taming one frequency range only when it gets loud: harsh S sounds, a boomy bass note, or a mix that needs gentle multiband control.',
    goodOn: ['Vocals (de-essing)', 'Bass', 'Full mixes', 'Over-squashed loops'],
    startHere: [
      'De-essing: only High on, Split Freq around 5 kHz, compress the Above block with fast Att/Rel.',
      'Multiband compression: use only the Above blocks, ratios above 1, then trim with Amount.',
      'Solo each band while you set its threshold, then un-solo and compare.',
    ],
    watchOut:
      'Upward expansion on the Above blocks can make transients very loud. Turn Input down first for headroom.',
    pairsWith: ['EQ Eight', 'Compressor', 'Limiter'],
  },
  tryThis: [
    'On a vocal, switch on only High at 5 kHz, solo it and drag its Above block down: the S sounds get quieter, the rest stays.',
    'On a drum loop, drag the Low band’s Below block down: the quiet low rumble between kicks drops away.',
    'Turn Amount from 100% to 0% and back: you hear exactly what the device is doing.',
  ],
  menus: [
    {
      id: 'processing',
      title: 'Processing',
      where: 'Display blocks, per band',
      columns: ['Drag', 'What it does'],
      groups: [
        {
          label: 'Above block (right)',
          rows: [
            { term: 'Drag down', text: 'Downward compression: loud parts get quieter.' },
            { term: 'Drag up', text: 'Upward expansion: loud parts get louder.' },
          ],
        },
        {
          label: 'Below block (left)',
          rows: [
            {
              term: 'Drag down',
              text: 'Downward expansion, like a gate: quiet parts get quieter.',
            },
            { term: 'Drag up', text: 'Upward compression: quiet parts get louder.' },
          ],
        },
      ],
    },
    {
      id: 'rms-peak',
      title: 'RMS/Peak',
      where: 'Bottom left, next to Soft Knee',
      columns: ['Mode', 'What it does'],
      groups: [
        {
          rows: [
            { term: 'Peak', text: 'Reacts to short peaks.' },
            {
              term: 'RMS',
              text: 'Reacts only when the level stays past a threshold a little longer.',
            },
          ],
        },
      ],
    },
  ],
  mistakes: [
    'Setting thresholds with all bands playing: solo each band so you hear what it does.',
    'Using it where a static EQ cut would do: it is for problems that come and go.',
  ],
};
