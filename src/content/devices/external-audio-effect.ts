/**
 * @file src/content/devices/external-audio-effect.ts
 * @author Asifur Rahman
 * @description The device guide for External Audio Effect: hotspots on the Live 12 Reference
 * Manual's figure of the device, with text checked against the Live 12 manual, section 30.18.
 */

import type { DeviceGuide } from './types';

export const EXTERNAL_AUDIO_EFFECT: DeviceGuide = {
  slug: 'external-audio-effect',
  name: 'External Audio Effect',
  kind: 'audio effect',
  family: 'Utility and analysis',
  edition: 'Standard',
  what: 'Puts a hardware effect, like a pedal or rack unit, into a track’s device chain. It sends audio out of your interface and brings the processed sound back.',
  note: 'recording-sessions',
  manualSection: '30.18',
  manualUrl:
    'https://www.ableton.com/en/live-manual/12/live-audio-effect-reference/#external-audio-effect',
  images: [
    {
      id: 'external-audio-effect/device',
      label: 'Device',
      alt: 'External Audio Effect in Live 12: Audio To with a Peak meter and Gain knob, Audio From with a Peak meter and Gain knob, a Phase Invert button, Hardware Latency with an ms switch, and Dry/Wet.',
      source: 'manual',
      hotspots: [
        {
          id: 'audioto',
          x: 12,
          y: 46,
          w: 174,
          h: 54,
          name: 'Audio To',
          does: 'The interface outputs that feed your hardware effect.',
          start: 'Pick the output pair your pedal or rack unit is plugged into.',
        },
        {
          id: 'peakout',
          x: 12,
          y: 102,
          w: 146,
          h: 32,
          name: 'Peak',
          does: 'The highest level sent out so far. Click to reset it.',
        },
        {
          id: 'gainout',
          x: 194,
          y: 44,
          w: 92,
          h: 96,
          name: 'Gain (out)',
          does: 'Level going out to the hardware.',
          start: 'Set it so the hardware is driven well but never clips.',
        },
        {
          id: 'audiofrom',
          x: 12,
          y: 164,
          w: 174,
          h: 56,
          name: 'Audio From',
          does: 'The interface inputs that bring the processed sound back.',
        },
        {
          id: 'peakin',
          x: 12,
          y: 222,
          w: 146,
          h: 32,
          name: 'Peak',
          does: 'The highest level coming back so far. Click to reset it.',
        },
        {
          id: 'gainin',
          x: 194,
          y: 164,
          w: 92,
          h: 96,
          name: 'Gain (return)',
          does: 'Level of the returning sound. Keep it from clipping.',
        },
        {
          id: 'invert',
          x: 12,
          y: 258,
          w: 82,
          h: 52,
          name: 'Phase · Invert',
          does: 'Flips the phase of the returning signal.',
          start: 'Try it if the blend with the dry sound sounds thin.',
        },
        {
          id: 'latency',
          x: 12,
          y: 314,
          w: 182,
          h: 58,
          name: 'Hardware Latency',
          does: 'Delays compensation for the hardware’s round trip, in ms or samples.',
          start: 'ms for analog connections, samples for digital ones.',
        },
        {
          id: 'drywet',
          x: 194,
          y: 270,
          w: 92,
          h: 102,
          name: 'Dry/Wet',
          does: 'Balance between hardware and dry signal. Use 100% on a return track.',
        },
      ],
    },
  ],
  guide: {
    useFor:
      'Using real outboard gear, like guitar pedals, spring reverbs or compressors, as if it were a plug-in on the track.',
    goodOn: [
      'Hardware reverbs and delays',
      'Guitar pedals',
      'Outboard compressors',
      'Return tracks',
    ],
    startHere: [
      'Audio To 3/4, Audio From 3/4, both Gains at 0 dB, Dry/Wet 100%.',
      'Hardware Latency in ms for analog gear, then fine-tune in samples.',
      'Dry/Wet 100% when the device sits on a return track.',
    ],
    watchOut:
      'Live can’t detect hardware delay. Without Hardware Latency set, the returned sound is late against the rest of the mix.',
    pairsWith: ['Align Delay', 'Utility', 'External Instrument'],
  },
  tryThis: [
    'Route a drum loop to a hardware reverb and raise Dry/Wet from 0 to 100%: the room grows in.',
    'Blend at 50% and adjust Hardware Latency: when set right, the dry and returned hits stop flamming.',
    'Click Invert with Dry/Wet at 50%: if the sound gets fuller, the hardware flips the phase.',
  ],
  menus: [
    {
      id: 'latency-unit',
      title: 'Hardware Latency unit',
      where: 'Button next to Hardware Latency',
      columns: ['Unit', 'What it does'],
      groups: [
        {
          rows: [
            {
              term: 'ms',
              text: 'Keeps the same time when the sample rate changes; best for analog connections.',
            },
            { term: 'Samples', text: 'Keeps the same sample count; best for digital connections.' },
          ],
        },
      ],
    },
  ],
  mistakes: [
    'Changing the sample rate while latency is set in samples for analog gear: the timing drifts. Switch to ms first.',
    'Turning off Delay Compensation in the Options menu: the Hardware Latency slider stops working.',
  ],
};
