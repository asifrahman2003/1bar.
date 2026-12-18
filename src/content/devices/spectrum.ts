/**
 * @file src/content/devices/spectrum.ts
 * @author Asifur Rahman
 * @description The device guide for Spectrum: hotspots on the owner's screenshot of Spectrum in
 * Live 12, the device and its display moved to the main window, with text checked against the Live 12
 * manual, section 30.38.
 */

import type { DeviceGuide } from './types';

export const SPECTRUM: DeviceGuide = {
  slug: 'spectrum',
  name: 'Spectrum',
  kind: 'audio effect',
  family: 'Utility and analysis',
  edition: 'Standard',
  what: 'A frequency analyser: shows level against frequency in real time. It measures only and doesn’t change the sound.',
  manualSection: '30.38',
  manualUrl: 'https://www.ableton.com/en/live-manual/12/live-audio-effect-reference/#spectrum',
  images: [
    {
      id: 'spectrum/device',
      label: 'Device',
      alt: 'Spectrum in Live 12 with its display moved out: Block, Channel, Refresh, Avg, Graph, Scale X and the Auto range controls.',
      hotspots: [
        {
          id: 'location',
          x: 112,
          y: 786,
          w: 36,
          h: 36,
          name: 'Display location',
          does: 'Moves the display between the device and Live’s main window, as in the Expanded tab.',
        },
        {
          id: 'block',
          x: 78,
          y: 838,
          w: 280,
          h: 36,
          name: 'Block',
          does: 'Samples per measurement. Higher is more accurate but uses more CPU.',
          start: '8192 for a detailed view of the lows.',
        },
        {
          id: 'channel',
          x: 78,
          y: 904,
          w: 240,
          h: 36,
          name: 'Channel',
          does: 'Analyses the left, the right or both channels.',
        },
        {
          id: 'refresh',
          x: 78,
          y: 974,
          w: 226,
          h: 42,
          name: 'Refresh',
          does: 'How often it measures. Faster is more accurate but uses more CPU.',
        },
        {
          id: 'avg',
          x: 78,
          y: 1024,
          w: 226,
          h: 38,
          name: 'Avg',
          does: 'Blocks averaged per update. 1 catches short peaks; higher is smoother, closer to how you hear.',
        },
        {
          id: 'graph',
          x: 78,
          y: 1094,
          w: 282,
          h: 36,
          name: 'Graph · Line · Max',
          does: 'Line or separate bins, and Max shows the highest levels so far. Click the display to reset Max.',
        },
        {
          id: 'scalex',
          x: 78,
          y: 1136,
          w: 282,
          h: 36,
          name: 'Scale X',
          does: 'Lin, Log or ST frequency scale. ST labels the scale with note names.',
          start: 'Log for mixing; ST to find a note.',
        },
        {
          id: 'range',
          x: 78,
          y: 1178,
          w: 282,
          h: 40,
          name: 'Auto · Range',
          does: 'Auto scales the display to the level. Range lets you set the minimum and maximum yourself.',
        },
      ],
    },
    {
      id: 'spectrum/expanded',
      label: 'Expanded',
      alt: 'Spectrum’s display moved to Live’s main window: a wide grid with dB from -6 to -114 down the left and frequency from below 100 Hz to above 10 kHz across the top.',
      hotspots: [
        {
          id: 'graph',
          x: 80,
          y: 100,
          w: 3290,
          h: 652,
          name: 'Display',
          does: 'The spectrum. Point at it to read the level, frequency and note.',
          kind: 'section',
        },
        {
          id: 'db',
          x: 10,
          y: 78,
          w: 66,
          h: 668,
          name: 'dB scale',
          does: 'Level. With Range on, drag here: vertically to scroll, sideways to zoom.',
        },
        {
          id: 'freq',
          x: 80,
          y: 60,
          w: 3290,
          h: 38,
          name: 'Frequency scale',
          does: 'Frequency in hertz, or note names with Scale X on ST.',
        },
      ],
    },
  ],
  guide: {
    useFor:
      'Seeing where the energy in a sound sits, finding resonances, and comparing your mix with a reference.',
    goodOn: ['Main track', 'Kick and bass', 'Problem sounds', 'Reference tracks'],
    startHere: [
      'Block 8192, Channel L+R, Scale X Log, Auto on.',
      'Avg higher for a smooth, average picture; 1 to catch quick peaks.',
      'Scale X ST and point at a peak to read its note.',
    ],
    watchOut:
      'The display shows where the energy is, not whether it is a problem. Decide with your ears.',
    pairsWith: ['EQ Eight', 'Utility', 'Tuner'],
  },
  tryThis: [
    'Put Spectrum on a kick and point at the tallest low peak: you read the kick’s note and frequency.',
    'Switch Max on and play your whole song: the line shows the highest level each frequency reached.',
    'Double-click the display: it moves to the main window, big enough to read across the whole width.',
  ],
  menus: [
    {
      id: 'scale-x',
      title: 'Scale X',
      where: 'Scale X buttons, bottom left',
      columns: ['Scale', 'What it does'],
      groups: [
        {
          rows: [
            { term: 'Lin', text: 'Linear: good for detail in the highs.' },
            { term: 'Log', text: 'Logarithmic, labelled in hertz.' },
            { term: 'ST', text: 'The same scaling, labelled with note names.' },
          ],
        },
      ],
    },
    {
      id: 'graph',
      title: 'Graph',
      where: 'Graph button, above Scale X',
      columns: ['Setting', 'What it does'],
      groups: [
        {
          rows: [
            { term: 'Line', text: 'One smooth line.' },
            { term: 'Bins', text: 'Separate frequency bins, one bar each.' },
          ],
        },
      ],
    },
  ],
};
