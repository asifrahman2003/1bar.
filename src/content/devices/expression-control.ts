/**
 * @file src/content/devices/expression-control.ts
 * @author Asifur Rahman
 * @description The device guide for Expression Control: hotspots on the owner's screenshot of
 * Expression Control in Live 12, with text checked against the Live 12 manual, section 34.3.2.
 */

import type { DeviceGuide } from './types';

export const EXPRESSION_CONTROL: DeviceGuide = {
  slug: 'expression-control',
  name: 'Expression Control',
  kind: 'MIDI effect',
  family: 'Expression and control',
  edition: 'Standard',
  what: 'A modulator: turns velocity, the mod wheel, pitch bend, pressure and other MIDI or MPE sources into movement on any control you map.',
  manualSection: '34.3',
  manualUrl: 'https://www.ableton.com/en/live-manual/12/max-for-live-devices/#expression-control',
  images: [
    {
      id: 'expression-control/device',
      label: 'Device',
      alt: 'Expression Control in Live 12: five source tabs down the left, Source set to Velocity, Target Map, Output Range and Curve, a curve display with Min, Max, X and Y, and Modulate, Steps, Random, Smooth and Rise | Fall on the right.',
      hotspots: [
        {
          id: 'tabs',
          x: 20,
          y: 70,
          w: 112,
          h: 398,
          name: 'Vel · Press · Slide · Rand · Incr',
          does: 'Five source tabs. Each holds its own source, target, range and curve.',
          kind: 'section',
        },
        {
          id: 'source',
          x: 148,
          y: 78,
          w: 210,
          h: 58,
          name: 'Source',
          does: 'The MIDI or MPE input for this tab: Velocity, Modwheel, Pitchbend, Pressure, Keytrack and more.',
        },
        {
          id: 'target',
          x: 148,
          y: 158,
          w: 210,
          h: 58,
          name: 'Target',
          does: 'Click Map, then click any control in Live to put this source on it.',
        },
        {
          id: 'polarity',
          x: 150,
          y: 262,
          w: 116,
          h: 36,
          name: 'Modulation Polarity',
          does: 'Bipolar moves the control both ways from where you set it; Unipolar adds in one direction.',
        },
        {
          id: 'outmax',
          x: 268,
          y: 262,
          w: 90,
          h: 36,
          name: 'Output Range Max',
          does: 'How far the control moves at full input. Remote Control shows Min and Max sliders here.',
        },
        {
          id: 'curve',
          x: 148,
          y: 318,
          w: 214,
          h: 144,
          name: 'Curve',
          does: 'Bends the response, so small inputs do less or more.',
        },
        {
          id: 'display',
          x: 366,
          y: 68,
          w: 334,
          h: 312,
          name: 'Curve display',
          does: 'Shows the curve from input to output. Drag the line or its breakpoints to shape it.',
          kind: 'section',
        },
        {
          id: 'minmax',
          x: 370,
          y: 390,
          w: 124,
          h: 74,
          name: 'Min · Max',
          does: 'The lowest and highest values the curve can reach.',
        },
        {
          id: 'curvetype',
          x: 516,
          y: 390,
          w: 46,
          h: 74,
          name: 'Curve type',
          does: 'A straight line, or an S-shape with a middle breakpoint, Curve A and B dials and Curve Link.',
        },
        {
          id: 'xy',
          x: 572,
          y: 390,
          w: 76,
          h: 74,
          name: 'X · Y',
          does: 'Moves the middle breakpoint of the S-shaped curve.',
        },
        {
          id: 'modulate',
          x: 712,
          y: 78,
          w: 130,
          h: 36,
          name: 'Modulate',
          does: 'You can still move the control yourself. Remote Control lets the device alone set it.',
        },
        {
          id: 'steps',
          x: 712,
          y: 128,
          w: 130,
          h: 62,
          name: 'Steps',
          does: 'For Increment: how many notes it takes to climb through the whole range, 1 to 32.',
        },
        {
          id: 'random',
          x: 712,
          y: 206,
          w: 130,
          h: 62,
          name: 'Random',
          does: 'For the Random source: how far each note’s value can wander.',
        },
        {
          id: 'smooth',
          x: 712,
          y: 284,
          w: 130,
          h: 62,
          name: 'Smooth',
          does: 'Smoothing Type: glides between values in a straight line, or on a logarithmic curve with Log.',
        },
        {
          id: 'risefall',
          x: 712,
          y: 362,
          w: 130,
          h: 102,
          name: 'Rise | Fall',
          does: 'How long rising and falling values take to arrive, 0 to 1000 ms.',
          start: 'A few tens of ms stops zipper noise on jumpy sources.',
        },
      ],
    },
  ],
  guide: {
    useFor:
      'Making a synth or effect respond to how you play: velocity, mod wheel or pressure moving any control.',
    goodOn: ['Keys and leads', 'MPE controllers', 'Synths with few velocity options'],
    startHere: [
      'Vel tab, Source Velocity, mapped to a filter cutoff.',
      'Source Modwheel mapped to a reverb send for hands-on swells.',
      'Source Random to give every note a slightly different tone.',
    ],
    watchOut:
      'In Remote Control mode the mapped control cannot be moved by hand; switch back to Modulate to set it.',
    pairsWith: ['MPE Control', 'Envelope MIDI', 'Auto Filter'],
  },
  tryThis: [
    'Map the Vel tab to a synth’s filter cutoff and play soft then hard: harder notes sound brighter.',
    'Set Source to Increment and Steps to 4: each note moves the mapped control a step further, then it starts again.',
  ],
  menus: [
    {
      id: 'source',
      title: 'Source',
      where: 'Source chooser, each tab',
      columns: ['Source', 'What it follows'],
      groups: [
        {
          label: 'Per note',
          rows: [
            { term: 'Velocity', text: 'How hard each note is played.' },
            { term: 'Keytrack', text: 'Which note you play, low to high.' },
            {
              term: 'Random',
              text: 'A random value on each note; **Random** sets how far it strays.',
            },
            {
              term: 'Increment',
              text: 'A value that steps up with each note, over **Steps** notes.',
            },
          ],
        },
        {
          label: 'Wheels and pedals',
          rows: [
            { term: 'Modwheel', text: 'Your controller’s mod wheel.' },
            { term: 'Pitchbend', text: 'Your controller’s pitch bend wheel.' },
            { term: 'Expression', text: 'An expression pedal.' },
            { term: 'Sustain', text: 'The sustain pedal.' },
          ],
        },
        {
          label: 'Touch',
          rows: [
            { term: 'Pressure', text: 'Pressure on the keys after you press them.' },
            { term: 'Slide', text: 'MPE slide: your finger moving up and down a key.' },
          ],
        },
      ],
    },
  ],
};
