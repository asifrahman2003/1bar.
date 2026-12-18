/**
 * @file src/content/devices/note-length.ts
 * @author Asifur Rahman
 * @description The device guide for Note Length: hotspots on the owner's screenshot of Note Length in
 * Live 12, with text checked against the Live 12 manual, section 31.4.
 */

import type { DeviceGuide } from './types';

export const NOTE_LENGTH: DeviceGuide = {
  slug: 'note-length',
  name: 'Note Length',
  kind: 'MIDI effect',
  family: 'Notes and chords',
  edition: 'Standard',
  what: 'Sets how long every note lasts, whatever you played. It can also play notes when you release a key instead of when you press it.',
  manualSection: '31.4',
  manualUrl: 'https://www.ableton.com/en/live-manual/12/live-midi-effect-reference/#note-length',
  images: [
    {
      id: 'note-length/device',
      label: 'Device',
      alt: 'Note Length in Live 12: Trigger set to Note On, Latch, Gate and Length knobs with ms and sync toggles, and the greyed-out Rel Vel, Decay and Key Scale knobs used in Note Off mode.',
      hotspots: [
        {
          id: 'trigger',
          x: 448,
          y: 68,
          w: 120,
          h: 62,
          name: 'Trigger',
          does: 'Note On plays notes as you press keys. Note Off plays them as you let go.',
        },
        {
          id: 'latch',
          x: 448,
          y: 136,
          w: 120,
          h: 34,
          name: 'Latch',
          does: 'Each note keeps playing until the next one arrives. Gate and Length switch off.',
        },
        {
          id: 'gate',
          x: 462,
          y: 180,
          w: 94,
          h: 114,
          name: 'Gate',
          does: 'Scales Length: 200% doubles it, 50% halves it.',
        },
        {
          id: 'length',
          x: 462,
          y: 300,
          w: 94,
          h: 112,
          name: 'Length',
          does: 'How long every note lasts.',
          start: 'Short, like 1/16, turns held chords into stabs.',
        },
        {
          id: 'timemode',
          x: 448,
          y: 418,
          w: 120,
          h: 36,
          name: 'ms · Sync',
          does: 'Sets Length in milliseconds or in beat divisions synced to the tempo.',
        },
        {
          id: 'relvel',
          x: 586,
          y: 68,
          w: 116,
          h: 114,
          name: 'Rel Vel',
          does: 'Note Off only: mixes the key’s press and release velocities for the new note.',
          start: 'Leave it at 0% if your keyboard does not send release velocity.',
        },
        {
          id: 'decay',
          x: 586,
          y: 196,
          w: 116,
          h: 114,
          name: 'Decay',
          does: 'Note Off only: the velocity fades from the press; the longer you hold, the softer the note.',
        },
        {
          id: 'keyscale',
          x: 582,
          y: 322,
          w: 124,
          h: 130,
          name: 'Key Scale',
          does: 'Note Off only: positive makes notes below C3 longer and notes above shorter.',
        },
      ],
    },
  ],
  guide: {
    useFor:
      'Tight, even note lengths without editing the clip: stabs from held chords, or gates that follow the tempo.',
    goodOn: ['Chord stabs', 'Basslines', 'Plucks', 'Drum racks'],
    startHere: [
      'Trigger Note On, Length 1/16 synced, Gate 100% for short stabs.',
      'Gate 50% to halve every note, so a part feels tighter.',
      'Latch on to hold a pad note until you play the next one.',
    ],
    watchOut:
      'Note Off mode delays every note by its own length, so the part plays later than you played it.',
    pairsWith: ['Chord', 'Arpeggiator', 'Velocity'],
  },
  tryThis: [
    'Put it after Chord, set Length to 1/16 synced, and hold chords: each one plays as a short stab.',
    'Set Trigger to Note Off and tap keys: each note sounds when you release the key, not when you press it.',
  ],
  menus: [
    {
      id: 'trigger',
      title: 'Trigger',
      where: 'Trigger switch, top left',
      columns: ['Option', 'What it does'],
      groups: [
        {
          rows: [
            {
              term: 'Note On',
              text: 'Notes start when you press a key; **Gate** and **Length** set their length.',
            },
            {
              term: 'Note Off',
              text: 'Notes start when you release; **Rel Vel**, **Decay** and **Key Scale** wake up.',
            },
          ],
        },
      ],
    },
  ],
};
