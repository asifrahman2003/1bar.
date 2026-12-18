/**
 * @file src/content/devices/chorus-ensemble.ts
 * @author Asifur Rahman
 * @description The device guide for Chorus-Ensemble: hotspots on the owner's screenshot of
 * Chorus-Ensemble in Live 12, with text checked against the Live 12 manual, section 30.8.
 */

import type { DeviceGuide } from './types';

export const CHORUS_ENSEMBLE: DeviceGuide = {
  slug: 'chorus-ensemble',
  name: 'Chorus-Ensemble',
  kind: 'audio effect',
  family: 'Modulation and space',
  edition: 'Standard',
  what: 'A classic chorus with a richer three-voice Ensemble mode and a Vibrato mode: from gentle thickening to flanging, vibrato and string-ensemble shimmer.',
  manualSection: '30.8',
  manualUrl:
    'https://www.ableton.com/en/live-manual/12/live-audio-effect-reference/#chorus-ensemble',
  images: [
    {
      id: 'chorus-ensemble/device',
      label: 'Device',
      alt: 'Chorus-Ensemble in Live 12: two waveforms in the display above the Chorus, Ensemble and Vibrato buttons, the high-pass, Width, Time and Taps controls, Rate, Amount and Feedback knobs, and Output, Warmth and Dry/Wet.',
      hotspots: [
        {
          id: 'display',
          x: 42,
          y: 70,
          w: 428,
          h: 130,
          name: 'Display',
          does: 'Shows the delay lines as waves. Drag up or down in it to change Rate.',
          kind: 'section',
        },
        {
          id: 'mode',
          x: 46,
          y: 205,
          w: 418,
          h: 40,
          name: 'Chorus · Ensemble · Vibrato',
          does: 'The mode: two delay lines, three for a thicker sound, or pitch wobble with no dry layer.',
          start: 'Chorus for gentle width; Ensemble on pads and strings.',
        },
        {
          id: 'hp',
          x: 50,
          y: 252,
          w: 98,
          h: 62,
          name: 'High-pass',
          does: 'Keeps the effect off everything below this frequency, 20 Hz to 2 kHz.',
          start: 'On at 100 to 200 Hz to keep the bass steady.',
        },
        {
          id: 'width',
          x: 166,
          y: 252,
          w: 84,
          h: 62,
          name: 'Width',
          does: 'Stereo width of the effect: 0% mono, 100% even, 200% twice as loud at the sides.',
        },
        {
          id: 'time',
          x: 276,
          y: 252,
          w: 94,
          h: 62,
          name: 'Time',
          does: 'Chorus mode’s delay: Auto scales with Amount; a fixed time gives a steadier chorus.',
          start: 'A fixed time on bass or guitar to avoid wobbly pitch.',
        },
        {
          id: 'taps',
          x: 388,
          y: 252,
          w: 78,
          h: 64,
          name: 'Taps',
          does: 'One or two delay taps in Chorus mode. One sounds simpler and broader, like an old pedal.',
        },
        {
          id: 'rate',
          x: 60,
          y: 336,
          w: 104,
          h: 114,
          name: 'Rate',
          does: 'How fast the delays move. Higher is more dramatic; lower is gentle phasing.',
          start: 'Under 1 Hz for subtle; 1 to 1.8 Hz in Ensemble for surf guitar.',
        },
        {
          id: 'amount',
          x: 176,
          y: 336,
          w: 104,
          h: 114,
          name: 'Amount',
          does: 'How far the delay times swing: the depth of the effect.',
        },
        {
          id: 'feedback',
          x: 292,
          y: 336,
          w: 120,
          h: 114,
          name: 'Feedback',
          does: 'Feeds the output back in: more extreme and brighter. Off in Vibrato mode.',
        },
        {
          id: 'invert',
          x: 414,
          y: 372,
          w: 42,
          h: 38,
          name: 'Ø',
          does: 'Inverts the feedback for a hollow sound at high Feedback.',
        },
        {
          id: 'output',
          x: 494,
          y: 68,
          w: 100,
          h: 118,
          name: 'Output',
          does: 'Gain on the processed signal.',
        },
        {
          id: 'warmth',
          x: 488,
          y: 198,
          w: 114,
          h: 118,
          name: 'Warmth',
          does: 'Adds slight distortion and filtering for a warmer, crunchier sound.',
        },
        {
          id: 'drywet',
          x: 488,
          y: 336,
          w: 114,
          h: 114,
          name: 'Dry/Wet',
          does: 'The mix of clean and chorused signal. Off in Vibrato mode.',
          start: '30 to 50% on an insert; 100% on a return.',
        },
      ],
    },
  ],
  guide: {
    useFor: 'Width and movement: thickening chords and pads, and vibrato or flanging effects.',
    goodOn: ['Pads and chords', 'Electric piano', 'Guitars', 'Backing vocals', 'Synth leads'],
    startHere: [
      'Chorus, Rate 0.5 to 1 Hz, Amount 50%, Dry/Wet 50%.',
      'Ensemble at 1 to 1.8 Hz with Amount 100% on a dry guitar for a surf-rock sound.',
      'High-pass on around 150 Hz on anything with bass in it.',
      'Vibrato mode with a slow Rate for a gentle pitch wobble.',
    ],
    watchOut:
      'Chorus can make bass parts weak in mono. Use the high-pass, or keep chorus off the bass entirely.',
    pairsWith: ['Reverb', 'Delay', 'Utility', 'Auto Pan-Tremolo'],
  },
  tryThis: [
    'Put Chorus-Ensemble on a pad in Chorus mode at Dry/Wet 50%: the chords spread wider and start to shimmer.',
    'Switch to Ensemble: the shimmer gets thicker and smoother, like an old string machine.',
    'Raise Feedback above 90% and toggle Ø: you hear the sound turn hollow and metallic, like a flanger.',
  ],
  menus: [
    {
      id: 'mode',
      title: 'Mode',
      where: 'Mode buttons, in the display',
      columns: ['Mode', 'What it does'],
      groups: [
        {
          rows: [
            { term: 'Chorus', text: 'Two moving delay lines: a classic chorus.' },
            {
              term: 'Ensemble',
              text: 'Three delay lines, inspired by a ’70s pedal: richer and smoother.',
            },
            {
              term: 'Vibrato',
              text: 'Pitch wobble only, with **Offset**, and **Shape** from sine to triangle.',
            },
          ],
        },
      ],
    },
  ],
  mistakes: [
    'Leaving Dry/Wet below 100% on a return track: the dry signal is doubled up with the track.',
  ],
};
