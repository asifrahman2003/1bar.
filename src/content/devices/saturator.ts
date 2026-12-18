/**
 * @file src/content/devices/saturator.ts
 * @author Asifur Rahman
 * @description The device guide for Saturator: hotspots on the owner's screenshot of Saturator in
 * Live 12, with text checked against the Live 12 manual, section 30.34.
 */

import type { DeviceGuide } from './types';

export const SATURATOR: DeviceGuide = {
  slug: 'saturator',
  name: 'Saturator',
  kind: 'audio effect',
  family: 'Distortion and colour',
  edition: 'Standard',
  what: 'A waveshaper: it bends the signal along a curve, from gentle warmth to hard clipping and wild folding.',
  note: 'saturation-and-distortion',
  manualSection: '30.34',
  manualUrl: 'https://www.ableton.com/en/live-manual/12/live-audio-effect-reference/#saturator',
  images: [
    {
      id: 'saturator/device',
      label: 'Device',
      alt: 'Saturator in Live 12: the Analog Clip curve type above the shaper curve display, the No Clip and Color controls, and Drive, Output and Dry/Wet knobs.',
      hotspots: [
        {
          id: 'expand',
          x: 66,
          y: 26,
          w: 38,
          h: 30,
          name: 'Expand (title bar)',
          does: 'Opens the expanded view: the Color curve, Amt Hi, Frequency and Width, and the Waveshaper controls.',
        },
        {
          id: 'curve',
          x: 38,
          y: 78,
          w: 254,
          h: 32,
          name: 'Curve Type',
          does: 'Picks the shaping curve: eight types, from smooth clipping to wavefolding.',
          start: 'Analog Clip for warmth; Bass Shaper for 808s and basslines.',
        },
        {
          id: 'display',
          x: 38,
          y: 116,
          w: 504,
          h: 164,
          name: 'Shaper Curve display',
          does: 'Shows the curve and your signal against it. Saturation starts where the signal reaches the bend.',
          kind: 'section',
        },
        {
          id: 'postclip',
          x: 68,
          y: 286,
          w: 144,
          h: 32,
          name: 'No Clip',
          does: 'The Post Clip Mode: Soft Clip or Hard Clip stop the output going past the Output level.',
          start: 'Soft Clip catches the peaks without much change in tone.',
        },
        {
          id: 'color',
          x: 238,
          y: 286,
          w: 104,
          h: 32,
          name: 'Color',
          does: 'Turns on two colour filters: an EQ before the shaper, undone after it, so you saturate some frequencies more.',
        },
        {
          id: 'amtlo',
          x: 360,
          y: 286,
          w: 164,
          h: 32,
          name: 'Amt Lo',
          does: 'How much the lows are saturated. Negative values keep the bass cleaner.',
          start: 'Negative values keep a bass solid while its mids get dirty.',
        },
        {
          id: 'drive',
          x: 88,
          y: 336,
          w: 84,
          h: 114,
          name: 'Drive',
          does: 'The level going into the shaper. More Drive pushes further into the curve.',
          start: 'Raise it slowly from 0 dB until you hear the change.',
        },
        {
          id: 'output',
          x: 238,
          y: 336,
          w: 104,
          h: 114,
          name: 'Output',
          does: 'Turns the final level down, to make up for what Drive added.',
          start: 'Lower it as much as you raised Drive, then compare.',
        },
        {
          id: 'drywet',
          x: 393,
          y: 336,
          w: 119,
          h: 114,
          name: 'Dry/Wet',
          does: 'The mix of clean and saturated signal.',
          start: '100% on a return track.',
        },
      ],
    },
  ],
  guide: {
    useFor:
      'Warmth, punch and loudness on single sounds, from a touch of colour to obvious distortion.',
    goodOn: ['Basses and 808s', 'Drums and drum groups', 'Synth leads', 'Dull or thin sounds'],
    startHere: [
      'Curve Type Analog Clip, Drive 3 to 6 dB, Output down by the same amount.',
      'Bass Shaper with a low threshold and high Drive for 808 subs.',
      'Post Clip Mode Soft Clip to keep the peaks under the Output level.',
      'Color on with Amt Lo negative, so the bass stays clean.',
    ],
    watchOut:
      'Louder always sounds better at first. Match the level with Output before you judge whether it helped.',
    pairsWith: ['EQ Eight', 'Compressor', 'Drum Buss', 'Utility'],
  },
  tryThis: [
    'Put Saturator on a bass, choose Bass Shaper and raise Drive: the bass gets louder and buzzier, and cuts through on small speakers.',
    'Switch the Curve Type to Sinoid Fold and push Drive: the sound folds over itself into a hollow, metallic tone.',
    'Set Drive to 10 dB, then lower Output until the level matches. Toggle the device: you hear only the colour, not the volume.',
  ],
  menus: [
    {
      id: 'curve-type',
      title: 'Curve Type',
      where: 'Curve Type menu, top of display',
      columns: ['Curve', 'What it does'],
      groups: [
        {
          label: 'Clipping',
          rows: [
            { term: 'Analog Clip', text: 'Clean below the clip point, then a smooth clip.' },
            {
              term: 'Bass Shaper',
              text: 'Like Analog Clip, smoother on loud low sounds; has a Threshold.',
            },
            { term: 'Digital Clip', text: 'Hard, instant clipping above the clip point.' },
          ],
        },
        {
          label: 'Saturation',
          rows: [
            { term: 'Soft Sine', text: 'Gentle, rounded saturation.' },
            { term: 'Medium Curve', text: 'Saturation with a medium bend.' },
            { term: 'Hard Curve', text: 'Saturation with a harder bend.' },
          ],
        },
        {
          label: 'Folding and shaping',
          rows: [
            {
              term: 'Sinoid Fold',
              text: 'A wavefolder: loud signals fold over into odd textures.',
            },
            {
              term: 'Waveshaper',
              text: 'The most extreme; its own six controls are in the expanded view.',
            },
          ],
        },
      ],
    },
    {
      id: 'post-clip-mode',
      title: 'Post Clip Mode',
      where: 'Below the Shaper Curve display',
      columns: ['Mode', 'What it does'],
      groups: [
        {
          rows: [
            { term: 'No Clip', text: 'No clipping after the shaper.' },
            {
              term: 'Soft Clip',
              text: 'An Analog Clip curve on the output keeps it under **Output**.',
            },
            { term: 'Hard Clip', text: 'Hard clips the output at the **Output** level.' },
          ],
        },
      ],
    },
    {
      id: 'waveshaper',
      title: 'Waveshaper controls',
      where: 'Expanded view, Waveshaper curve only',
      columns: ['Control', 'What it does'],
      groups: [
        {
          rows: [
            {
              term: 'Drive',
              text: 'How much the five controls below bend the curve; 0% does nothing.',
            },
            { term: 'Curve', text: 'Adds mostly third-order harmonics.' },
            { term: 'Depth', text: 'The size of a sine ripple laid over the curve.' },
            {
              term: 'Linear',
              text: 'Reshapes the straight part of the curve, with **Curve** and **Depth**.',
            },
            {
              term: 'Damp',
              text: 'Flattens quiet signals near the centre, like a very fast gate.',
            },
            { term: 'Period', text: 'How dense the sine ripples from **Depth** are.' },
          ],
        },
      ],
    },
    {
      id: 'context-menu',
      title: 'Context menu options',
      where: 'Title bar context menu',
      columns: ['Option', 'What it does'],
      groups: [
        {
          rows: [
            {
              term: 'Hi-Quality',
              text: 'Less aliasing, especially on bright sounds, for a little more CPU.',
            },
            { term: 'Pre-DC Filter', text: 'Removes DC offset from the input before shaping.' },
          ],
        },
      ],
    },
  ],
  mistakes: [
    'Judging the effect without matching levels: the louder version always seems better.',
    'Saturating a full bass with Color off, so the low end loses weight. Use Color and Amt Lo.',
  ],
};
