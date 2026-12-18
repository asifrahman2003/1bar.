/**
 * @file src/content/devices/cabinet.ts
 * @author Asifur Rahman
 * @description The device guide for Cabinet: hotspots on the Live 12 Reference Manual's figure of
 * Cabinet, with text checked against the Live 12 manual, section 30.6.
 */

import type { DeviceGuide } from './types';

export const CABINET: DeviceGuide = {
  slug: 'cabinet',
  name: 'Cabinet',
  kind: 'audio effect',
  family: 'Distortion and colour',
  edition: 'Standard',
  what: 'A modelled guitar speaker cabinet with a virtual microphone in front of it. It gives Amp, or any distorted sound, the boxed-in tone of a real speaker.',
  manualSection: '30.6',
  manualUrl: 'https://www.ableton.com/en/live-manual/12/live-audio-effect-reference/#cabinet',
  images: [
    {
      id: 'cabinet/device',
      label: 'Device',
      alt: 'Cabinet in Live 12: a Speaker chooser set to 4x10, a Microphone chooser set to Near On-Axis, a Condenser switch, an Output switch set to Mono and a Dry/Wet knob.',
      source: 'manual',
      hotspots: [
        {
          id: 'speaker',
          x: 12,
          y: 46,
          w: 168,
          h: 60,
          name: 'Speaker',
          does: 'The cabinet: how many speakers and their size in inches. 4x12 means four 12-inch speakers.',
          start: 'Bigger cabinets for weight; a single small speaker for a thin, boxy tone.',
        },
        {
          id: 'microphone',
          x: 12,
          y: 110,
          w: 168,
          h: 60,
          name: 'Microphone',
          does: 'Where the virtual mic sits: close and straight on, close and angled, or further back.',
          start: 'Near On-Axis for a bright, focused guitar.',
        },
        {
          id: 'mictype',
          x: 14,
          y: 172,
          w: 164,
          h: 30,
          name: 'Condenser',
          does: 'Switches the mic between Dynamic, grittier, and Condenser, more accurate.',
        },
        {
          id: 'output',
          x: 12,
          y: 208,
          w: 168,
          h: 60,
          name: 'Output · Mono',
          does: 'Mono or Dual (stereo) processing. Dual uses twice the CPU.',
        },
        {
          id: 'drywet',
          x: 48,
          y: 270,
          w: 96,
          h: 102,
          name: 'Dry/Wet',
          does: 'Balance between the cabinet sound and the dry signal.',
          start: '100% after Amp; lower to blend a little speaker colour into a synth.',
        },
      ],
    },
  ],
  guide: {
    useFor:
      'Making an amp or distortion sound like it comes out of a real guitar speaker, mic’d in a room.',
    goodOn: ['Guitars after Amp', 'Distorted basses', 'Gritty synth leads', 'Lo-fi drums'],
    startHere: [
      'Amp, then Cabinet with 4x12, Near On-Axis and Dynamic, for a classic rock tone.',
      'Microphone Far with Condenser for a looser, roomier sound.',
      'Dry/Wet around 40% on a synth lead for a hint of speaker colour.',
    ],
    watchOut:
      'A cabinet cuts lots of low and high end. Check bass and air on its own and in the mix.',
    pairsWith: ['Amp', 'Overdrive', 'Pedal', 'EQ Eight'],
  },
  tryThis: [
    'Put Amp then Cabinet on a guitar and switch Microphone from Near On-Axis to Near Off-Axis: the tone gets less bright and more resonant.',
    'Switch the mic from Dynamic to Condenser: the sound becomes cleaner and more detailed.',
    'Put Cabinet in an Audio Effect Rack, duplicate the chain with a different Microphone and blend the chains: two mics on one cabinet.',
  ],
  menus: [
    {
      id: 'microphone',
      title: 'Microphone position',
      where: 'Microphone chooser',
      columns: ['Position', 'What it does'],
      groups: [
        {
          rows: [
            { term: 'Near On-Axis', text: 'Close and straight on: bright and focused.' },
            { term: 'Near Off-Axis', text: 'Close and angled: more resonant, a bit less bright.' },
            { term: 'Far', text: 'Further back: balanced, with some of the room in it.' },
          ],
        },
      ],
    },
    {
      id: 'mic-type',
      title: 'Mic type',
      where: 'Switch under Microphone',
      columns: ['Type', 'What it does'],
      groups: [
        {
          rows: [
            { term: 'Dynamic', text: 'Grittier, the usual choice close to a loud cabinet.' },
            { term: 'Condenser', text: 'More accurate, the usual choice further away.' },
          ],
        },
      ],
    },
    {
      id: 'output',
      title: 'Output',
      where: 'Output switch',
      columns: ['Setting', 'What it does'],
      groups: [
        {
          rows: [
            { term: 'Mono', text: 'One cabinet for both channels.' },
            { term: 'Dual', text: 'Stereo processing, at twice the CPU.' },
          ],
        },
      ],
    },
  ],
  mistakes: [
    'Using Amp without Cabinet and wondering why it sounds fizzy: a real amp always plays through a speaker.',
  ],
};
