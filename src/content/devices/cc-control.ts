/**
 * @file src/content/devices/cc-control.ts
 * @author Asifur Rahman
 * @description The device guide for CC Control: hotspots on the owner's screenshot of CC Control in
 * Live 12, with text checked against the Live 12 manual, section 31.2.
 */

import type { DeviceGuide } from './types';

export const CC_CONTROL: DeviceGuide = {
  slug: 'cc-control',
  name: 'CC Control',
  kind: 'MIDI effect',
  family: 'Expression and control',
  edition: 'Standard',
  what: 'Sends MIDI controller messages to hardware: mod wheel, pitch bend, pressure, a sustain-style button and twelve dials you assign yourself.',
  manualSection: '31.2',
  manualUrl: 'https://www.ableton.com/en/live-manual/12/live-midi-effect-reference/#cc-control',
  images: [
    {
      id: 'cc-control/device',
      label: 'Device',
      alt: 'CC Control in Live 12, showing controls 1 to 8: Mod Wheel, Pitch Bend, Pressure, the Custom A button set to 64 Sustain, and Custom B to E dials with their CC choosers.',
      hotspots: [
        {
          id: 'pages',
          x: 2528,
          y: 22,
          w: 140,
          h: 36,
          name: '1-8 · 9-16',
          does: 'Switches the panel between controls 1 to 8 and controls 9 to 16.',
        },
        {
          id: 'learn',
          x: 2672,
          y: 22,
          w: 86,
          h: 36,
          name: 'Learn',
          does: 'Move a knob on your controller to assign its CC to a custom control.',
          start: 'Also a quick way to find out which CC a controller sends.',
        },
        {
          id: 'send',
          x: 2762,
          y: 22,
          w: 80,
          h: 36,
          name: 'Send',
          does: 'Sends every current value at once, so the hardware matches the device.',
        },
        {
          id: 'modwheel',
          x: 2330,
          y: 68,
          w: 154,
          h: 186,
          name: 'Mod Wheel',
          does: 'Sends mod wheel moves, for however the receiving synth uses modulation.',
        },
        {
          id: 'pitchbend',
          x: 2488,
          y: 68,
          w: 154,
          h: 186,
          name: 'Pitch Bend',
          does: 'Sends pitch bend: negative values bend down, positive values bend up.',
        },
        {
          id: 'pressure',
          x: 2646,
          y: 68,
          w: 154,
          h: 186,
          name: 'Pressure',
          does: 'Sends channel pressure, also called aftertouch.',
        },
        {
          id: 'customa',
          x: 2804,
          y: 68,
          w: 150,
          h: 186,
          name: 'Custom A',
          does: 'A button that sends on and off, or minimum and maximum. Set to CC 64, sustain pedal.',
        },
        {
          id: 'customb',
          x: 2330,
          y: 264,
          w: 154,
          h: 142,
          name: 'Custom B',
          does: 'A dial you can rename and point at any CC. Custom B to M work the same way.',
        },
        {
          id: 'cctype',
          x: 2336,
          y: 408,
          w: 140,
          h: 40,
          name: 'CC Type chooser',
          does: 'Picks the CC message this control sends. None sends nothing.',
          start: 'Check your synth’s manual for its CC numbers.',
        },
        {
          id: 'customce',
          x: 2488,
          y: 264,
          w: 466,
          h: 186,
          name: 'Custom C · D · E',
          does: 'More assignable dials. Names and assignments save with presets and show on Push.',
          kind: 'section',
        },
      ],
    },
  ],
  guide: {
    useFor:
      'Controlling an outboard synth from Live: automate or play its controls from one device on its MIDI track.',
    goodOn: ['Hardware synths', 'Drum machines', 'External effects'],
    startHere: [
      'Put it on a MIDI track that sends to your hardware synth.',
      'Turn on Learn, move a knob on the synth or controller, then turn Learn off.',
      'Draw automation for a Custom dial to move a hardware filter in time.',
    ],
    watchOut:
      'If a clip already holds automation for the same CC, the two are merged, so values can jump.',
    pairsWith: ['External Instrument', 'MIDI Monitor'],
  },
  tryThis: [
    'Set Custom B’s CC Type chooser to your synth’s filter cutoff, then turn the dial: the hardware filter opens and closes.',
    'Click Send after loading a set: the synth jumps to the values saved in the device.',
  ],
};
