/**
 * @file src/content/devices/filter-delay.ts
 * @author Asifur Rahman
 * @description The device guide for Filter Delay: hotspots on the Live 12 Reference Manual's figure
 * of Filter Delay, with text checked against the Live 12 manual, section 30.19.
 */

import type { DeviceGuide } from './types';

export const FILTER_DELAY: DeviceGuide = {
  slug: 'filter-delay',
  name: 'Filter Delay',
  kind: 'audio effect',
  family: 'Reverb and delay',
  edition: 'Standard',
  what: 'Three separate delays, on the left, both sides and the right, each with its own band-pass filter, time, feedback, pan and volume.',
  manualSection: '30.19',
  manualUrl: 'https://www.ableton.com/en/live-manual/12/live-audio-effect-reference/#filter-delay',
  images: [
    {
      id: 'filter-delay/device',
      label: 'Device',
      alt: 'Filter Delay in Live 12: three rows, one per delay, each with an input switch, filter On, frequency and width fields, an X-Y filter display, Delay Time buttons, and Feedback, Pan and Volume knobs, with an Out meter and Dry knob on the right.',
      source: 'manual',
      hotspots: [
        {
          id: 'input',
          x: 8,
          y: 44,
          w: 60,
          h: 264,
          name: 'Input · L · L+R · R',
          does: 'Switch each delay on or off. Delay 1 takes the left input, 2 both, 3 the right.',
          start: 'Start with only L+R on, then add the sides.',
          kind: 'section',
        },
        {
          id: 'filteron',
          x: 70,
          y: 70,
          w: 96,
          h: 30,
          name: 'Filter · On',
          does: 'Switches the filter before this delay on or off. Repeats pass back through it too.',
        },
        {
          id: 'freq',
          x: 70,
          y: 104,
          w: 96,
          h: 30,
          name: 'Frequency',
          does: 'The centre of the filter band, so only that part of the sound is delayed.',
          start: 'Around 1 kHz keeps the echoes out of the way of bass and vocal.',
        },
        {
          id: 'width',
          x: 70,
          y: 138,
          w: 96,
          h: 30,
          name: 'Width',
          does: 'How wide the filter band is. Narrower makes thin, telephone-like echoes.',
        },
        {
          id: 'xy',
          x: 172,
          y: 68,
          w: 202,
          h: 100,
          name: 'X-Y controller',
          does: 'Drag sideways to move the filter band, up and down to change its width.',
        },
        {
          id: 'delaytime',
          x: 378,
          y: 44,
          w: 204,
          h: 92,
          name: 'Delay Time',
          does: 'In sync, the numbers are sixteenth notes: 4 is one beat, 16 is one bar.',
          start: '3 on the left and 5 on the right for a wide, off-beat bounce.',
          kind: 'section',
        },
        {
          id: 'sync',
          x: 378,
          y: 138,
          w: 66,
          h: 30,
          name: 'Time',
          does: 'Switches this delay between tempo-synced steps and free time in milliseconds.',
        },
        {
          id: 'timefield',
          x: 480,
          y: 138,
          w: 102,
          h: 30,
          name: 'Delay Time field',
          does: 'Free time in milliseconds. In sync, it nudges the steps longer or shorter for a swing feel.',
        },
        {
          id: 'feedback',
          x: 590,
          y: 44,
          w: 92,
          h: 128,
          name: 'Feedback',
          does: 'How much of each delay feeds back for more repeats. High values can run away loudly.',
          start: '20 to 40% for a few clear repeats.',
        },
        {
          id: 'pan',
          x: 684,
          y: 44,
          w: 72,
          h: 128,
          name: 'Pan',
          does: 'Moves this delay’s output in the stereo field, overriding its input side.',
        },
        {
          id: 'volume',
          x: 758,
          y: 44,
          w: 76,
          h: 128,
          name: 'Volume',
          does: 'This delay’s level, up to +6 dB to make up for heavy filtering.',
        },
        {
          id: 'dry',
          x: 844,
          y: 268,
          w: 90,
          h: 104,
          name: 'Dry',
          does: 'Level of the unprocessed signal.',
          start: 'All the way down when Filter Delay sits on a return track.',
        },
      ],
    },
  ],
  guide: {
    useFor:
      'Echoes that sit out of the way: filtered, spread across left, centre and right, each with its own timing.',
    goodOn: ['Vocal throws', 'Plucks and stabs', 'Percussion', 'Return tracks'],
    startHere: [
      'L at 3 sixteenths, R at 5, L+R off, Feedback 30%, for a ping-pong feel.',
      'Filter frequency about 1 kHz with a narrow width for lo-fi, radio-like echoes.',
      'Dry fully down and Volumes at 0 dB when it sits on a return track.',
    ],
    watchOut:
      'Very high Feedback can build into a loud, runaway oscillation. Keep your monitor level low while you experiment.',
    pairsWith: ['Delay', 'Reverb', 'EQ Eight', 'Auto Filter'],
  },
  tryThis: [
    'Set the L delay to 3 and the R delay to 4 with Feedback at 40%: echoes bounce unevenly between the speakers.',
    'Drag the X-Y dot on one row slowly from left to right: its echoes move from dark and boomy to thin and bright.',
    'Raise Feedback on one row past 90% and lower it again: the repeats build into a howl, then die away.',
  ],
  menus: [
    {
      id: 'delay-time',
      title: 'Delay Time mode',
      where: 'Time switch, each delay line',
      columns: ['Mode', 'What it does'],
      groups: [
        {
          rows: [
            { term: 'Sync', text: 'Steps of sixteenth notes: 1, 2, 3, 4, 5, 6, 8 or 16.' },
            { term: 'Time', text: 'Free delay time in milliseconds.' },
          ],
        },
      ],
    },
  ],
  mistakes: [
    'Leaving Dry up on a return track: the dry sound is doubled and the track gets louder.',
    'Filtering hard and wondering where the echoes went: raise that row’s Volume to make up the level.',
  ],
};
