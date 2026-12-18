/**
 * @file src/content/devices/amp.ts
 * @author Asifur Rahman
 * @description The device guide for Amp: hotspots on the owner's screenshot of Amp in Live 12, with
 * text checked against the Live 12 manual, section 30.1.
 */

import type { DeviceGuide } from './types';

export const AMP: DeviceGuide = {
  slug: 'amp',
  name: 'Amp',
  kind: 'audio effect',
  family: 'Distortion and colour',
  edition: 'Standard',
  what: 'Seven modelled guitar amplifiers, made with Softube, all with the same simple set of controls.',
  manualSection: '30.1',
  manualUrl: 'https://www.ableton.com/en/live-manual/12/live-audio-effect-reference/#amp',
  images: [
    {
      id: 'amp/device',
      label: 'Device',
      alt: 'Amp in Live 12: an amp picture above the seven model buttons with Blues selected, Gain, Bass, Middle, Treble and Presence knobs, and Output, Volume and Dry/Wet on the right.',
      hotspots: [
        {
          id: 'models',
          x: 26,
          y: 288,
          w: 592,
          h: 38,
          name: 'Clean · Boost · Blues · Rock · Lead · Heavy · Bass',
          does: 'The seven amp models, from clean ’60s tones to high-gain metal and a bass PA.',
          start: 'Clean or Blues on keys and synths; Lead or Heavy for real distortion.',
        },
        {
          id: 'gain',
          x: 38,
          y: 333,
          w: 94,
          h: 114,
          name: 'Gain',
          does: 'The input to the preamp: the main control for how much it distorts.',
          start: 'Around 5 for crunch; lower for clean.',
        },
        {
          id: 'bass',
          x: 172,
          y: 333,
          w: 76,
          h: 114,
          name: 'Bass',
          does: 'Low tone control. Like a real amp, the EQ knobs affect each other.',
        },
        {
          id: 'middle',
          x: 272,
          y: 333,
          w: 90,
          h: 114,
          name: 'Middle',
          does: 'Mid tone control.',
        },
        {
          id: 'treble',
          x: 382,
          y: 333,
          w: 80,
          h: 114,
          name: 'Treble',
          does: 'High tone control. Raising it can take level from the bass and mids.',
        },
        {
          id: 'presence',
          x: 502,
          y: 333,
          w: 116,
          h: 114,
          name: 'Presence',
          does: 'Extra mid-high tone in the power amp: adds or removes edge.',
        },
        {
          id: 'output',
          x: 646,
          y: 72,
          w: 96,
          h: 70,
          name: 'Output',
          does: 'Mono, or Dual for stereo processing. Dual uses twice the CPU.',
        },
        {
          id: 'volume',
          x: 646,
          y: 212,
          w: 100,
          h: 114,
          name: 'Volume',
          does: 'The power amp’s output. On Blues, Heavy and Bass, high values add distortion too.',
        },
        {
          id: 'drywet',
          x: 642,
          y: 333,
          w: 110,
          h: 114,
          name: 'Dry/Wet',
          does: 'The mix of clean and amp signal.',
        },
      ],
    },
  ],
  guide: {
    useFor: 'Guitar amp tone and grit, on guitars or on anything that needs analog dirt.',
    goodOn: ['Electric guitar', 'Bass guitar', 'Synths', 'Drums', 'Electric piano'],
    startHere: [
      'Blues, Gain 5, tone knobs at 5: a bright, slightly driven start.',
      'Clean with low Gain on electric piano or synths for gentle colour.',
      'Bass model on bass guitar for a strong low end with fuzz when pushed.',
    ],
    watchOut:
      'The tone knobs interact like a real amp: raising Treble can thin the bass, and more EQ can mean more distortion.',
    pairsWith: ['Cabinet', 'Pedal', 'Tuner', 'EQ Eight'],
  },
  tryThis: [
    'Put Amp then Cabinet on a guitar track and step through the seven models: you hear each amp’s own character with the same knob settings.',
    'Put Amp on Analog or Operator and choose Rock: the clean digital synth turns warm and gritty.',
    'Pick Heavy and turn Volume up from 5 to 10: the sound distorts more even with Gain unchanged.',
  ],
  menus: [
    {
      id: 'model',
      title: 'Model',
      where: 'Model buttons, below the amp',
      columns: ['Model', 'What it does'],
      groups: [
        {
          rows: [
            {
              term: 'Clean',
              text: 'A ’60s amp’s bright channel, as used in the British Invasion.',
            },
            { term: 'Boost', text: 'The same amp’s other channel; good for edgy rock riffs.' },
            { term: 'Blues', text: 'A bright ’70s amp, popular in country, rock and blues.' },
            { term: 'Rock', text: 'A classic 45 watt ’60s rock amp.' },
            { term: 'Lead', text: 'A high-gain metal amp’s modern channel.' },
            { term: 'Heavy', text: 'The same amp’s vintage channel; metal and grunge.' },
            { term: 'Bass', text: 'A rare ’70s PA with strong lows and fuzz at high **Volume**.' },
          ],
        },
      ],
    },
    {
      id: 'output',
      title: 'Output',
      where: 'Output switch, top right',
      columns: ['Setting', 'What it does'],
      groups: [
        {
          rows: [
            { term: 'Mono', text: 'Processes in mono.' },
            { term: 'Dual', text: 'Processes in stereo, at twice the CPU.' },
          ],
        },
      ],
    },
  ],
  mistakes: [
    'Using Amp without Cabinet and finding it fizzy: real amps play through a speaker cabinet, so put Cabinet after it.',
  ],
};
