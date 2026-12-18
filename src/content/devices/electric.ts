/**
 * @file src/content/devices/electric.ts
 * @author Asifur Rahman
 * @description The device guide for Electric: hotspots on the owner's screenshot of Electric in
 * Live 12, with the Hammer section open in the display, and text checked against the Live 12
 * manual, section 32.5.
 */

import type { DeviceGuide } from './types';

export const ELECTRIC: DeviceGuide = {
  slug: 'electric',
  name: 'Electric',
  kind: 'instrument',
  family: 'Synths',
  edition: 'Standard',
  what: 'A physical model of a 1970s electric piano: a hammer hits a metal fork, a pickup hears it, and a damper stops it. No samples.',
  note: 'electric',
  manualSection: '32.5',
  manualUrl: 'https://www.ableton.com/en/live-manual/12/live-instrument-reference/#electric',
  images: [
    {
      id: 'electric/device',
      label: 'Device',
      alt: 'Electric in Live 12: Hammer, Fork, Damper / Pickup and Global knobs along the top, and the display below showing the Hammer section’s Stiffness, Force and Noise rows.',
      hotspots: [
        {
          id: 'hammer',
          x: 28,
          y: 64,
          w: 246,
          h: 158,
          name: 'Hammer',
          does: 'The hammer that hits the fork. Click it to show its Stiffness, Force and Noise rows below.',
          kind: 'section',
        },
        {
          id: 'stiffness',
          x: 38,
          y: 100,
          w: 114,
          h: 116,
          name: 'Stiffness',
          does: 'How hard the hammer’s tip is. Harder is brighter; softer is more mellow.',
          start: 'Low to middle for soft chords; high for bells.',
        },
        {
          id: 'noise',
          x: 166,
          y: 100,
          w: 86,
          h: 116,
          name: 'Noise',
          does: 'How loud the thud of the hammer on the fork is.',
        },
        {
          id: 'fork',
          x: 280,
          y: 64,
          w: 238,
          h: 158,
          name: 'Fork',
          does: 'The ringing fork. Click it for Tine Color, Decay and Key, Tone Decay, and Release.',
          kind: 'section',
        },
        {
          id: 'tine',
          x: 304,
          y: 100,
          w: 84,
          h: 116,
          name: 'Tine',
          does: 'The level of the tine, the bar the hammer hits: the bright, bell-like top of the note.',
        },
        {
          id: 'tone',
          x: 414,
          y: 100,
          w: 88,
          h: 116,
          name: 'Tone',
          does: 'The level of the tone bar, the fork’s second resonance: the body of the note.',
          start: 'More Tone than Tine for warm keys; the other way for bells.',
        },
        {
          id: 'damper-pickup',
          x: 524,
          y: 64,
          w: 236,
          h: 158,
          name: 'Damper / Pickup',
          does: 'The pickup that hears the fork, and the damper that stops it. Click it for the rest.',
          kind: 'section',
        },
        {
          id: 'symmetry',
          x: 530,
          y: 100,
          w: 130,
          h: 116,
          name: 'Symmetry',
          does: 'The pickup’s height against the tine. At 50% it sits level with it, which is brightest.',
          start: 'Sweep it slowly and listen: it changes the overtones a lot.',
        },
        {
          id: 'type',
          x: 664,
          y: 104,
          w: 82,
          h: 104,
          name: 'Type: R · W',
          does: 'Two pickup models: R is electro-dynamic, W is electro-static. Two different classic characters.',
          start: 'Try both on every patch.',
        },
        {
          id: 'global',
          x: 766,
          y: 64,
          w: 132,
          h: 158,
          name: 'Global',
          does: 'Click it for Voices, Semi, Detune, Stretch, Pitch Bend and Note PB.',
          kind: 'section',
        },
        {
          id: 'volume',
          x: 782,
          y: 100,
          w: 102,
          h: 116,
          name: 'Volume',
          does: 'Electric’s output level.',
        },
        {
          id: 'icons',
          x: 30,
          y: 230,
          w: 242,
          h: 226,
          name: 'Section icons',
          does: 'The hammer, fork and pickup drawn small. Click one to show that section; the lit one is open.',
          kind: 'section',
        },
        {
          id: 'stiffness-row',
          x: 278,
          y: 230,
          w: 616,
          h: 70,
          name: 'Stiffness · Vel · Key',
          does: 'How much playing harder, and playing higher, makes the hammer stiffer and so brighter.',
        },
        {
          id: 'force-row',
          x: 278,
          y: 304,
          w: 616,
          h: 76,
          name: 'Force · Amount · Vel · Key',
          does: 'How hard the hammer hits, and how much velocity and pitch change that. Harder drives the pickup more.',
          start: 'Raise Vel so soft notes stay round and hard ones bark.',
        },
        {
          id: 'noise-row',
          x: 278,
          y: 384,
          w: 616,
          h: 74,
          name: 'Noise · Pitch · Decay · Key',
          does: 'The hammer thud’s centre pitch, how fast it fades, and how much its level follows the note.',
        },
      ],
    },
  ],
  guide: {
    useFor:
      'Electric piano parts: soft, bell-like chords, or driven keys that bark when you play hard.',
    goodOn: ['House and deep house chords', 'Neo-soul keys', 'Bell-like lines'],
    startHere: [
      'Stiffness low to middle, Force Amount in the middle with some Vel, for touch-sensitive chords.',
      'Pickup Distance fairly far and Input low, with Output up to make up the level, for a clean sound.',
      'Distance close, Input up and Output down to match, for a bark.',
      'Voices high enough that long chords are not cut off.',
    ],
    watchOut:
      'Input, Force and a close pickup all add distortion: chords can turn harsh fast, so lower Input first.',
    pairsWith: ['Chorus-Ensemble', 'Auto Pan-Tremolo', 'Phaser-Flanger', 'Reverb'],
  },
  tryThis: [
    'Raise Vel on the Force row, then play one key softly and then hard: soft notes stay round, hard ones growl.',
    'Hold a chord and sweep Symmetry slowly: the overtones shift and the tone moves from bright to hollow.',
    'Switch Type from R to W while playing: the same patch takes on a different classic electric piano character.',
  ],
  menus: [
    {
      id: 'pickup',
      title: 'Pickup type',
      where: 'Damper / Pickup, Type',
      columns: ['Type', 'What it does'],
      groups: [
        {
          rows: [
            { term: 'R', text: 'An electro-dynamic pickup model.' },
            { term: 'W', text: 'An electro-static pickup model.' },
          ],
        },
      ],
    },
    {
      id: 'display',
      title: 'Display sections',
      where: 'Click a section or its icon',
      columns: ['Section', 'What the display shows'],
      groups: [
        {
          rows: [
            {
              term: 'Hammer',
              text: '**Stiffness** and **Force** **Amount**, with **Vel** and **Key**; **Noise** **Pitch**, **Decay** and **Key**.',
            },
            {
              term: 'Fork',
              text: '**Tine** **Color**, **Decay** and **Key**; **Tone** **Decay**; **Release** for both bars.',
            },
            {
              term: 'Damper / Pickup',
              text: 'Pickup **Distance**, **Input**, **Output** and **Key**; damper **Tone**, **Level** and **Att/Rel**.',
            },
            {
              term: 'Global',
              text: '**Voices**, **Semi**, **Detune** up to 50 cents, **Stretch**, **Pitch Bend** and **Note PB**.',
            },
          ],
        },
      ],
    },
  ],
  mistakes: [
    'Turning Input up for more level: it adds distortion. Use Output for level instead.',
    'Leaving Voices low, so a sustained chord is cut off by the next one.',
    'Expecting LFOs: Electric has none. Its only modulation is the Vel and Key sliders, so add movement with effects.',
  ],
};
