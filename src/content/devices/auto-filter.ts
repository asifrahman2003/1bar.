/**
 * @file src/content/devices/auto-filter.ts
 * @author Asifur Rahman
 * @description The device guide for Auto Filter: hotspots on the owner's screenshot of Auto Filter in
 * Live 12, with text checked against the Live 12 manual, section 30.2.
 */

import type { DeviceGuide } from './types';

export const AUTO_FILTER: DeviceGuide = {
  slug: 'auto-filter',
  name: 'Auto Filter',
  kind: 'audio effect',
  family: 'EQ and filters',
  edition: 'Standard',
  what: 'A filter with ten types and four analog-style circuits, moved by an LFO and an envelope follower. The envelope can follow a sidechain input instead.',
  manualSection: '30.2',
  manualUrl: 'https://www.ableton.com/en/live-manual/12/live-audio-effect-reference/#auto-filter',
  images: [
    {
      id: 'auto-filter/device',
      label: 'Device',
      alt: 'Auto Filter in Live 12 with the Sidechain section open on the left, the filter controls and display in the middle, LFO and Envelope controls below, and Drive, circuit and output on the right.',
      hotspots: [
        {
          id: 'sidechain',
          x: 36,
          y: 68,
          w: 370,
          h: 394,
          name: 'Sidechain',
          does: 'Lets another track drive the envelope follower, with its own filter. The top-left triangle shows or hides it.',
          kind: 'section',
        },
        {
          id: 'listen',
          x: 42,
          y: 114,
          w: 32,
          h: 34,
          name: 'Sidechain Listen',
          does: 'Plays the sidechain signal instead of the device’s output, so you can hear what triggers it.',
        },
        {
          id: 'external',
          x: 90,
          y: 76,
          w: 166,
          h: 162,
          name: 'External · Source',
          does: 'External switches the sidechain on. Source picks the track; the box below picks Pre FX, Post FX or Post Mixer.',
          start: 'Pick the kick track to make the filter pump with it.',
        },
        {
          id: 'mix',
          x: 90,
          y: 292,
          w: 166,
          h: 64,
          name: 'Mix',
          does: 'The blend of external and internal signal driving the envelope. 100% follows only the sidechain.',
        },
        {
          id: 'scgain',
          x: 90,
          y: 396,
          w: 166,
          h: 62,
          name: 'SC Gain',
          does: 'How hard the sidechain drives the envelope. It does not make the sidechain audible.',
        },
        {
          id: 'scfilter',
          x: 274,
          y: 76,
          w: 124,
          h: 126,
          name: 'SC Filter · Type',
          does: 'Filters the sidechain so the envelope reacts to one frequency range only. Type picks the filter shape.',
          start: 'A low-pass on a full drum bus makes it follow just the kick.',
        },
        {
          id: 'scfreq',
          x: 286,
          y: 238,
          w: 100,
          h: 118,
          name: 'Freq (SC Filter)',
          does: 'The sidechain filter’s frequency.',
        },
        {
          id: 'scres',
          x: 274,
          y: 396,
          w: 124,
          h: 62,
          name: 'Res (SC Filter)',
          does: 'How wide or narrow the sidechain filter is.',
        },
        {
          id: 'freq',
          x: 418,
          y: 74,
          w: 128,
          h: 150,
          name: 'Freq',
          does: 'The cutoff. The DJ filter shows Control here instead, and Vowel shows Pitch.',
          start: 'Sweep it while the track plays: the classic filter build.',
        },
        {
          id: 'type',
          x: 418,
          y: 248,
          w: 124,
          h: 72,
          name: 'Filter Type · 12/24',
          does: 'Picks one of ten filter types. 12 and 24 set the slope; Morph offers 6, 12, 24 and 48.',
          start: 'Low-pass at 24 for a clear, strong sweep.',
        },
        {
          id: 'res',
          x: 418,
          y: 342,
          w: 128,
          h: 118,
          name: 'Res',
          does: 'A peak at the cutoff. The Vowel filter shows Formant here; Resampling has none.',
          start: 'Around 30% for a sweep you can hear without whistling.',
        },
        {
          id: 'display',
          x: 556,
          y: 68,
          w: 698,
          h: 210,
          name: 'Filter display',
          does: 'The filter curve, the moving left and right curves, and the output spectrum. Drag the handle for Freq and Res.',
          kind: 'section',
        },
        {
          id: 'stereo',
          x: 642,
          y: 286,
          w: 92,
          h: 32,
          name: 'Phase / Spin',
          does: 'The LFO stereo mode. Phase offsets the left and right LFOs; Spin runs them at slightly different rates.',
        },
        {
          id: 'phase',
          x: 760,
          y: 286,
          w: 92,
          h: 32,
          name: 'LFO Phase',
          does: 'How far apart the left and right LFOs are, in degrees. 180° makes them move opposite ways.',
          start: '90° to 180° for a filter that swirls across the speakers.',
        },
        {
          id: 'offset',
          x: 894,
          y: 286,
          w: 96,
          h: 32,
          name: 'Phase Offset',
          does: 'Where in its wave the LFO starts. Only works when the LFO is synced to the tempo.',
        },
        {
          id: 'quant',
          x: 1028,
          y: 286,
          w: 166,
          h: 32,
          name: 'Quantization · Steps',
          does: 'Makes the LFO move in steps: a set number per cycle (Steps), or one per beat value (S&H).',
        },
        {
          id: 'amount',
          x: 576,
          y: 340,
          w: 120,
          h: 120,
          name: 'Amount',
          does: 'How far the LFO moves the filter. At 0% the LFO does nothing.',
          start: '20 to 40% for movement you feel more than hear.',
        },
        {
          id: 'rate',
          x: 710,
          y: 340,
          w: 108,
          h: 120,
          name: 'Rate',
          does: 'The LFO’s speed, in hertz, seconds or beat values, set by Mode. In Time mode it reads Time.',
        },
        {
          id: 'wave',
          x: 830,
          y: 340,
          w: 220,
          h: 120,
          name: 'Wave · Morph · Mode',
          does: 'Wave picks the LFO shape, Morph reshapes it (Smooth for S&H), and Mode sets how Rate counts.',
          start: 'Sine, and a synced Mode, for a sweep that sits on the beat.',
        },
        {
          id: 'envelope',
          x: 1064,
          y: 334,
          w: 188,
          h: 126,
          name: 'Envelope',
          does: 'How far, and which way, the input’s level moves the cutoff. Select it to see attack, release and hold.',
          start: 'Turn it up on drums for a filter that opens on every hit.',
        },
        {
          id: 'drive',
          x: 1264,
          y: 74,
          w: 130,
          h: 116,
          name: 'Drive',
          does: 'Pushes the signal into the filter. More Drive, more distortion.',
        },
        {
          id: 'circuit',
          x: 1264,
          y: 196,
          w: 124,
          h: 34,
          name: 'Circuit',
          does: 'The filter’s analog character: SVF, DFM, MS2 or PRD. Only for the low-pass, high-pass, band-pass, notch and Morph types.',
        },
        {
          id: 'clip',
          x: 1264,
          y: 246,
          w: 128,
          h: 36,
          name: 'Clip',
          does: 'Soft-clips the output to catch peaks from high resonance. The light flashes when it clips.',
        },
        {
          id: 'output',
          x: 1264,
          y: 286,
          w: 126,
          h: 34,
          name: 'Output',
          does: 'The level after the filter, to make up for Drive or resonance.',
        },
        {
          id: 'drywet',
          x: 1264,
          y: 340,
          w: 128,
          h: 120,
          name: 'Dry/Wet',
          does: 'The balance of filtered and unfiltered sound.',
        },
      ],
    },
  ],
  guide: {
    useFor:
      'Filter sweeps for builds and breakdowns, rhythmic filter movement, and a filter that reacts to the track’s level.',
    goodOn: ['Builds and breakdowns', 'Pads and chords', 'Drum loops', 'Basslines'],
    startHere: [
      'Low-pass, 24, Freq at 10 kHz, then automate Freq down for a breakdown.',
      'High-pass, Freq at 300 Hz on a reverb return, to keep the tail out of the low end.',
      'Band-pass, Amount 40%, Rate synced to 1/8, for a pulsing chord.',
      'Envelope up and Res at 30% on a bass for an auto-wah.',
    ],
    watchOut:
      'High Res and Drive get loud and harsh fast. Turn on Clip and use Output to keep the level in check.',
    pairsWith: ['Utility', 'Reverb', 'Delay', 'Saturator'],
  },
  tryThis: [
    'Put Auto Filter on a chord loop, pick Low-pass and turn Freq slowly down: the sound darkens and thins, like a breakdown.',
    'Set Amount to 50% and Rate synced to 1/4: the filter now opens and closes on every beat.',
    'Raise Phase to 180°: the filter moves opposite ways in each speaker, so the sound swirls across the stereo field.',
  ],
  menus: [
    {
      id: 'filter',
      title: 'Filter Type',
      where: 'Chooser under Freq',
      columns: ['Type', 'What it does'],
      groups: [
        {
          label: 'Classic',
          rows: [
            { term: 'Low-pass', text: 'Cuts above the cutoff; darkens the sound.' },
            {
              term: 'High-pass',
              text: 'Cuts below the cutoff; thins the sound and clears rumble.',
            },
            { term: 'Band-pass', text: 'Keeps only a band around the cutoff; focused and nasal.' },
            {
              term: 'Notch',
              text: 'Cuts a narrow band around the cutoff; a light, phaser-like dip.',
            },
          ],
        },
        {
          label: 'Sweeps',
          rows: [
            {
              term: 'Morph',
              text: '**Morph** slides it from low-pass through band-pass to high-pass.',
            },
            {
              term: 'DJ',
              text: 'One **Control** knob: below zero is low-pass, above zero high-pass.',
            },
          ],
        },
        {
          label: 'Character',
          rows: [
            {
              term: 'Comb',
              text: 'Peaks or notches at multiples of the cutoff; **Morph** picks which. Flanger-like when moved.',
            },
            {
              term: 'Resampling',
              text: 'Resamples at a rate set by **Freq**; gritty aliasing, no **Res**.',
            },
            {
              term: 'Notch + LP',
              text: 'A notch and a low-pass together; **Morph** moves the notch.',
            },
            {
              term: 'Vowel',
              text: 'Vowel-like formants; **Pitch** shifts them, **Formant** picks a, e, i, o or u.',
            },
          ],
        },
      ],
    },
    {
      id: 'circuit',
      title: 'Circuit',
      where: 'Chooser under Drive',
      columns: ['Circuit', 'What it does'],
      groups: [
        {
          rows: [
            { term: 'SVF', text: 'Clean, until you add **Drive**.' },
            { term: 'DFM', text: 'Feeds back its own distortion; from subtle to warm drive.' },
            {
              term: 'MS2',
              text: 'Soft-clips its resonance; modelled on a Japanese semi-modular monosynth.',
            },
            {
              term: 'PRD',
              text: 'A ladder filter with no resonance limit; modelled on an American monosynth.',
            },
          ],
        },
      ],
    },
    {
      id: 'lfo-wave',
      title: 'LFO Wave',
      where: 'LFO section, Wave chooser',
      columns: ['Wave', 'Movement'],
      groups: [
        {
          rows: [
            { term: 'Sine', text: 'Smooth, rounded movement.' },
            { term: 'Triangle', text: 'Even up and down, with sharper turns.' },
            { term: 'Saw', text: 'A ramp that jumps back each cycle.' },
            { term: 'Square', text: 'Jumps between two settings.' },
            { term: 'Ramp Up', text: 'Rises each cycle, then jumps back.' },
            { term: 'Ramp Down', text: 'Falls each cycle, then jumps back.' },
            { term: 'Wander', text: 'Drifts randomly; **Spin** has no effect.' },
            { term: 'S&H', text: 'A new random value each step; **Morph** becomes **Smooth**.' },
          ],
        },
      ],
    },
    {
      id: 'lfo-stereo',
      title: 'LFO stereo mode',
      where: 'Display, bottom left',
      columns: ['Mode', 'What it does'],
      groups: [
        {
          rows: [
            { term: 'Phase', text: 'Same speed in both channels, offset by **LFO Phase**.' },
            { term: 'Spin', text: 'Left and right run at slightly different speeds.' },
          ],
        },
      ],
    },
    {
      id: 'lfo-quant',
      title: 'LFO quantization',
      where: 'Display, bottom right',
      columns: ['Mode', 'What it does'],
      groups: [
        {
          rows: [
            { term: 'None', text: 'No quantization; the LFO moves smoothly.' },
            { term: 'Steps', text: 'Splits each LFO cycle into a set number of steps.' },
            { term: 'S&H', text: 'Holds each value for a beat value you set.' },
          ],
        },
      ],
    },
    {
      id: 'envelope',
      title: 'Envelope settings',
      where: 'Display, with Envelope selected',
      columns: ['Control', 'What it does'],
      groups: [
        {
          rows: [
            {
              term: 'Attack',
              text: 'How fast the envelope rises with the input. Higher is looser and slower.',
            },
            { term: 'Hold', text: 'When on, the full attack finishes before the release starts.' },
            {
              term: 'Release',
              text: 'How fast the envelope falls back. Higher makes a longer tail.',
            },
            { term: 'S&H', text: 'Steps the envelope to a beat value set with its rate slider.' },
          ],
        },
      ],
    },
    {
      id: 'mono-sc',
      title: 'Mono Sidechain',
      where: 'Title bar context menu',
      columns: ['Setting', 'What it does'],
      groups: [
        {
          rows: [
            {
              term: 'On',
              text: 'The default: the sidechain is summed to mono, so both channels move alike.',
            },
            {
              term: 'Off',
              text: 'The sidechain stays stereo, so left and right can move differently.',
            },
          ],
        },
      ],
    },
    {
      id: 'sc-filter',
      title: 'SC Filter Type',
      where: 'Sidechain, under SC Filter',
      columns: ['Type', 'What it does'],
      groups: [
        {
          label: 'EQ',
          rows: [
            { term: 'Low-shelf', text: 'Boosts or cuts below **Freq** by the **Shelf Gain**.' },
            { term: 'Peak', text: 'Boosts or cuts around **Freq** by the **Peak Gain**.' },
            { term: 'High-shelf', text: 'Boosts or cuts above **Freq** by the **Shelf Gain**.' },
          ],
        },
        {
          label: 'Filters',
          rows: [
            { term: 'Low-pass', text: 'Only the lows drive the envelope.' },
            { term: 'Band-pass', text: 'Only a band around **Freq** drives the envelope.' },
            { term: 'High-pass', text: 'Only the highs drive the envelope.' },
          ],
        },
      ],
    },
  ],
  mistakes: [
    'Pushing Res and Drive with Clip off, then getting a sudden loud peak as the filter sweeps.',
    'Expecting Phase Offset to do something while Rate is in hertz: it only works when the LFO is synced.',
    'Picking MS2 or PRD with the Comb or Vowel filter: circuits only change the basic filter types.',
  ],
};
