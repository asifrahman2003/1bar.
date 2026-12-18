/**
 * @file src/content/devices/lfo.ts
 * @author Asifur Rahman
 * @description The device guide for LFO, the Max for Live modulator: hotspots on the owner's
 * screenshot of LFO in Live 12, with text checked against the Live 12 manual, section 34.2.3.
 */

import type { DeviceGuide } from './types';

export const LFO: DeviceGuide = {
  slug: 'lfo',
  name: 'LFO',
  kind: 'modulator',
  family: 'Modulators',
  edition: 'Standard',
  what: 'A modulator that moves any parameter you map in Live with a repeating wave, up to eight parameters at once.',
  manualSection: '34.2',
  manualUrl: 'https://www.ableton.com/en/live-manual/12/max-for-live-devices/#lfo',
  images: [
    {
      id: 'lfo/device',
      label: 'Device',
      alt: 'LFO in Live 12: Map and Mod buttons above a sine wave display, Waveform, Shape, Steps, Jitter and Smooth below it, and Rate, Depth, Offset, Phase, Hold and R knobs and buttons.',
      hotspots: [
        {
          id: 'map',
          x: 48,
          y: 76,
          w: 168,
          h: 38,
          name: 'Map',
          does: 'Click Map, then click any parameter in Live to control it. Unmap appears beside it.',
          start: 'Map a filter cutoff first: it is the easiest to hear.',
        },
        {
          id: 'mod',
          x: 252,
          y: 76,
          w: 230,
          h: 38,
          name: 'Mod · ± · 50 %',
          does: 'Mod moves around your setting by the amount; ± picks both directions or one. Off is Remote Control.',
        },
        {
          id: 'multimap',
          x: 584,
          y: 76,
          w: 40,
          h: 38,
          name: 'Multimap',
          does: 'Shows more Map buttons, for up to eight targets.',
        },
        {
          id: 'display',
          x: 42,
          y: 118,
          w: 592,
          h: 136,
          name: 'Display',
          does: 'The wave. The horizontal line marks the centre, useful when you set Offset.',
          kind: 'section',
        },
        {
          id: 'waveform',
          x: 48,
          y: 264,
          w: 128,
          h: 64,
          name: 'Waveform',
          does: 'The shape: Sine, Up, Down, Triangle, Square, Random, Bin, Stray or Glider.',
        },
        {
          id: 'shape',
          x: 192,
          y: 264,
          w: 90,
          h: 64,
          name: 'Shape',
          does: 'Bends or skews the wave. Greyed out for Random, Bin, Stray and Glider.',
        },
        {
          id: 'steps',
          x: 302,
          y: 264,
          w: 80,
          h: 64,
          name: 'Steps',
          does: 'Cuts the wave into up to 24 steps. Greyed out for Random, Bin and Square.',
        },
        {
          id: 'jitter',
          x: 408,
          y: 264,
          w: 80,
          h: 64,
          name: 'Jitter',
          does: 'Adds randomness to the output.',
        },
        {
          id: 'smooth',
          x: 516,
          y: 264,
          w: 92,
          h: 64,
          name: 'Smooth',
          does: 'Softens sudden jumps, including those from Jitter.',
        },
        {
          id: 'rate',
          x: 68,
          y: 338,
          w: 104,
          h: 118,
          name: 'Rate',
          does: 'The LFO speed.',
          start: 'Synced 1 bar or 2 bars for slow sweeps that follow the song.',
        },
        {
          id: 'timemode',
          x: 176,
          y: 346,
          w: 76,
          h: 108,
          name: 'Hz · Sync · ×10',
          does: 'Hertz or beat divisions. ×10 multiplies the rate in Hz mode.',
        },
        {
          id: 'depth',
          x: 282,
          y: 338,
          w: 86,
          h: 118,
          name: 'Depth',
          does: 'How much all the mapped parameters move. 0% none, 100% full.',
        },
        {
          id: 'offset',
          x: 390,
          y: 338,
          w: 86,
          h: 118,
          name: 'Offset',
          does: 'Moves the wave’s centre up or down.',
        },
        {
          id: 'phase',
          x: 502,
          y: 348,
          w: 114,
          h: 50,
          name: 'Phase',
          does: 'Where in its cycle the LFO is, from 0% to 100%.',
        },
        {
          id: 'hold',
          x: 502,
          y: 408,
          w: 114,
          h: 40,
          name: 'Hold · R',
          does: 'Hold freezes the output where it is. R restarts the LFO from the Phase position.',
        },
      ],
    },
  ],
  guide: {
    useFor: 'Movement on any parameter: filter sweeps, wobbles, tremolo and slow evolving changes.',
    goodOn: ['Filter cutoff', 'Volume and pan', 'Effect sends and Dry/Wet', 'Synth parameters'],
    startHere: [
      'Map the target, Mod on, amount 30 to 50%.',
      'Rate in beat divisions, 1/4 or 1/8, for a wobble in time.',
      'Sine for smooth sweeps; Square with Smooth for soft on-off moves.',
    ],
    watchOut:
      'With Mod off, the LFO takes over the parameter and you can’t change it by hand. Use Min and Max instead.',
    pairsWith: ['Auto Filter', 'Shaper', 'Utility'],
  },
  tryThis: [
    'Map LFO to a filter cutoff, set Rate to 1/4 synced and Depth 100%: the sound opens and closes four times a bar.',
    'Change Waveform to Random and raise Smooth: the filter wanders in a soft, unpredictable way.',
    'Click Hold during playback: the movement stops where it is; click again and it carries on.',
  ],
  menus: [
    {
      id: 'waveform',
      title: 'Waveform',
      where: 'Waveform menu, in the display',
      columns: ['Wave', 'What it does'],
      groups: [
        {
          rows: [
            { term: 'Sine', text: 'Smooth rise and fall.' },
            { term: 'Up', text: 'Ramps up.' },
            { term: 'Down', text: 'Ramps down.' },
            { term: 'Triangle', text: 'Even up and down.' },
            { term: 'Square', text: 'Switches between two values; **Steps** is off.' },
            { term: 'Random', text: 'Random values; **Shape** and **Steps** are off.' },
            { term: 'Bin', text: 'A generated pattern; **Shape** and **Steps** are off.' },
            { term: 'Stray', text: 'A generated pattern; **Shape** is off.' },
            { term: 'Glider', text: 'A generated pattern; **Shape** is off.' },
          ],
        },
      ],
    },
    {
      id: 'control-mode',
      title: 'Control mode',
      where: 'Mod button, top of the display',
      columns: ['Mode', 'What it does'],
      groups: [
        {
          rows: [
            { term: 'Mod', text: 'Moves around your setting; you can still adjust the knob.' },
            {
              term: 'Remote Control',
              text: 'Sets the value directly, between **Min** and **Max**; manual changes are blocked.',
            },
          ],
        },
      ],
    },
    {
      id: 'modulation-polarity',
      title: 'Modulation polarity',
      where: '± button, right of Mod',
      columns: ['Mode', 'What it does'],
      groups: [
        {
          rows: [
            { term: 'Bipolar', text: 'Moves both up and down around your setting.' },
            { term: 'Unipolar', text: 'Moves in one direction only from your setting.' },
          ],
        },
      ],
    },
    {
      id: 'time-mode',
      title: 'Time mode',
      where: 'Buttons right of Rate',
      columns: ['Mode', 'What it does'],
      groups: [
        {
          rows: [
            { term: 'Hz', text: 'Free **Rate** in hertz; **×10** multiplies it.' },
            { term: 'Sync', text: 'Beat divisions that follow the song tempo.' },
          ],
        },
      ],
    },
  ],
  mistakes: [
    'Setting a big Mod amount and a big Depth together: the parameter swings to its limits. Start small.',
  ],
};
