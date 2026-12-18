/**
 * @file src/content/devices/grain-delay.ts
 * @author Asifur Rahman
 * @description The device guide for Grain Delay: hotspots on the owner's screenshot of Grain Delay in
 * Live 12, with text checked against the Live 12 manual, section 30.22.
 */

import type { DeviceGuide } from './types';

export const GRAIN_DELAY: DeviceGuide = {
  slug: 'grain-delay',
  name: 'Grain Delay',
  kind: 'audio effect',
  family: 'Reverb and delay',
  edition: 'Standard',
  what: 'A delay that chops the sound into tiny grains, then delays and repitches each one. Add randomness and it turns into shimmering textures or chaos.',
  manualSection: '30.22',
  manualUrl: 'https://www.ableton.com/en/live-manual/12/live-audio-effect-reference/#grain-delay',
  images: [
    {
      id: 'grain-delay/device',
      label: 'Device',
      alt: 'Grain Delay in Live 12: a column of parameters with their values on the left, the delay time buttons and Sync below them, a large X-Y pad, and a row of parameter names under the pad.',
      hotspots: [
        {
          id: 'spray',
          x: 32,
          y: 74,
          w: 242,
          h: 32,
          name: 'Spray',
          does: 'Random changes to each grain’s delay time. Low values smear the sound; high values break it apart.',
          start: 'A few ms for a soft blur; much higher for rhythmic chaos.',
        },
        {
          id: 'frequency',
          x: 32,
          y: 112,
          w: 242,
          h: 32,
          name: 'Frequency',
          does: 'Sets the size and length of each grain. Pitch and Spray sound very different as you change it.',
        },
        {
          id: 'pitch',
          x: 32,
          y: 150,
          w: 242,
          h: 32,
          name: 'Pitch',
          does: 'Transposes the grains, like a rough pitch shifter.',
          start: '+12 or -12 for an octave echo.',
        },
        {
          id: 'randpitch',
          x: 32,
          y: 188,
          w: 242,
          h: 32,
          name: 'Rand Pitch',
          does: 'Random pitch changes per grain. Low values give a wobbly chorus; high values lose the pitch entirely.',
          start: 'Keep it low for a detuned, chorus-like thickening.',
        },
        {
          id: 'feedback',
          x: 32,
          y: 226,
          w: 242,
          h: 32,
          name: 'Feedback',
          does: 'How much of the output goes back into the delay. Very high values can run away into loud oscillation.',
          start: 'Under 50% while you explore; turn your speakers down to go higher.',
        },
        {
          id: 'drywet',
          x: 32,
          y: 264,
          w: 242,
          h: 32,
          name: 'DryWet',
          does: 'The balance of the original and the grains. Click the name to put it on the pad’s vertical axis.',
          start: '100% on a return track; lower on an insert.',
        },
        {
          id: 'divisions',
          x: 32,
          y: 304,
          w: 242,
          h: 74,
          name: 'Delay Time buttons',
          does: 'With Sync on, the delay in 16th notes: 4 is one beat.',
          start: '3 or 6 for a dotted feel against the beat.',
        },
        {
          id: 'sync',
          x: 32,
          y: 382,
          w: 82,
          h: 34,
          name: 'Sync',
          does: 'Locks the delay time to the song tempo. Off, the delay time is in milliseconds.',
        },
        {
          id: 'delaytime',
          x: 154,
          y: 382,
          w: 120,
          h: 34,
          name: 'Delay Time',
          does: 'With Sync on, a percentage that shortens or stretches the delay for a swing feel. Off, the time in ms.',
        },
        {
          id: 'xy',
          x: 282,
          y: 74,
          w: 626,
          h: 344,
          name: 'X-Y controller',
          does: 'Drag the dot to move two parameters: the one lit below goes sideways, the one lit on the left vertically.',
          start: 'Record the movement as automation for evolving textures.',
          kind: 'section',
        },
        {
          id: 'xrow',
          x: 32,
          y: 424,
          w: 874,
          h: 34,
          name: 'X-axis row',
          does: 'Picks the parameter the pad moves sideways. Delay Time can only go here.',
        },
      ],
    },
  ],
  guide: {
    useFor:
      'Strange, granular echoes: pitched delays, shimmering textures, glitches and sound design from any source.',
    goodOn: ['Vocals', 'Pads and drones', 'Plucks and keys', 'Sound design'],
    startHere: [
      'Sync on, Delay Time 4, Pitch +12, Feedback 40%, DryWet 30%: an octave-up echo.',
      'Spray 10 ms, Rand Pitch low, DryWet 30%: a smeared, chorus-like thickening.',
      'Spray high and Feedback 60% on a return track for a cloud of grains.',
    ],
    watchOut:
      'High Feedback can build into a loud, runaway oscillation. Raise it slowly and keep your speakers down.',
    pairsWith: ['Reverb', 'Auto Filter', 'Utility'],
  },
  tryThis: [
    'Put Grain Delay on a vocal, set Pitch to +12 and DryWet to 40%: each echo comes back an octave higher.',
    'Drag the dot on the X-Y pad while a loop plays, with Pitch on the X axis: the echoes slide up and down in pitch.',
    'Turn Spray up slowly: the echoes first blur, then fall apart into scattered, rhythmic fragments.',
  ],
  mistakes: [
    'Turning Feedback up near the top and getting a howling oscillation that keeps growing.',
    'Changing Pitch or Spray without checking Frequency: the grain size changes how both sound.',
  ],
};
