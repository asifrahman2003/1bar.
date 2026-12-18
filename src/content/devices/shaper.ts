/**
 * @file src/content/devices/shaper.ts
 * @author Asifur Rahman
 * @description The device guide for Shaper, the Max for Live modulator: hotspots on the owner's
 * screenshot of Shaper in Live 12, with text checked against the Live 12 manual, section 34.2.4.
 */

import type { DeviceGuide } from './types';

export const SHAPER: DeviceGuide = {
  slug: 'shaper',
  name: 'Shaper',
  kind: 'modulator',
  family: 'Modulators',
  edition: 'Standard',
  what: 'A modulator you draw: a breakpoint envelope that loops, fires once or is scrubbed by hand, moving up to eight mapped parameters.',
  manualSection: '34.2',
  manualUrl: 'https://www.ableton.com/en/live-manual/12/max-for-live-devices/#shaper',
  images: [
    {
      id: 'shaper/device',
      label: 'Device',
      alt: 'Shaper in Live 12: Map and Mod above a breakpoint display with a falling curve, the clear and preset buttons with Grid and Snap, an output scope with Jitter, Smooth, Phase and Offset, and Loop, 1-Shot, Manual, Rate and Depth.',
      hotspots: [
        {
          id: 'map',
          x: 2044,
          y: 836,
          w: 168,
          h: 38,
          name: 'Map',
          does: 'Click Map, then any parameter in Live to control it. Unmap appears beside it.',
        },
        {
          id: 'mod',
          x: 2248,
          y: 836,
          w: 234,
          h: 38,
          name: 'Mod · ± · 50 %',
          does: 'Mod moves around your setting by the amount; ± picks both directions or one. Off is Remote Control.',
        },
        {
          id: 'multimap',
          x: 2660,
          y: 836,
          w: 38,
          h: 38,
          name: 'Multimap',
          does: 'Shows more Map buttons, for up to eight targets.',
        },
        {
          id: 'display',
          x: 2040,
          y: 876,
          w: 662,
          h: 296,
          name: 'Breakpoint display',
          does: 'Click to add a point; Alt or Option-drag to curve a line; Shift-click a point to delete it.',
          kind: 'section',
        },
        {
          id: 'presets',
          x: 2048,
          y: 1174,
          w: 414,
          h: 38,
          name: 'Clear · presets',
          does: 'X clears the envelope. The six shapes beside it are quick starting envelopes.',
          start: 'The decaying curve, as here, gives a pluck or pump.',
        },
        {
          id: 'grid',
          x: 2488,
          y: 1174,
          w: 210,
          h: 38,
          name: 'Grid · Snap',
          does: 'Grid sets the divisions; Snap makes new or moved points land on them.',
          start: 'Grid 4 or 8 with Snap on for rhythmic shapes.',
        },
        {
          id: 'scope',
          x: 2710,
          y: 834,
          w: 362,
          h: 112,
          name: 'Output scope',
          does: 'Shows what the envelope is sending out, with a line at the centre.',
          kind: 'section',
        },
        {
          id: 'jitter',
          x: 2718,
          y: 948,
          w: 340,
          h: 32,
          name: 'Jitter · Smooth',
          does: 'Jitter adds randomness; Smooth softens sharp jumps, including the jitter.',
        },
        {
          id: 'phase',
          x: 2718,
          y: 982,
          w: 172,
          h: 36,
          name: 'R · Ø (Phase)',
          does: 'Phase shifts where the envelope is in its cycle. R restarts it from there; greyed out when synced.',
        },
        {
          id: 'offset',
          x: 2894,
          y: 982,
          w: 164,
          h: 36,
          name: 'Offset',
          does: 'Moves the output’s centre up or down.',
        },
        {
          id: 'trigger',
          x: 2722,
          y: 1042,
          w: 336,
          h: 38,
          name: 'Loop · 1-Shot · Manual',
          does: 'Loop repeats; 1-Shot plays once when you press T; Manual lets you scrub through it.',
        },
        {
          id: 'rate',
          x: 2738,
          y: 1088,
          w: 154,
          h: 124,
          name: 'Rate · Hz · Sync',
          does: 'How fast the envelope runs, in hertz or beat divisions.',
          start: 'Synced 1/4 for a shape on every beat.',
        },
        {
          id: 'depth',
          x: 2956,
          y: 1088,
          w: 92,
          h: 124,
          name: 'Depth',
          does: 'How much all the mapped parameters move.',
        },
      ],
    },
  ],
  guide: {
    useFor:
      'Custom, rhythmic movement you draw yourself: pumping volume, gated filters and shaped sweeps.',
    goodOn: ['Volume and Utility Gain', 'Filter cutoff', 'Effect Dry/Wet', 'Synth parameters'],
    startHere: [
      'Map Utility’s Gain, draw a dip at the start, Loop, Rate 1/4 synced: sidechain-style pumping.',
      'Grid 8 with Snap on, then draw steps for a rhythmic filter.',
      '1-Shot mapped to a filter for a single sweep you trigger at a transition.',
    ],
    watchOut:
      'With Mod off it takes over the parameter completely. Keep Mod on if you still want to turn the knob.',
    pairsWith: ['LFO', 'Utility', 'Auto Filter'],
  },
  tryThis: [
    'Map Shaper to Utility’s Gain on a pad, pick the decaying preset and set Rate to 1/4: the pad pumps on every beat.',
    'Alt or Option-drag a line between two points: it bends into a curve, and the movement eases in or out.',
    'Switch to Manual and drag the Manual control: you scrub through the shape by hand, like a performance fader.',
  ],
  menus: [
    {
      id: 'trigger-mode',
      title: 'Trigger mode',
      where: 'Buttons above Rate and Depth',
      columns: ['Mode', 'What it does'],
      groups: [
        {
          rows: [
            { term: 'Loop', text: 'Repeats at the **Rate**.' },
            { term: '1-Shot', text: 'Plays once each time you press the mappable **T** button.' },
            { term: 'Manual', text: 'Scrub forwards and backwards with the **Manual** control.' },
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
  ],
  mistakes: [
    'Drawing points without Snap and getting a rhythm that drifts off the beat: turn Snap on for rhythmic shapes.',
  ],
};
