/**
 * @file src/content/devices/vocoder.ts
 * @author Asifur Rahman
 * @description The device guide for Vocoder: hotspots on the owner's screenshot of Vocoder in Live 12,
 * with text checked against the Live 12 manual, section 30.42.
 */

import type { DeviceGuide } from './types';

export const VOCODER: DeviceGuide = {
  slug: 'vocoder',
  name: 'Vocoder',
  kind: 'audio effect',
  family: 'Pitch, spectral and resonance',
  edition: 'Standard',
  what: 'Puts the rhythm and shape of one sound, usually a voice, onto the tone of another, usually a synth: the talking-synth sound.',
  note: 'robot-vocals',
  manualSection: '30.42',
  manualUrl: 'https://www.ableton.com/en/live-manual/12/live-audio-effect-reference/#vocoder',
  images: [
    {
      id: 'vocoder/device',
      label: 'Device',
      alt: 'Vocoder in Live 12: the Carrier chooser set to Noise with Enhance and a noise X-Y pad, Unvoiced and Sens., the band display with Bands, Range, Width, Gate and Output, and Depth, Attack, Release, Formant and Dry/Wet.',
      hotspots: [
        {
          id: 'carrier',
          x: 1118,
          y: 118,
          w: 218,
          h: 36,
          name: 'Carrier',
          does: 'The sound that gets shaped: Noise, External, Modulator or Pitch Tracking.',
          start: 'External, with a synth track picked, for the classic robot voice.',
        },
        {
          id: 'enhance',
          x: 1222,
          y: 84,
          w: 114,
          h: 32,
          name: 'Enhance',
          does: 'Brightens the result by evening out the carrier’s spectrum and dynamics.',
          start: 'On when an external synth sounds dull.',
        },
        {
          id: 'noisepad',
          x: 1118,
          y: 160,
          w: 218,
          h: 176,
          name: 'Noise X-Y',
          does: 'With the Noise carrier: left lowers the noise’s sample rate, down makes it less dense.',
        },
        {
          id: 'unvoiced',
          x: 1118,
          y: 348,
          w: 114,
          h: 118,
          name: 'Unvoiced',
          does: 'A noise source for pitchless sounds like “s” and “f”, so words stay clear.',
        },
        {
          id: 'sens',
          x: 1236,
          y: 348,
          w: 100,
          h: 118,
          name: 'Sens. · Fast',
          does: 'How easily unvoiced sounds are detected, and how fast it switches between voiced and unvoiced.',
        },
        {
          id: 'display',
          x: 1350,
          y: 84,
          w: 550,
          h: 272,
          name: 'Band display',
          does: 'Each band’s level. Click in it to turn bands down.',
          kind: 'section',
        },
        {
          id: 'bands',
          x: 1352,
          y: 362,
          w: 100,
          h: 60,
          name: 'Bands',
          does: 'How many filters. More bands follow the voice more closely but use more CPU.',
          start: '20 to 40 for clear words.',
        },
        {
          id: 'range',
          x: 1458,
          y: 362,
          w: 114,
          h: 98,
          name: 'Range',
          does: 'The lowest and highest frequency the bands cover.',
          start: 'Narrow it if the result is too piercing or too boomy.',
        },
        {
          id: 'width',
          x: 1578,
          y: 362,
          w: 86,
          h: 60,
          name: 'Width',
          does: 'The bands’ bandwidth. 100% is most accurate; other values sound stranger.',
        },
        {
          id: 'precise',
          x: 1578,
          y: 426,
          w: 100,
          h: 34,
          name: 'Precise',
          does: 'Precise: all bands equal. Retro: bands get narrower and louder higher up.',
        },
        {
          id: 'gate',
          x: 1680,
          y: 362,
          w: 92,
          h: 60,
          name: 'Gate',
          does: 'Silences bands below this level.',
        },
        {
          id: 'output',
          x: 1782,
          y: 362,
          w: 96,
          h: 60,
          name: 'Output',
          does: 'Boosts or cuts the output.',
        },
        {
          id: 'depth',
          x: 1916,
          y: 86,
          w: 98,
          h: 128,
          name: 'Depth',
          does: 'How much of the voice’s shape is put on the carrier. 100% is classic vocoding.',
        },
        {
          id: 'attack',
          x: 1916,
          y: 228,
          w: 98,
          h: 118,
          name: 'Attack',
          does: 'How fast it follows the voice getting louder. Very fast keeps transients but can distort.',
        },
        {
          id: 'release',
          x: 1916,
          y: 352,
          w: 98,
          h: 114,
          name: 'Release',
          does: 'How fast it follows the voice getting quieter.',
        },
        {
          id: 'channels',
          x: 2028,
          y: 84,
          w: 100,
          h: 108,
          name: 'Mono · Stereo · L/R',
          does: 'Mono: both signals mono. Stereo: carrier in stereo. L/R: both in stereo.',
        },
        {
          id: 'formant',
          x: 2024,
          y: 218,
          w: 108,
          h: 128,
          name: 'Formant',
          does: 'Shifts the carrier’s bands up or down. With a voice, small moves change its apparent size or gender.',
        },
        {
          id: 'drywet',
          x: 2024,
          y: 352,
          w: 108,
          h: 114,
          name: 'Dry/Wet',
          does: 'The mix of the dry voice and the vocoded sound.',
        },
      ],
    },
  ],
  guide: {
    useFor: 'Robot voices and singing synths: your voice gives the words, a synth gives the notes.',
    goodOn: ['Vocals and speech', 'Drum loops as the modulator', 'Pads as the carrier'],
    startHere: [
      'Vocoder on the vocal track, Carrier External, the synth track picked, Post FX.',
      'A bright sawtooth synth as the carrier, so the words are clear.',
      'Pitch Tracking carrier for a one-track robot voice that follows your pitch.',
      'Carrier Modulator, Depth 100%, Enhance on, then turn Formant: a formant shifter.',
    ],
    watchOut:
      'With External, you only hear the result where the voice and the synth play together. Solo the vocal track to hear it alone.',
    pairsWith: ['Auto Shift', 'Analog', 'Chorus-Ensemble', 'Reverb'],
  },
  tryThis: [
    'Put Vocoder on a vocal, set Carrier to External and pick a track playing sawtooth chords: the voice now sings your chords.',
    'Raise Unvoiced and switch on Enhance: the “s” and “t” sounds come through and the words get clearer.',
    'Set Carrier to Modulator, Depth 100%, Enhance on, and turn Formant: the voice sounds bigger or smaller without changing pitch.',
  ],
  menus: [
    {
      id: 'carrier',
      title: 'Carrier',
      where: 'Carrier chooser, top left',
      columns: ['Source', 'What it does'],
      groups: [
        {
          rows: [
            { term: 'Noise', text: 'The built-in noise generator, shaped in the X-Y display.' },
            { term: 'External', text: 'Another track or input; the classic robot-voice setup.' },
            {
              term: 'Modulator',
              text: 'The voice itself, resynthesised; good as a formant shifter.',
            },
            {
              term: 'Pitch Tracking',
              text: 'An oscillator that follows the voice’s pitch; best on single melodies.',
            },
          ],
        },
      ],
    },
    {
      id: 'unvoiced-speed',
      title: 'Unvoiced detection speed',
      where: 'Fast · Slow switch, under Sens.',
      columns: ['Setting', 'What it does'],
      groups: [
        {
          rows: [
            { term: 'Fast', text: 'Switches quickly between voiced and unvoiced sounds.' },
            { term: 'Slow', text: 'Switches more slowly between voiced and unvoiced sounds.' },
          ],
        },
      ],
    },
    {
      id: 'pitch-osc',
      title: 'Pitch Tracking oscillator',
      where: 'Under Carrier, with Pitch Tracking',
      columns: ['Setting', 'What it does'],
      groups: [
        {
          rows: [
            {
              term: 'Sawtooth',
              text: 'A saw wave that follows the voice’s pitch; **Pitch** sets coarse tuning.',
            },
            {
              term: 'Pulse',
              text: 'Choose one of three pulse waves; **Pitch** sets coarse tuning.',
            },
            {
              term: 'High · Low',
              text: '**High** and **Low** limit the pitch range the oscillator tries to follow.',
            },
          ],
        },
      ],
    },
    {
      id: 'filter-mode',
      title: 'Filter mode',
      where: 'Precise · Retro switch, under Width',
      columns: ['Mode', 'What it does'],
      groups: [
        {
          rows: [
            { term: 'Precise', text: 'All bands have the same gain and bandwidth.' },
            { term: 'Retro', text: 'Bands get narrower and louder at higher frequencies.' },
          ],
        },
      ],
    },
    {
      id: 'channels',
      title: 'Channels',
      where: 'Mono · Stereo · L/R, top right',
      columns: ['Setting', 'What it does'],
      groups: [
        {
          rows: [
            { term: 'Mono', text: 'Carrier and modulator both mono.' },
            { term: 'Stereo', text: 'Mono modulator, stereo carrier.' },
            { term: 'L/R', text: 'Carrier and modulator both in stereo.' },
          ],
        },
      ],
    },
  ],
  mistakes: [
    'Using a dull, filtered synth as the carrier: the words become hard to hear. Use a bright, harmonically rich sound.',
    'Putting Vocoder on the synth track instead of the vocal track: it goes on the voice, the modulator.',
  ],
};
