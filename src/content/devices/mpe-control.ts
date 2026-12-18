/**
 * @file src/content/devices/mpe-control.ts
 * @author Asifur Rahman
 * @description The device guide for MPE Control: hotspots on the owner's screenshot of MPE Control in
 * Live 12, with text checked against the Live 12 manual, section 34.3.4.
 */

import type { DeviceGuide } from './types';

export const MPE_CONTROL: DeviceGuide = {
  slug: 'mpe-control',
  name: 'MPE Control',
  kind: 'MIDI effect',
  family: 'Expression and control',
  edition: 'Standard',
  what: 'Reshapes the per-note pressure, slide and pitch bend from an MPE controller with curves, and can turn them into ordinary MIDI for non-MPE instruments.',
  manualSection: '34.3',
  manualUrl: 'https://www.ableton.com/en/live-manual/12/max-for-live-devices/#mpe-control',
  images: [
    {
      id: 'mpe-control/device',
      label: 'Device',
      alt: 'MPE Control in Live 12: Press, Slide and NotePB toggles on the left above a Curve dial, and a curve display with curve type buttons, Min, Max, X and Y below it.',
      hotspots: [
        {
          id: 'press',
          x: 2804,
          y: 72,
          w: 132,
          h: 40,
          name: 'Press',
          does: 'Per-note pressure after the key is struck. Click the name to edit its curve; the square switches it off.',
        },
        {
          id: 'slide',
          x: 2804,
          y: 114,
          w: 132,
          h: 42,
          name: 'Slide',
          does: 'Your finger moving up and down a key or pad, sent as CC 74.',
        },
        {
          id: 'notepb',
          x: 2804,
          y: 158,
          w: 132,
          h: 42,
          name: 'NotePB',
          does: 'Per-note pitch bend, from moving your finger sideways.',
        },
        {
          id: 'curve',
          x: 2808,
          y: 276,
          w: 128,
          h: 118,
          name: 'Curve',
          does: 'Bends the selected source’s curve: compress it to stay low, or expand it to reach high values sooner.',
        },
        {
          id: 'display',
          x: 2940,
          y: 70,
          w: 302,
          h: 314,
          name: 'Curve display',
          does: 'Shows the selected source’s curve. Drag the line or its breakpoints to shape it.',
          kind: 'section',
        },
        {
          id: 'curvetype',
          x: 2944,
          y: 388,
          w: 40,
          h: 76,
          name: 'Curve type',
          does: 'A straight line with two breakpoints, or an S-shape with a movable middle breakpoint.',
        },
        {
          id: 'minmax',
          x: 2992,
          y: 390,
          w: 190,
          h: 34,
          name: 'Min · Max',
          does: 'The lowest and highest values the source can send.',
        },
        {
          id: 'xy',
          x: 2992,
          y: 426,
          w: 176,
          h: 36,
          name: 'X · Y',
          does: 'Moves the middle breakpoint of the S-shaped curve. Only active for the S-shape.',
        },
        {
          id: 'advanced',
          x: 3208,
          y: 426,
          w: 38,
          h: 38,
          name: 'Advanced settings',
          does: 'Unfolds the panel with Smooth, Rise and Fall, and each source’s extra options.',
        },
      ],
    },
  ],
  guide: {
    useFor:
      'Taming or exaggerating an MPE controller, or using one with instruments that do not speak MPE.',
    goodOn: ['MPE controllers', 'Push 3', 'Expressive leads and pads'],
    startHere: [
      'Pick Press and expand the curve, so light pressure already does something.',
      'Use the Min and Max sliders to keep Slide in a useful range.',
      'Open the advanced settings and switch on Press to AT for a non-MPE synth.',
    ],
    watchOut:
      'It shapes data that is already there: with a normal keyboard there is no per-note pressure, slide or pitch bend to shape.',
    pairsWith: ['Expression Control', 'MIDI Monitor'],
  },
  tryThis: [
    'Select Slide, choose the S-shaped curve and drag its middle breakpoint down: only the top of each slide now moves the sound much.',
    'In Slide’s advanced settings, switch on Slide to Mod: a non-MPE synth now reacts to slide through its mod wheel.',
  ],
  menus: [
    {
      id: 'advanced',
      title: 'Advanced settings',
      where: 'Triangle button, bottom right',
      columns: ['Setting', 'What it does'],
      groups: [
        {
          label: 'Every source',
          rows: [
            {
              term: 'Smooth',
              text: 'Smooths the selected source; **Rise** and **Fall** set its times.',
            },
          ],
        },
        {
          label: 'Press',
          rows: [
            { term: 'Default', text: 'A pressure value to use for notes that carry no MPE data.' },
            {
              term: 'Swap to Slide',
              text: 'Sends pressure out as slide, for controllers with only aftertouch.',
            },
            {
              term: 'Press to AT',
              text: 'Turns pressure into ordinary aftertouch for non-MPE instruments.',
            },
          ],
        },
        {
          label: 'Slide',
          rows: [
            { term: 'Default', text: 'A slide value to use for notes that carry no MPE data.' },
            {
              term: 'Centered',
              text: 'The middle of a pad sends zero; values grow towards the edges.',
            },
            {
              term: 'Abs · Rel · Ons',
              text: 'Absolute position, relative from the middle, or only read at note start.',
            },
            {
              term: 'Slide to Mod',
              text: 'Turns slide into mod wheel messages for non-MPE instruments.',
            },
          ],
        },
        {
          label: 'NotePB',
          rows: [
            {
              term: 'Pitch Range',
              text: 'Scales per-note bend when controller and instrument ranges differ.',
            },
            { term: 'NotePB to PB', text: 'Turns per-note bend into ordinary pitch bend.' },
          ],
        },
      ],
    },
  ],
};
