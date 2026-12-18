/**
 * @file src/content/devices/envelope-follower.ts
 * @author Asifur Rahman
 * @description The device guide for Envelope Follower: hotspots on the Live 12 Reference Manual's
 * figures of Envelope Follower and its sidechain panel, with text checked against the Live 12
 * manual, section 34.2.2.
 */

import type { DeviceGuide } from './types';

export const ENVELOPE_FOLLOWER: DeviceGuide = {
  slug: 'envelope-follower',
  name: 'Envelope Follower',
  kind: 'modulator',
  family: 'Modulators',
  edition: 'Standard',
  what: 'A modulator that turns how loud a sound is into a moving curve, then uses it to move up to eight other controls. Auto-wah is the classic use.',
  manualSection: '34.2',
  manualUrl: 'https://www.ableton.com/en/live-manual/12/max-for-live-devices/#envelope-follower',
  images: [
    {
      id: 'envelope-follower/device',
      label: 'Device',
      alt: 'Envelope Follower in Live 12: Map, Mod, a polarity button and the amount at the top of a display that draws the envelope over the incoming audio, with Gain, Rise, Fall and Delay knobs and ms and sync buttons below.',
      source: 'manual',
      hotspots: [
        {
          id: 'routing',
          x: 6,
          y: 42,
          w: 34,
          h: 34,
          name: 'Audio Routing',
          does: 'Opens the sidechain panel, to follow another track instead of this one.',
        },
        {
          id: 'map',
          x: 62,
          y: 48,
          w: 140,
          h: 30,
          name: 'Map',
          does: 'Click Map, then click any control in Live to have the envelope move it.',
          start: 'Map an Auto Filter’s Frequency for an auto-wah.',
        },
        {
          id: 'mod',
          x: 236,
          y: 48,
          w: 88,
          h: 30,
          name: 'Mod',
          does: 'Modulation moves the control around your setting. Switch off for Remote Control, set by Min and Max.',
        },
        {
          id: 'polarity',
          x: 326,
          y: 48,
          w: 30,
          h: 30,
          name: '±',
          does: 'Bipolar moves both ways around your setting; Unipolar moves one way only.',
        },
        {
          id: 'amount',
          x: 370,
          y: 48,
          w: 64,
          h: 30,
          name: 'Amount',
          does: 'How far the envelope moves the mapped control.',
          start: 'Start around 30% and raise it until the movement is clear.',
        },
        {
          id: 'multimap',
          x: 516,
          y: 48,
          w: 34,
          h: 32,
          name: 'Show/Hide Multimap',
          does: 'Shows up to eight mapping slots, each with its own mode and range.',
        },
        {
          id: 'display',
          x: 56,
          y: 82,
          w: 498,
          h: 182,
          name: 'Display',
          does: 'The incoming audio in grey with the envelope curve drawn over it.',
          kind: 'section',
        },
        {
          id: 'gain',
          x: 94,
          y: 268,
          w: 72,
          h: 104,
          name: 'Gain',
          does: 'Boosts or cuts the incoming signal before it is followed.',
          start: 'Raise it for quiet sources so the curve uses the full range.',
        },
        {
          id: 'rise',
          x: 192,
          y: 268,
          w: 72,
          h: 104,
          name: 'Rise',
          does: 'Smooths how fast the curve rises when the sound gets louder.',
        },
        {
          id: 'fall',
          x: 290,
          y: 268,
          w: 72,
          h: 104,
          name: 'Fall',
          does: 'Smooths how fast the curve falls when the sound gets quieter.',
          start: 'Around 40 to 60% for a smooth, musical wah.',
        },
        {
          id: 'delay',
          x: 384,
          y: 268,
          w: 86,
          h: 104,
          name: 'Delay',
          does: 'Delays the envelope, so the movement comes after the sound.',
        },
        {
          id: 'delaymode',
          x: 474,
          y: 288,
          w: 50,
          h: 66,
          name: 'ms · Sync',
          does: 'Sets Delay in milliseconds or in tempo-synced beat divisions.',
        },
      ],
    },
    {
      id: 'envelope-follower/sidechain',
      label: 'Sidechain',
      alt: 'Envelope Follower in Live 12 with the Audio Routing panel open: a Sidechain button, Audio From choosers set to a drum track and Post Mixer, Direct and S.C. meters, and a Mix knob.',
      source: 'manual',
      hotspots: [
        {
          id: 'sidechain',
          x: 72,
          y: 48,
          w: 160,
          h: 30,
          name: 'Sidechain',
          does: 'Follows another track’s signal instead of this track’s own.',
          start: 'Pick a Drum Rack to make another sound move with the beat.',
        },
        {
          id: 'audiofrom',
          x: 56,
          y: 84,
          w: 192,
          h: 112,
          name: 'Audio From',
          does: 'The source track, and whether it is taken Pre FX, Post FX or Post Mixer.',
        },
        {
          id: 'meters',
          x: 56,
          y: 204,
          w: 106,
          h: 164,
          name: 'Direct · S.C.',
          does: 'Levels of this track’s input and of the sidechain signal.',
        },
        {
          id: 'mix',
          x: 168,
          y: 266,
          w: 76,
          h: 104,
          name: 'Mix',
          does: 'Blend of own input and sidechain. 100% follows only the sidechain.',
        },
      ],
    },
  ],
  guide: {
    useFor:
      'Making a control follow loudness: auto-wah, and drum-driven movement on any parameter from this or another track.',
    goodOn: ['Filter cutoff (auto-wah)', 'Volume and pan', 'Effect Dry/Wet', 'Synth parameters'],
    startHere: [
      'Map Auto Filter Frequency, Mod on, Amount 50%, Rise 0%, Fall 50%.',
      'Sidechain from the kick, Mix 100%, mapped to a pad’s filter, so every kick moves it.',
      'Gain up until the curve fills the display on quiet sources.',
    ],
    watchOut:
      'With Mod off, Remote Control takes over the mapped control and you can’t move it by hand. Use Min and Max instead.',
    pairsWith: ['Auto Filter', 'LFO', 'Shaper', 'Utility'],
  },
  tryThis: [
    'Put Envelope Follower on a funky guitar or clav and map Auto Filter’s Frequency: each note opens the filter into a wah.',
    'Raise Fall from 0% to 80%: the movement stops twitching and glides smoothly after each note.',
    'Open Audio Routing, sidechain a drum loop and map a pad’s volume: the pad now pulses with the drums.',
  ],
  menus: [
    {
      id: 'mapping',
      title: 'Mapping mode',
      where: 'Mod toggle, top of display',
      columns: ['Mode', 'What it does'],
      groups: [
        {
          rows: [
            {
              term: 'Modulation',
              text: 'Moves the control around your setting; you can still adjust it.',
            },
            {
              term: 'Remote Control',
              text: 'Sets the control directly between **Min** and **Max**; you can’t adjust it by hand.',
            },
          ],
        },
      ],
    },
    {
      id: 'polarity',
      title: 'Modulation Polarity',
      where: '± toggle, next to Mod',
      columns: ['Mode', 'What it does'],
      groups: [
        {
          rows: [
            { term: 'Bipolar', text: 'Moves up and down around your setting.' },
            { term: 'Unipolar', text: 'Moves in one direction only from your setting.' },
          ],
        },
      ],
    },
    {
      id: 'delay-mode',
      title: 'Delay Mode',
      where: 'Buttons right of Delay',
      columns: ['Mode', 'What it does'],
      groups: [
        {
          rows: [
            { term: 'ms', text: '**Delay** time in milliseconds.' },
            { term: 'Sync', text: '**Delay** time in beat divisions that follow the tempo.' },
          ],
        },
      ],
    },
    {
      id: 'sidechain-tap',
      title: 'Sidechain tap',
      where: 'Audio From, second menu',
      columns: ['Tap', 'What it does'],
      groups: [
        {
          rows: [
            { term: 'Pre FX', text: 'Takes the source before its devices.' },
            { term: 'Post FX', text: 'Takes the source after its devices.' },
            { term: 'Post Mixer', text: 'Takes the source after its fader and pan.' },
          ],
        },
      ],
    },
  ],
  mistakes: [
    'Leaving Rise and Fall at 0% on a filter: it jitters with every peak. Raise Fall to smooth it.',
    'Following a quiet source without raising Gain: the curve barely moves and the effect sounds weak.',
  ],
};
