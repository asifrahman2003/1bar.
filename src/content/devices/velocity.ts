/**
 * @file src/content/devices/velocity.ts
 * @author Asifur Rahman
 * @description The device guide for Velocity: hotspots on the owner's screenshot of Velocity in
 * Live 12, with text checked against the Live 12 manual, section 31.8.
 */

import type { DeviceGuide } from './types';

export const VELOCITY: DeviceGuide = {
  slug: 'velocity',
  name: 'Velocity',
  kind: 'MIDI effect',
  family: 'Notes and chords',
  edition: 'Standard',
  what: 'Reshapes how hard each note hits: squeezes velocities into a range, curves them, fixes them, or adds random variation.',
  manualSection: '31.8',
  manualUrl: 'https://www.ableton.com/en/live-manual/12/live-midi-effect-reference/#velocity',
  images: [
    {
      id: 'velocity/device',
      label: 'Device',
      alt: 'Velocity in Live 12: the Velocity Curve grid with a straight line, Operation set to Both, Mode set to Clip, Drive, Comp. and Random knobs, and Out Hi, Out Low, Range and Lowest on the right.',
      hotspots: [
        {
          id: 'curve',
          x: 1248,
          y: 70,
          w: 154,
          h: 156,
          name: 'Velocity Curve',
          does: 'Incoming velocity across, outgoing velocity up. The line shows how each one is changed.',
          kind: 'section',
        },
        {
          id: 'led',
          x: 1310,
          y: 228,
          w: 26,
          h: 26,
          name: 'LED',
          does: 'Flashes when Gate mode blocks a note.',
        },
        {
          id: 'operation',
          x: 1260,
          y: 254,
          w: 126,
          h: 60,
          name: 'Operation',
          does: 'Changes note-on Velocity, note-off Rel. Vel., or Both.',
          start: 'Velocity is all most synths use.',
        },
        {
          id: 'mode',
          x: 1260,
          y: 316,
          w: 126,
          h: 136,
          name: 'Mode',
          does: 'What happens to velocities outside Lowest and Range: Clip, Gate or Fixed.',
        },
        {
          id: 'drive',
          x: 1424,
          y: 70,
          w: 74,
          h: 128,
          name: 'Drive',
          does: 'Pushes velocities towards the extremes: positive makes most notes loud, negative most notes soft.',
        },
        {
          id: 'comp',
          x: 1424,
          y: 206,
          w: 74,
          h: 130,
          name: 'Comp.',
          does: 'Compand: positive spreads velocities to the edges, negative squeezes them towards the middle.',
          start: 'A little negative evens out an uneven performance.',
        },
        {
          id: 'random',
          x: 1416,
          y: 342,
          w: 92,
          h: 116,
          name: 'Random',
          does: 'Moves each velocity up or down at random, by up to this amount, inside Out Hi and Out Low.',
          start: '10–20 makes programmed hats feel played.',
        },
        {
          id: 'outhi',
          x: 1530,
          y: 70,
          w: 90,
          h: 132,
          name: 'Out Hi',
          does: 'The highest velocity that comes out. In Fixed mode, every note gets this value.',
        },
        {
          id: 'outlow',
          x: 1530,
          y: 206,
          w: 90,
          h: 132,
          name: 'Out Low',
          does: 'The lowest velocity that comes out.',
          start: 'Out Low 80 keeps even soft notes strong.',
        },
        {
          id: 'range',
          x: 1530,
          y: 338,
          w: 90,
          h: 56,
          name: 'Range',
          does: 'How wide the band of incoming velocities is, starting at Lowest.',
        },
        {
          id: 'lowest',
          x: 1530,
          y: 396,
          w: 90,
          h: 56,
          name: 'Lowest',
          does: 'The bottom of the incoming velocity band.',
        },
      ],
    },
  ],
  guide: {
    useFor:
      'Controlling dynamics without editing the clip: steady levels, more punch, or a human feel on programmed parts.',
    goodOn: ['Hi-hats', 'Drum racks', 'Chord stabs', 'Played keys parts'],
    startHere: [
      'Out Low 80, Out Hi 127 to keep every note strong.',
      'Mode Fixed, Out Hi 100 for identical hits, like a drum machine.',
      'Random 15 on hats or stabs so the part feels played.',
    ],
    watchOut:
      'Gate mode drops notes outside the range entirely; if notes go missing, check Mode and the LED.',
    pairsWith: ['Note Length', 'Random', 'Chord'],
  },
  tryThis: [
    'Put Velocity before a Drum Rack playing even hats and set Random to 20: the hats get small, human differences in level.',
    'Set Mode to Fixed and play softly and hard: every note now comes out at the Out Hi value.',
  ],
  menus: [
    {
      id: 'mode',
      title: 'Mode',
      where: 'Mode switches, left side',
      columns: ['Mode', 'What it does'],
      groups: [
        {
          rows: [
            { term: 'Clip', text: 'Velocities outside the range are clipped to fit inside it.' },
            { term: 'Gate', text: 'Notes with velocities outside the range are removed.' },
            { term: 'Fixed', text: 'Every note gets the **Out Hi** velocity.' },
          ],
        },
      ],
    },
    {
      id: 'operation',
      title: 'Operation',
      where: 'Operation chooser, left side',
      columns: ['Option', 'What it changes'],
      groups: [
        {
          rows: [
            { term: 'Velocity', text: 'Note-on velocity only.' },
            { term: 'Rel. Vel.', text: 'Note-off (release) velocity only.' },
            { term: 'Both', text: 'Both note-on and note-off velocity.' },
          ],
        },
      ],
    },
  ],
  mistakes: ['Using Gate mode with Lowest raised, so quiet notes vanish from the part.'],
};
