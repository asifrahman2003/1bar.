/**
 * @file src/content/devices/ds-kick.ts
 * @author Asifur Rahman
 * @description The device guide for DS Kick, the kick Drum Synth: hotspots on the Live 12 Reference
 * Manual's figure of DS Kick, with text checked against the Live 12 manual, section 34.1.6.
 */

import type { DeviceGuide } from './types';

export const DS_KICK: DeviceGuide = {
  slug: 'ds-kick',
  name: 'DS Kick',
  kind: 'instrument',
  family: 'Samplers and drums',
  edition: 'Standard',
  what: 'A kick drum synth built in Max for Live: a sine wave with a pitch drop, plus drive, overtones and a click. No samples needed.',
  note: 'make-your-own-drums',
  manualSection: '34.1',
  manualUrl: 'https://www.ableton.com/en/live-manual/12/max-for-live-devices/#ds-kick',
  images: [
    {
      id: 'ds-kick/device',
      label: 'Device',
      alt: 'DS Kick in Live 12: a display with a kick drum icon and the note F0, Pitch in hertz, Drive/OT and Attack fields with a Click switch, and Decay, Env and Volume knobs below.',
      source: 'manual',
      hotspots: [
        {
          id: 'preview',
          x: 10,
          y: 42,
          w: 294,
          h: 112,
          name: 'Display',
          does: 'Click anywhere in the top half to hear the kick with its current settings.',
          kind: 'section',
        },
        {
          id: 'pitch',
          x: 14,
          y: 160,
          w: 94,
          h: 92,
          name: 'Pitch',
          does: 'Tunes the kick in hertz. The display shows the nearest note.',
          start: 'Tune it to your track’s key, often between 40 and 60 Hz.',
        },
        {
          id: 'driveot',
          x: 110,
          y: 160,
          w: 96,
          h: 94,
          name: 'Drive/OT',
          does: 'Drive adds distortion; OT adds overtones for a richer, less pure kick.',
          start: 'A little Drive helps the kick cut through on small speakers.',
        },
        {
          id: 'attack',
          x: 206,
          y: 160,
          w: 98,
          h: 62,
          name: 'Attack',
          does: 'Smooths the start of the sine wave for a softer hit.',
        },
        {
          id: 'click',
          x: 206,
          y: 222,
          w: 64,
          h: 32,
          name: 'Click',
          does: 'Adds a click to the start of the kick for a sharper attack.',
          start: 'On when the kick gets lost under a bass line.',
        },
        {
          id: 'decay',
          x: 18,
          y: 264,
          w: 92,
          h: 108,
          name: 'Decay',
          does: 'How long the kick rings.',
          start: 'Short for tight house kicks, long for a booming 808-style tail.',
        },
        {
          id: 'env',
          x: 112,
          y: 264,
          w: 92,
          h: 108,
          name: 'Env',
          does: 'How far the pitch drops at the start: the punch of the kick.',
          start: 'Raise it for more punch; lower it for a rounder, tonal kick.',
        },
        {
          id: 'volume',
          x: 206,
          y: 264,
          w: 98,
          h: 108,
          name: 'Volume',
          does: 'The instrument’s output level.',
        },
      ],
    },
  ],
  guide: {
    useFor:
      'A tuneable, synthesised kick you shape from scratch, from short punchy thuds to long booming sub kicks.',
    goodOn: [
      'House and techno kicks',
      'Hip-hop and 808-style booms',
      'Layering under a sampled kick',
    ],
    startHere: [
      'Pitch about 50 Hz, Decay 40%, Env 40%, Click on, for a club kick.',
      'Decay 80% and Env low for a long, tonal sub kick.',
      'Drive 20% to make it audible on laptop speakers.',
    ],
    watchOut:
      'A long, low kick fights the bass. Tune Pitch to the key and keep Decay short if the bass is busy.',
    pairsWith: ['Drum Rack', 'Drum Buss', 'Compressor', 'EQ Eight'],
  },
  tryThis: [
    'Click the display while turning Env up: the kick gains a sharp pitch drop, like a classic drum machine.',
    'Switch Click on and off with a bass line playing: with Click on, the kick cuts through.',
    'Turn Decay from 20% to 80% while you preview: the kick grows from a short thud into a long, booming tail.',
  ],
  mistakes: [
    'Leaving Pitch out of key with the bass: the low end clashes and sounds muddy.',
    'Adding lots of Drive and OT to the sub: it loses weight. Layer instead, or keep them low.',
  ],
};
