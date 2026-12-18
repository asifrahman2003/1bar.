/**
 * @file src/content/devices/resonators.ts
 * @author Asifur Rahman
 * @description The device guide for Resonators: hotspots on the owner's screenshot of Resonators in
 * Live 12, with text checked against the Live 12 manual, section 30.31.
 */

import type { DeviceGuide } from './types';

export const RESONATORS: DeviceGuide = {
  slug: 'resonators',
  name: 'Resonators',
  kind: 'audio effect',
  family: 'Pitch, spectral and resonance',
  edition: 'Standard',
  what: 'Five tuned resonators side by side that make any input ring at chosen pitches, from plucked strings to vocoder-like chords.',
  manualSection: '30.31',
  manualUrl: 'https://www.ableton.com/en/live-manual/12/live-audio-effect-reference/#resonators',
  images: [
    {
      id: 'resonators/device',
      label: 'Device',
      alt: 'Resonators in Live 12: Filter with Frequency and four type buttons, Mode A with Decay, Const and Color, resonator I with Note C2 and resonators II to V with Pitch, Gain and fine tuning, and Width, Output and Dry/Wet.',
      hotspots: [
        {
          id: 'scale',
          x: 806,
          y: 30,
          w: 34,
          h: 34,
          name: 'Use Current Scale',
          does: 'Tunes the resonators in scale degrees of the clip’s scale.',
        },
        {
          id: 'filter',
          x: 58,
          y: 76,
          w: 90,
          h: 66,
          name: 'Filter',
          does: 'Switches on the filter the input passes through before the resonators.',
        },
        {
          id: 'frequency',
          x: 34,
          y: 166,
          w: 132,
          h: 118,
          name: 'Frequency',
          does: 'The filter’s cutoff.',
        },
        {
          id: 'ftype',
          x: 62,
          y: 310,
          w: 70,
          h: 154,
          name: 'Filter type',
          does: 'Picks the filter shape: low-pass, band-pass, high-pass or notch.',
        },
        {
          id: 'mode',
          x: 182,
          y: 76,
          w: 82,
          h: 66,
          name: 'Mode',
          does: 'A sounds more realistic. B is interesting with resonator I tuned low.',
        },
        {
          id: 'decay',
          x: 182,
          y: 152,
          w: 82,
          h: 120,
          name: 'Decay',
          does: 'How long the resonators ring. Low notes ring longer than high ones, like a real string.',
          start: 'Longer for tonal pads; short for plucks.',
        },
        {
          id: 'const',
          x: 182,
          y: 290,
          w: 82,
          h: 38,
          name: 'Const',
          does: 'Gives every pitch the same decay time.',
        },
        {
          id: 'color',
          x: 182,
          y: 342,
          w: 82,
          h: 120,
          name: 'Color',
          does: 'The brightness of the ringing.',
        },
        {
          id: 'res1',
          x: 288,
          y: 76,
          w: 100,
          h: 388,
          name: 'I · Note · Output',
          does: 'Resonator I: on/off, the root Note for all five, fine tuning in cents, and its level.',
          start: 'Set Note to your song’s root, e.g. C2.',
          kind: 'section',
        },
        {
          id: 'res25',
          x: 406,
          y: 76,
          w: 428,
          h: 388,
          name: 'II · III · IV · V',
          does: 'Four more resonators, each on/off, Pitch up to ±24 semitones from Note, fine tuning and Gain.',
          start: '+4, +7 and +12 st make a major chord with the root.',
          kind: 'section',
        },
        {
          id: 'width',
          x: 856,
          y: 76,
          w: 92,
          h: 118,
          name: 'Width',
          does: 'Stereo width of resonators II to V. 0% makes them mono.',
        },
        {
          id: 'output',
          x: 852,
          y: 202,
          w: 98,
          h: 128,
          name: 'Output',
          does: 'The level of the resonated signal.',
        },
        {
          id: 'drywet',
          x: 852,
          y: 342,
          w: 98,
          h: 120,
          name: 'Dry/Wet',
          does: 'The mix of clean and resonated signal.',
          start: '30 to 50% to keep the original under the ring.',
        },
      ],
    },
  ],
  guide: {
    useFor:
      'Tuning unpitched sounds to a chord: drums, noise, speech and textures that ring in key.',
    goodOn: ['Drum loops', 'Noise and risers', 'Vocals and speech', 'Field recordings'],
    startHere: [
      'Note on the song’s root, II +4, III +7, IV +12, V off: a major chord.',
      'Decay around halfway, Color around 90, Dry/Wet 40%.',
      'Use Current Scale on so the pitches stay in the clip’s scale.',
    ],
    watchOut:
      'Resonator I gets both channels, II and IV the left, III and V the right. Turning one off shifts the stereo balance.',
    pairsWith: ['Corpus', 'Auto Filter', 'Reverb', 'EQ Eight'],
  },
  tryThis: [
    'Put Resonators on a drum loop and set Note to your song’s root: the drums ring in tune with the track.',
    'Raise Decay slowly: the short ring stretches into a sustained, chord-like drone under the beat.',
    'Feed it white noise and play with the II to V Pitch knobs: you hear chords appear out of the noise.',
  ],
  menus: [
    {
      id: 'mode',
      title: 'Mode',
      where: 'Mode switch, above Decay',
      columns: ['Mode', 'What it does'],
      groups: [
        {
          rows: [
            { term: 'A', text: 'More realistic resonance.' },
            { term: 'B', text: 'Especially interesting with resonator I’s **Note** set low.' },
          ],
        },
      ],
    },
    {
      id: 'filter-type',
      title: 'Filter type',
      where: 'Filter section, bottom left',
      columns: ['Type', 'What it does'],
      groups: [
        {
          rows: [
            { term: 'Low-pass', text: 'Cuts the input above **Frequency**.' },
            { term: 'High-pass', text: 'Cuts the input below **Frequency**.' },
            { term: 'Band-pass', text: 'Keeps a band around **Frequency**.' },
            { term: 'Notch', text: 'Cuts a narrow band at **Frequency**.' },
          ],
        },
      ],
    },
  ],
  mistakes: [
    'Leaving Note on a pitch outside your key: the whole track rings out of tune. Match it to the root.',
  ],
};
