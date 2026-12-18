/**
 * @file src/content/devices/limiter.ts
 * @author Asifur Rahman
 * @description The device guide for Limiter: hotspots on the owner's screenshot of Limiter in Live
 * 12, with text checked against the Live 12 manual, section 30.24.
 */

import type { DeviceGuide } from './types';

export const LIMITER: DeviceGuide = {
  slug: 'limiter',
  name: 'Limiter',
  kind: 'audio effect',
  family: 'Dynamics',
  edition: 'Standard',
  what: 'A compressor with an infinite ratio: nothing gets past its ceiling. It goes last on the Main track to stop clipping, and can make a mix louder.',
  note: 'compression',
  manualSection: '30.24',
  manualUrl: 'https://www.ableton.com/en/live-manual/12/live-audio-effect-reference/#limiter',
  images: [
    {
      id: 'limiter/device',
      label: 'Device',
      alt: 'Limiter in Live 12: Input with Maximize and Release with Auto on the left, the Ceiling and GR meters with Link in the middle, and Lookahead, Mode and Routing on the right.',
      hotspots: [
        {
          id: 'input',
          x: 82,
          y: 92,
          w: 116,
          h: 116,
          name: 'Input',
          does: 'Boosts or cuts the level going into the limiter. With Maximize on, it becomes the Output target.',
        },
        {
          id: 'maximize',
          x: 70,
          y: 214,
          w: 140,
          h: 36,
          name: 'Maximize',
          does: 'Turns Ceiling into Threshold: lowering it limits harder and raises the output by the same amount.',
          start: 'Use it for loudness with one control; leave it off for plain protection.',
        },
        {
          id: 'release',
          x: 82,
          y: 316,
          w: 116,
          h: 116,
          name: 'Release',
          does: 'How fast limiting stops after the level drops. Fast is louder and punchier; slow is smoother.',
          start: 'Around 100 ms, then watch GR recover between hits.',
        },
        {
          id: 'auto',
          x: 70,
          y: 436,
          w: 140,
          h: 36,
          name: 'Auto',
          does: 'Auto release: adjusts the release time to the audio as it plays. Release is greyed out.',
        },
        {
          id: 'ceiling',
          x: 226,
          y: 94,
          w: 184,
          h: 370,
          name: 'Ceiling',
          does: 'The highest level the limiter lets out. Drag the arrow down the scale to lower it.',
          start: '-0.3 to -1 dB on the Main track.',
        },
        {
          id: 'gr',
          x: 440,
          y: 94,
          w: 118,
          h: 330,
          name: 'GR',
          does: 'Gain reduction: how much the limiter is turning the sound down right now.',
          start: 'A few dB on the loudest peaks is safe; more starts to flatten the mix.',
        },
        {
          id: 'link',
          x: 414,
          y: 428,
          w: 146,
          h: 38,
          name: 'Link',
          does: 'How much the two channels share their gain reduction. 100% keeps the stereo image steady.',
          start: '100% for mixes; lower only for a deliberate stereo wobble.',
        },
        {
          id: 'lookahead',
          x: 582,
          y: 90,
          w: 144,
          h: 130,
          name: 'Lookahead',
          does: 'How early it sees peaks: 1.5, 3 or 6 ms. Longer catches fast peaks but adds latency.',
          start: '3 ms; try 6 ms if bass distorts.',
        },
        {
          id: 'mode',
          x: 580,
          y: 236,
          w: 144,
          h: 144,
          name: 'Mode',
          does: 'Ceiling mode: Standard, Soft Clip for a little colour, or True Peak against inter-sample peaks.',
          start: 'True Peak on a master you will export.',
        },
        {
          id: 'routing',
          x: 580,
          y: 406,
          w: 144,
          h: 68,
          name: 'Routing',
          does: 'L/R limits left and right channels; M/S limits mid and side, which keeps the stereo image better.',
        },
      ],
    },
  ],
  guide: {
    useFor:
      'The last device on the Main track, to stop clipping and add the final bit of loudness.',
    goodOn: ['The Main track', 'Mastering', 'Stems before export'],
    startHere: [
      'Last device on the Main track, Ceiling -0.3 dB, Mode True Peak.',
      'Lookahead 3 ms, Release Auto, Link 100%, Routing L/R.',
      'For loudness: Maximize on, then lower Threshold until GR shows 2 to 3 dB on peaks.',
    ],
    watchOut:
      'Devices after Limiter can add gain again. Keep it last, and keep the Main fader below 0 dB.',
    pairsWith: ['Glue Compressor', 'EQ Eight', 'Utility'],
  },
  tryThis: [
    'On a full loop, switch Maximize on and slowly lower Threshold: it gets louder, then the drums start to lose their punch.',
    'With heavy limiting, set Release short then long: short sounds louder and grainier, long sounds smoother and flatter.',
    'Switch Mode from Standard to Soft Clip on a loud drum loop: the hits get a touch of grit.',
  ],
  menus: [
    {
      id: 'mode',
      title: 'Mode',
      where: 'Mode buttons, right side',
      columns: ['Mode', 'What it does'],
      groups: [
        {
          rows: [
            { term: 'Standard', text: 'The default: plain limiting at the **Ceiling**.' },
            {
              term: 'Soft Clip',
              text: 'Soft-clips near the **Ceiling** for colour and punch; an LED flashes when it clips.',
            },
            { term: 'True Peak', text: 'Also stops inter-sample peaks between the samples.' },
          ],
        },
      ],
    },
    {
      id: 'routing',
      title: 'Routing',
      where: 'Routing buttons, bottom right',
      columns: ['Mode', 'What it does'],
      groups: [
        {
          rows: [
            {
              term: 'L/R',
              text: 'Left and right are limited separately: more limiting, some stereo shift.',
            },
            {
              term: 'M/S',
              text: 'Mid and side are limited: keeps the stereo image, with more latency.',
            },
          ],
        },
      ],
    },
    {
      id: 'lookahead',
      title: 'Lookahead',
      where: 'Lookahead knob, top right',
      columns: ['Setting', 'What it does'],
      groups: [
        {
          rows: [
            {
              term: '1.5 ms',
              text: 'Allows the most limiting but can distort, especially on bass.',
            },
            { term: '3 ms', text: 'The middle setting.' },
            { term: '6 ms', text: 'Catches very fast peaks best; adds the most latency.' },
          ],
        },
      ],
    },
  ],
  mistakes: [
    'Putting another effect after Limiter on the Main track, which can push the level over 0 dB again.',
    'Using it to fix a quiet mix: heavy limiting flattens the dynamics, and you cannot undo that later.',
  ],
};
