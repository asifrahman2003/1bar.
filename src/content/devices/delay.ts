/**
 * @file src/content/devices/delay.ts
 * @author Asifur Rahman
 * @description The device guide for Delay: hotspots on the owner's screenshot of Delay in Live 12,
 * with text checked against the Live 12 manual, section 30.11.
 */

import type { DeviceGuide } from './types';

export const DELAY: DeviceGuide = {
  slug: 'delay',
  name: 'Delay',
  kind: 'audio effect',
  family: 'Reverb and delay',
  edition: 'Standard',
  what: 'A stereo delay with a separate delay line for each side, a band-pass filter on the repeats and an LFO to move time and filter.',
  note: 'reverb-and-delay',
  manualSection: '30.11',
  manualUrl: 'https://www.ableton.com/en/live-manual/12/live-audio-effect-reference/#delay',
  images: [
    {
      id: 'delay/device',
      label: 'Device',
      alt: 'Delay in Live 12: Left and Right delay time buttons on the left, the band-pass filter display with Filter and LFO rows in the middle, and Smoothing, Ping Pong and Dry/Wet on the right.',
      hotspots: [
        {
          id: 'left',
          x: 44,
          y: 60,
          w: 122,
          h: 254,
          name: 'Left',
          does: 'The left channel’s delay time.',
          kind: 'section',
        },
        {
          id: 'sync',
          x: 48,
          y: 86,
          w: 114,
          h: 34,
          name: 'Sync',
          does: 'Switches the delay time between beat divisions (Sync) and milliseconds (Time), up to 5 seconds.',
          start: 'Sync, so the echoes sit on the beat.',
        },
        {
          id: 'divisions',
          x: 48,
          y: 124,
          w: 114,
          h: 148,
          name: '1 · 2 · 3 · 4 · 5 · 6 · 8 · 16',
          does: 'The delay time in sixteenth notes. 4 is one beat; 3 is a dotted eighth.',
          start: '3 on one side and 4 on the other for a classic bouncing echo.',
        },
        {
          id: 'offset',
          x: 48,
          y: 276,
          w: 114,
          h: 34,
          name: 'Offset',
          does: 'Nudges the synced time slightly early or late, for a touch of swing.',
        },
        {
          id: 'right',
          x: 210,
          y: 60,
          w: 122,
          h: 254,
          name: 'Right',
          does: 'The right channel’s delay time, with the same controls as Left.',
          kind: 'section',
        },
        {
          id: 'link',
          x: 166,
          y: 178,
          w: 42,
          h: 38,
          name: 'Stereo Link',
          does: 'Links the two sides, so changing one delay time changes both. Offset stays separate.',
        },
        {
          id: 'feedback',
          x: 140,
          y: 326,
          w: 96,
          h: 114,
          name: 'Feedback',
          does: 'How much of each side is fed back in, so you hear more repeats. Left and right stay separate.',
          start: '30 to 50% for a few repeats that fade.',
        },
        {
          id: 'freeze',
          x: 250,
          y: 362,
          w: 38,
          h: 40,
          name: 'Freeze',
          does: 'Loops whatever is in the delay endlessly and ignores new input until you switch it off.',
        },
        {
          id: 'display',
          x: 340,
          y: 56,
          w: 484,
          h: 292,
          name: 'Filter display',
          does: 'The band-pass filter on the repeats. Drag sideways to move it, up and down to change its width.',
          kind: 'section',
        },
        {
          id: 'filter',
          x: 346,
          y: 354,
          w: 450,
          h: 36,
          name: 'Filter · Freq · Width',
          does: 'Switches the band-pass filter on, and sets its centre frequency and width.',
          start: 'Freq around 1 kHz, Width narrow, for telephone-thin echoes.',
        },
        {
          id: 'lfo',
          x: 346,
          y: 400,
          w: 466,
          h: 40,
          name: 'LFO · Delay · Filter',
          does: 'The LFO moves delay time (Delay) and filter frequency (Filter). The arrow opens Rate, Wave and Morph.',
          start: 'A little Delay modulation gives a chorus-like wobble.',
        },
        {
          id: 'smoothing',
          x: 834,
          y: 60,
          w: 136,
          h: 134,
          name: 'Smoothing',
          does: 'What happens when the delay time changes while sound plays: Repitch, Fade or Jump.',
        },
        {
          id: 'pingpong',
          x: 834,
          y: 274,
          w: 136,
          h: 36,
          name: 'Ping Pong',
          does: 'Bounces the repeats between left and right.',
        },
        {
          id: 'drywet',
          x: 852,
          y: 326,
          w: 102,
          h: 114,
          name: 'Dry/Wet',
          does: 'The balance of dry sound and echoes.',
          start: '100% on a return track; 15 to 30% as an insert.',
        },
      ],
    },
  ],
  guide: {
    useFor:
      'Echoes in time with the song, slapback, ping-pong throws, and chorus or glitch effects from the LFO.',
    goodOn: ['Vocals', 'Leads and plucks', 'Snares and claps', 'Return tracks'],
    startHere: [
      'Sync on, Stereo Link on, 3 (a dotted eighth), Feedback 35%, Dry/Wet 20%.',
      'On a return: Dry/Wet 100%, Filter on, Freq 1 kHz, so the echoes sit behind the dry sound.',
      'Left 3, Right 4 with Stereo Link off for a wide, bouncing echo.',
      'Ping Pong on with Feedback 40% for a vocal throw at the end of a phrase.',
    ],
    watchOut:
      'High Feedback builds up and can run away: keep it under about 70% unless you want it to.',
    pairsWith: ['Reverb', 'EQ Eight', 'Auto Filter', 'Compressor'],
  },
  tryThis: [
    'Put Delay on a vocal, set Sync 3 and Feedback 40%: each word now echoes on the off-beat.',
    'Set Smoothing to Repitch and change the delay number while it plays: the echoes bend in pitch like tape.',
    'Freq 1 kHz, Width narrow, Ping Pong on: thin echoes bounce left and right behind the dry sound.',
  ],
  menus: [
    {
      id: 'time-mode',
      title: 'Delay Time Mode',
      where: 'Top of Left and Right',
      columns: ['Mode', 'What it does'],
      groups: [
        {
          rows: [
            { term: 'Sync', text: 'Delay time in sixteenth notes, locked to the tempo.' },
            { term: 'Time', text: 'Delay time in milliseconds, from 1 ms to 5 seconds.' },
          ],
        },
      ],
    },
    {
      id: 'smoothing',
      title: 'Smoothing',
      where: 'Smoothing buttons, top right',
      columns: ['Mode', 'What it does'],
      groups: [
        {
          rows: [
            {
              term: 'Repitch',
              text: 'The pitch bends as the time changes, like an old tape delay. The default.',
            },
            {
              term: 'Fade',
              text: 'Crossfades from the old time to the new one; can sound granular.',
            },
            { term: 'Jump', text: 'Switches at once; can click if old echoes are still sounding.' },
          ],
        },
      ],
    },
    {
      id: 'lfo-rate',
      title: 'LFO Rate',
      where: 'Expanded LFO section',
      columns: ['Mode', 'What it does'],
      groups: [
        {
          rows: [
            { term: 'Rate', text: 'A free speed in hertz.' },
            { term: 'Time', text: 'The cycle set as a length of time.' },
            { term: 'Synced', text: 'Locked to the tempo in note values.' },
            { term: 'Triplet', text: 'Locked to the tempo in triplet values.' },
            { term: 'Dotted', text: 'Locked to the tempo in dotted values.' },
            { term: 'Sixteenth', text: 'Locked to the tempo in sixteenth notes.' },
          ],
        },
      ],
    },
    {
      id: 'lfo-wave',
      title: 'LFO Wave',
      where: 'Expanded LFO section',
      columns: ['Wave', 'Movement'],
      groups: [
        {
          rows: [
            { term: 'Sine', text: 'Smooth, even movement.' },
            { term: 'Triangle', text: 'Even movement with sharper turns.' },
            { term: 'Ramp Up', text: 'Rises, then drops back.' },
            { term: 'Ramp Down', text: 'Falls, then jumps back up.' },
            { term: 'Square', text: 'Jumps between two values.' },
            { term: 'S&H', text: 'Sample and hold: a new random step each cycle.' },
            { term: 'Wander', text: 'Random movement.' },
          ],
        },
      ],
    },
    {
      id: 'options',
      title: 'Options',
      where: 'Title bar context menu',
      columns: ['Option', 'What it does'],
      groups: [
        {
          rows: [
            {
              term: 'Hi-Quality',
              text: 'Cleaner delay lines in Repitch and Fade, plus tape-style glides in Repitch.',
            },
            {
              term: 'Dry/Wet - Equal-Loudness',
              text: 'Keeps the mix sounding equally loud as you move **Dry/Wet**.',
            },
          ],
        },
      ],
    },
  ],
  mistakes: [
    'Leaving Dry/Wet below 100% on a return track, so the dry signal is doubled and gets louder.',
    'Changing delay time in Jump mode while echoes still ring, which clicks.',
  ],
};
