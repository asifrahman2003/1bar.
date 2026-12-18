/**
 * @file src/content/devices/external-instrument.ts
 * @author Asifur Rahman
 * @description The device guide for External Instrument: hotspots on the Live 12 Reference Manual's
 * figure of External Instrument, with text checked against the Live 12 manual, section 32.6.
 */

import type { DeviceGuide } from './types';

export const EXTERNAL_INSTRUMENT: DeviceGuide = {
  slug: 'external-instrument',
  name: 'External Instrument',
  kind: 'instrument',
  family: 'Utility and analysis',
  edition: 'Standard',
  what: 'Not a sound source itself: it sends a MIDI track’s notes to a hardware synth or a multitimbral plug-in, and brings its audio back to the same track.',
  manualSection: '32.6',
  manualUrl:
    'https://www.ableton.com/en/live-manual/12/live-instrument-reference/#external-instrument',
  images: [
    {
      id: 'external-instrument/device',
      label: 'Device',
      alt: 'External Instrument in Live 12: two MIDI To choosers set to a hardware synth and Ch. 8, an Audio From chooser with a Peak meter, a Gain knob, and Hardware Latency with an ms switch.',
      source: 'manual',
      hotspots: [
        {
          id: 'midito',
          x: 8,
          y: 40,
          w: 270,
          h: 92,
          name: 'MIDI To',
          does: 'Top: the MIDI port or the track with a multitimbral plug-in. Bottom: the MIDI channel.',
          start: 'Pick your synth’s MIDI port, then the channel it listens on.',
        },
        {
          id: 'audiofrom',
          x: 8,
          y: 158,
          w: 178,
          h: 56,
          name: 'Audio From',
          does: 'The interface inputs your synth is plugged into, or a plug-in’s extra outputs.',
        },
        {
          id: 'peak',
          x: 8,
          y: 214,
          w: 166,
          h: 34,
          name: 'Peak',
          does: 'The highest level coming back so far. Click to reset it.',
        },
        {
          id: 'gain',
          x: 190,
          y: 158,
          w: 88,
          h: 100,
          name: 'Gain',
          does: 'Level of the audio coming back. Set it so it never clips.',
        },
        {
          id: 'latency',
          x: 8,
          y: 310,
          w: 188,
          h: 60,
          name: 'Hardware Latency',
          does: 'Makes up for the hardware’s delay, in ms or samples. Disabled for routing inside Live.',
          start: 'ms for analog connections, samples for digital ones.',
        },
      ],
    },
  ],
  guide: {
    useFor:
      'Playing and sequencing a hardware synth or drum machine from a Live MIDI track, and hearing it on that same track.',
    goodOn: ['Hardware synths', 'Drum machines', 'Multitimbral plug-ins', 'Grooveboxes'],
    startHere: [
      'MIDI To your synth’s port and channel, Audio From the inputs it is wired to.',
      'Gain at 0 dB, then set the synth’s own volume so the Peak stays well below clipping.',
      'Hardware Latency in ms for analog audio cables, then fine-tune in samples.',
    ],
    watchOut:
      'Live can’t detect a hardware synth’s delay. Set Hardware Latency, or the synth plays late against your other tracks.',
    pairsWith: ['External Audio Effect', 'Align Delay', 'Utility'],
  },
  tryThis: [
    'Load External Instrument on a MIDI track, set MIDI To and Audio From, and play your keyboard: you hear the hardware synth through Live.',
    'Play a short synth hit on every beat against a Live kick, then adjust Hardware Latency: when it is right, the two stop flamming.',
  ],
  menus: [
    {
      id: 'latency-unit',
      title: 'Hardware Latency unit',
      where: 'Switch next to Hardware Latency',
      columns: ['Unit', 'What it does'],
      groups: [
        {
          rows: [
            {
              term: 'ms',
              text: 'Keeps the same time when the sample rate changes; best for analog.',
            },
            { term: 'Samples', text: 'Keeps the same sample count; best for digital connections.' },
          ],
        },
      ],
    },
  ],
  mistakes: [
    'Setting latency in samples for analog gear, then changing the sample rate: the timing shifts. Switch to ms first.',
    'Expecting to hear the plug-in’s main outputs here: they play on the plug-in’s own track.',
  ],
};
