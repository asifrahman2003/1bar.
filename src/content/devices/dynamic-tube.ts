/**
 * @file src/content/devices/dynamic-tube.ts
 * @author Asifur Rahman
 * @description The device guide for Dynamic Tube: hotspots on the owner's screenshot of Dynamic Tube
 * in Live 12, with text checked against the Live 12 manual, section 30.13.
 */

import type { DeviceGuide } from './types';

export const DYNAMIC_TUBE: DeviceGuide = {
  slug: 'dynamic-tube',
  name: 'Dynamic Tube',
  kind: 'audio effect',
  family: 'Distortion and colour',
  edition: 'Standard',
  what: 'Tube saturation with three tube models and an envelope follower, so the distortion can change with how loud the input is.',
  manualSection: '30.13',
  manualUrl: 'https://www.ableton.com/en/live-manual/12/live-audio-effect-reference/#dynamic-tube',
  images: [
    {
      id: 'dynamic-tube/device',
      label: 'Device',
      alt: 'Dynamic Tube in Live 12: Dry/Wet and Output on the left, a curve display with A, B and C tube buttons, Drive, Tone and Bias below, and Envelope, Attack and Release on the right.',
      hotspots: [
        {
          id: 'drywet',
          x: 60,
          y: 64,
          w: 94,
          h: 114,
          name: 'Dry/Wet',
          does: 'The mix of clean and tube signal.',
        },
        {
          id: 'output',
          x: 60,
          y: 182,
          w: 94,
          h: 124,
          name: 'Output',
          does: 'Cuts or boosts the final level.',
          start: 'Lower it as Drive goes up to keep the level even.',
        },
        {
          id: 'display',
          x: 170,
          y: 68,
          w: 196,
          h: 168,
          name: 'Display',
          does: 'Shows the tube’s curve and level meters, so you can see how hard it is driven.',
          kind: 'section',
        },
        {
          id: 'tube',
          x: 204,
          y: 260,
          w: 128,
          h: 40,
          name: 'A · B · C',
          does: 'The tube model: A only distorts above a threshold, C distorts all the time, B is between.',
          start: 'A for clean sounds that bite on peaks; C for constant grit.',
        },
        {
          id: 'drive',
          x: 58,
          y: 314,
          w: 98,
          h: 132,
          name: 'Drive',
          does: 'How much signal reaches the tube. More Drive, dirtier sound.',
        },
        {
          id: 'tone',
          x: 182,
          y: 314,
          w: 72,
          h: 132,
          name: 'Tone',
          does: 'Moves the distortion up into the highs or down through the mids.',
        },
        {
          id: 'bias',
          x: 282,
          y: 314,
          w: 76,
          h: 136,
          name: 'Bias',
          does: 'How hard the tube works. Very high Bias makes the sound break apart.',
          start: 'Raise it slowly from 0% until it starts to colour.',
        },
        {
          id: 'envelope',
          x: 388,
          y: 66,
          w: 114,
          h: 128,
          name: 'Envelope',
          does: 'Lets the input level move Bias. Positive makes loud parts dirtier; negative makes them cleaner.',
        },
        {
          id: 'attack',
          x: 392,
          y: 204,
          w: 106,
          h: 128,
          name: 'Attack',
          does: 'How fast the envelope reacts to the level rising. No effect when Envelope is 0.',
        },
        {
          id: 'release',
          x: 392,
          y: 334,
          w: 106,
          h: 116,
          name: 'Release',
          does: 'How fast the envelope lets go when the level falls.',
        },
      ],
    },
  ],
  guide: {
    useFor: 'Tube warmth that reacts to dynamics, from subtle glow to breaking-up distortion.',
    goodOn: ['Drums', 'Basses', 'Vocals', 'Electric piano'],
    startHere: [
      'Tube A, Drive 3 to 6 dB, Bias low: clean, with harmonics on the loudest hits.',
      'Tube C with some Bias for grit on everything.',
      'Envelope positive with a short Attack so drum hits get dirtier than their tails.',
    ],
    watchOut:
      'Attack and Release do nothing while Envelope is at 0. Set Envelope first, then shape its timing.',
    pairsWith: ['EQ Eight', 'Compressor', 'Saturator'],
  },
  tryThis: [
    'On a drum loop pick tube A and raise Drive: quiet parts stay clean while the loudest hits get bright harmonics.',
    'Switch to tube C at the same settings: now everything is distorted, even the quiet tails.',
    'Set Envelope to a negative value: the loud hits clean up and the quiet parts get dirtier, like an expander.',
  ],
  menus: [
    {
      id: 'tube',
      title: 'Tube',
      where: 'Buttons under the display',
      columns: ['Tube', 'What it does'],
      groups: [
        {
          rows: [
            { term: 'A', text: 'Clean at low **Bias**; bright harmonics above a threshold.' },
            { term: 'B', text: 'Between A and C.' },
            { term: 'C', text: 'A poor tube amp that distorts all the time.' },
          ],
        },
      ],
    },
  ],
  mistakes: [
    'Turning Bias all the way up for “more tube”: at extreme values the signal falls apart.',
  ],
};
