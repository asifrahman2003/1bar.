/**
 * @file src/content/devices/drum-sampler.ts
 * @author Asifur Rahman
 * @description The device guide for Drum Sampler: hotspots on the owner's screenshot of Drum
 * Sampler in Live 12, with text checked against the Live 12 manual, section 32.4.
 */

import type { DeviceGuide } from './types';

export const DRUM_SAMPLER: DeviceGuide = {
  slug: 'drum-sampler',
  name: 'Drum Sampler',
  kind: 'instrument',
  family: 'Samplers and drums',
  edition: 'Intro',
  what: 'A one-shot sampler made for Drum Rack pads: start and length, an attack-hold-decay envelope, pitch, a filter, and nine playback effects.',
  manualSection: '32.4',
  manualUrl: 'https://www.ableton.com/en/live-manual/12/live-instrument-reference/#drum-sampler',
  images: [
    {
      id: 'drum-sampler/device',
      label: 'Device',
      alt: 'Drum Sampler in Live 12 with no sample loaded: the waveform display and envelope on the left, the playback effect pad in the middle, then the filter and global controls.',
      hotspots: [
        {
          id: 'display',
          x: 28,
          y: 68,
          w: 600,
          h: 204,
          name: 'Drop Sample Here',
          does: 'Drop or double-click a sample to load it. Hover for similar-sample swap buttons and hot-swap.',
          kind: 'section',
        },
        {
          id: 'hotswap',
          x: 590,
          y: 233,
          w: 32,
          h: 30,
          name: 'Hot-Swap',
          does: 'Opens the Hot-Swap browser so you can replace the loaded sample with another one.',
        },
        {
          id: 'startlen',
          x: 30,
          y: 280,
          w: 570,
          h: 40,
          name: 'Start · Length · Gain',
          does: 'Where playback starts, how much of the sample plays, and the sample’s level.',
          start: 'Shorten Length to tighten a long hit.',
        },
        {
          id: 'ahd',
          x: 34,
          y: 338,
          w: 362,
          h: 118,
          name: 'Attack · Hold · Decay',
          does: 'The envelope: fade-in time, how long it stays at full level, and the fade-out.',
          start: 'Hold inf plays the whole sample; shorter Hold and Decay make it snappier.',
          kind: 'section',
        },
        {
          id: 'transp',
          x: 410,
          y: 336,
          w: 214,
          h: 78,
          name: 'Transp · Detune',
          does: 'Tunes the sample up to 48 semitones either way, and by up to 50 cents.',
          start: 'Tune kicks and toms to the track’s key.',
        },
        {
          id: 'mode',
          x: 410,
          y: 420,
          w: 214,
          h: 40,
          name: 'Mode',
          does: 'Trigger plays through the Hold time whatever the note length. Gate fades out when the note ends.',
          start: 'Trigger for most drums; Gate for hats you want to choke with note length.',
        },
        {
          id: 'xy',
          x: 638,
          y: 68,
          w: 250,
          h: 206,
          name: 'X/Y pad',
          does: 'Drag up and down for the effect’s first control, left and right for the second.',
          kind: 'section',
        },
        {
          id: 'fx',
          x: 640,
          y: 282,
          w: 240,
          h: 38,
          name: 'FX · Stretch',
          does: 'Switches the playback effect on and picks one of nine.',
        },
        {
          id: 'fxparams',
          x: 642,
          y: 338,
          w: 238,
          h: 118,
          name: 'Factor · Grain',
          does: 'The chosen effect’s two controls. For Stretch: how much to stretch, and the grain size.',
        },
        {
          id: 'filter',
          x: 900,
          y: 74,
          w: 124,
          h: 110,
          name: 'Filter',
          does: 'Switches the filter on and picks 12 dB low-pass, 24 dB low-pass, 24 dB high-pass or peak.',
        },
        {
          id: 'res',
          x: 914,
          y: 200,
          w: 96,
          h: 120,
          name: 'Res',
          does: 'Resonance at the cutoff. With the peak filter this becomes the boost or cut.',
        },
        {
          id: 'freq',
          x: 904,
          y: 338,
          w: 114,
          h: 118,
          name: 'Freq',
          does: 'The filter’s frequency.',
          start: 'High-pass around 100 Hz on hats and claps.',
        },
        {
          id: 'volume',
          x: 1040,
          y: 74,
          w: 124,
          h: 116,
          name: 'Volume',
          does: 'The output level, from -36 to +36 dB.',
        },
        {
          id: 'pan',
          x: 1040,
          y: 190,
          w: 122,
          h: 36,
          name: 'Pan',
          does: 'The hit’s place in the stereo field. C is the centre.',
        },
        {
          id: 'velvol',
          x: 1040,
          y: 242,
          w: 122,
          h: 62,
          name: 'Vel > Vol',
          does: 'How much velocity changes the volume.',
          start: '35% keeps some dynamics; 0% makes every hit equal.',
        },
        {
          id: 'mod',
          x: 1038,
          y: 318,
          w: 126,
          h: 138,
          name: 'Mod',
          does: 'Velocity or Slide moves a target you pick, by the amount below.',
          start: 'Velocity to Filter, so soft hits are darker.',
        },
      ],
    },
  ],
  guide: {
    useFor:
      'Shaping single drum hits on Drum Rack pads: length, pitch, tone and a quick effect per hit.',
    goodOn: ['Kicks', 'Snares and claps', 'Hats', 'Percussion one-shots'],
    startHere: [
      'Mode Trigger with Hold at inf, so the whole hit plays.',
      'Shorten Decay until the hit stops ringing into the next one.',
      'Transp to tune kicks and toms to the key.',
      'Mod Velocity to Filter, with a small amount, for natural dynamics.',
    ],
    watchOut:
      'Pitch and the playback effects follow the note you play, so a pad on a different note sounds different.',
    pairsWith: ['Drum Rack', 'Drum Buss', 'Saturator', 'EQ Eight'],
  },
  tryThis: [
    'Load a kick, pick the Pitch Env effect and raise its amount: the kick gets a deeper, punchier drop at the start.',
    'Load a snare and choose 8-Bit: it turns crunchy and lo-fi, like an old drum machine.',
    'Load a kick, choose Sub Osc and raise the amount: a low tone layers under the hit for more weight.',
  ],
  menus: [
    {
      id: 'fx',
      title: 'Playback effect',
      where: 'FX chooser, below the X/Y pad',
      columns: ['Effect', 'What it does'],
      groups: [
        {
          label: 'Time and pitch',
          rows: [
            {
              term: 'Stretch',
              text: 'Changes length without changing pitch; **Factor** sets the stretch, **Grain** the grain size.',
            },
            { term: 'Loop', text: 'Repeats a short part of the sample.' },
            {
              term: 'Pitch Env',
              text: 'Sweeps the pitch at the start, then returns to the set pitch.',
            },
          ],
        },
        {
          label: 'Dynamics and lo-fi',
          rows: [
            { term: 'Punch', text: 'Ducks after the hit so the transient stands out.' },
            { term: '8-Bit', text: 'Lower sample rate and bit depth, for an old-chip sound.' },
          ],
        },
        {
          label: 'Modulation',
          rows: [
            { term: 'FM', text: 'A sine wave modulates the sample’s pitch.' },
            {
              term: 'Ring Mod',
              text: 'Low frequencies give tremolo; high ones give metallic tones.',
            },
          ],
        },
        {
          label: 'Layers',
          rows: [
            { term: 'Sub Osc', text: 'Layers a 30 to 120 Hz sub tone under the sample.' },
            { term: 'Noise', text: 'Layers filtered noise with the sample.' },
          ],
        },
      ],
    },
    {
      id: 'filter',
      title: 'Filter type',
      where: 'Filter section, below Filter',
      columns: ['Type', 'What it does'],
      groups: [
        {
          rows: [
            { term: '12 dB low-pass', text: 'A gentle cut of the highs above **Freq**.' },
            { term: '24 dB low-pass', text: 'A steeper cut of the highs above **Freq**.' },
            { term: '24 dB high-pass', text: 'A steep cut of the lows below **Freq**.' },
            { term: 'Peak', text: 'Boosts or cuts a band around **Freq**.' },
          ],
        },
      ],
    },
    {
      id: 'env-mode',
      title: 'Envelope mode',
      where: 'Mode switch, below Detune',
      columns: ['Mode', 'What it does'],
      groups: [
        {
          rows: [
            { term: 'Trigger', text: 'Plays for the **Hold** time, whatever the note length.' },
            { term: 'Gate', text: 'Fades out with **Decay** as soon as the note ends.' },
          ],
        },
      ],
    },
    {
      id: 'mod-source',
      title: 'Mod source',
      where: 'Mod switch, global section',
      columns: ['Source', 'What it does'],
      groups: [
        {
          rows: [
            { term: 'Velocity', text: 'How hard you play moves the target.' },
            { term: 'Slide', text: 'MPE slide moves the target.' },
          ],
        },
      ],
    },
    {
      id: 'mod-target',
      title: 'Mod target',
      where: 'Mod chooser, global section',
      columns: ['Target', 'What it moves'],
      groups: [
        {
          rows: [
            { term: 'Filter', text: 'The filter cutoff, **Freq**.' },
            { term: 'Attack', text: 'The envelope’s **Attack** time.' },
            { term: 'Hold', text: 'The envelope’s **Hold** time.' },
            { term: 'Decay', text: 'The envelope’s **Decay** time.' },
            {
              term: 'FX1',
              text: 'The playback effect’s first control, such as **Factor** for Stretch.',
            },
            {
              term: 'FX2',
              text: 'The playback effect’s second control, such as **Grain** for Stretch.',
            },
          ],
        },
      ],
    },
  ],
  mistakes: [
    'Setting Mode to Gate with short MIDI notes: the hit gets cut off early.',
    'Turning up Gain and Volume together: the hit clips the track. Check the meter.',
  ],
};
