/**
 * @file src/content/devices/align-delay.ts
 * @author Asifur Rahman
 * @description The device guide for Align Delay: hotspots on the Live 12 Reference Manual's figure
 * of Align Delay, with text checked against the Live 12 manual, section 34.2.1.
 */

import type { DeviceGuide } from './types';

export const ALIGN_DELAY: DeviceGuide = {
  slug: 'align-delay',
  name: 'Align Delay',
  kind: 'audio effect',
  family: 'Utility and analysis',
  edition: 'Standard',
  what: 'A utility that delays the left and right channels by exact amounts, in milliseconds, samples or distance, to line sounds up in time.',
  manualSection: '34.2',
  manualUrl: 'https://www.ableton.com/en/live-manual/12/max-for-live-devices/#align-delay',
  images: [
    {
      id: 'align-delay/device',
      label: 'Device',
      alt: 'Align Delay in Live 12: a display showing the Left and Right delay and the sample rate, the Delay Mode chooser set to Distance, L and R sliders with a link button and a unit switch, and a temperature slider with a °C switch.',
      source: 'manual',
      hotspots: [
        {
          id: 'display',
          x: 8,
          y: 42,
          w: 208,
          h: 146,
          name: 'Display',
          does: 'Shows the delay on the left and right channels, and the sample rate.',
          kind: 'section',
        },
        {
          id: 'delaymode',
          x: 8,
          y: 196,
          w: 208,
          h: 56,
          name: 'Delay Mode',
          does: 'Sets the delay in time, samples or distance.',
          start: 'Samples for latency fixes; Distance for speakers in a room.',
        },
        {
          id: 'link',
          x: 28,
          y: 266,
          w: 44,
          h: 34,
          name: 'Link L/R',
          does: 'Makes the left setting drive both channels; the R slider greys out.',
        },
        {
          id: 'left',
          x: 74,
          y: 254,
          w: 100,
          h: 30,
          name: 'L',
          does: 'Delay for the left channel.',
        },
        {
          id: 'right',
          x: 74,
          y: 284,
          w: 100,
          h: 30,
          name: 'R',
          does: 'Delay for the right channel.',
          start: 'A few milliseconds more than L makes a subtle stereo widening.',
        },
        {
          id: 'unit',
          x: 174,
          y: 266,
          w: 44,
          h: 34,
          name: 'm',
          does: 'In Distance mode, switches between metres and feet.',
        },
        {
          id: 'temp',
          x: 74,
          y: 330,
          w: 100,
          h: 32,
          name: 'Temperature',
          does: 'In Distance mode, the room’s temperature, since sound travels faster in warm air.',
        },
        {
          id: 'celsius',
          x: 174,
          y: 328,
          w: 46,
          h: 36,
          name: '°C',
          does: 'Switches the temperature between Celsius and Fahrenheit.',
        },
      ],
    },
  ],
  guide: {
    useFor:
      'Fixing timing between parts: a late hardware return, two mics at different distances, or speakers set apart in a room.',
    goodOn: [
      'Hardware returns',
      'Multi-mic recordings',
      'PA and speaker setups',
      'Stereo widening',
    ],
    startHere: [
      'Delay Mode Samples, Link L/R on, then nudge until the late part lines up.',
      'Delay Mode Time, L at 0 ms and R at 10 ms, for a wider stereo image.',
      'Delay Mode Distance with the room temperature set, for speakers at different distances.',
    ],
    watchOut:
      'Offsetting left and right makes the sound phasey or thin in mono. Check the result with Utility’s Mono switch.',
    pairsWith: ['Utility', 'External Audio Effect', 'External Instrument'],
  },
  tryThis: [
    'On a mono vocal, set L to 0 ms and R to 15 ms in Time mode: it spreads wider, but sounds hollow in mono.',
    'Duplicate a drum track, add Align Delay with 100 samples on the copy: you hear flamming and comb-filter colour.',
  ],
  menus: [
    {
      id: 'mode',
      title: 'Delay Mode',
      where: 'Delay Mode chooser',
      columns: ['Mode', 'What it does'],
      groups: [
        {
          rows: [
            {
              term: 'Time',
              text: 'Delay in milliseconds, for syncing with video gear or widening.',
            },
            {
              term: 'Samples',
              text: 'Delay in samples, to make up for latency from other devices.',
            },
            { term: 'Distance', text: 'Delay in metres or feet, for speakers placed apart.' },
          ],
        },
      ],
    },
  ],
  mistakes: ['Widening with a delay and never checking mono: parts of the sound can cancel out.'],
};
