/**
 * @file src/content/devices/looper.ts
 * @author Asifur Rahman
 * @description The device guide for Looper: hotspots on the Live 12 Reference Manual's figure of
 * Looper, with text checked against the Live 12 manual, section 30.25.
 */

import type { DeviceGuide } from './types';

export const LOOPER: DeviceGuide = {
  slug: 'looper',
  name: 'Looper',
  kind: 'audio effect',
  family: 'Reverb and delay',
  edition: 'Standard',
  what: 'A live looping pedal inside Live: record a phrase, layer overdubs on top, and keep it in time with your Set or set the tempo from it.',
  manualSection: '30.25',
  manualUrl: 'https://www.ableton.com/en/live-manual/12/live-audio-effect-reference/#looper',
  images: [
    {
      id: 'looper/device',
      label: 'Device',
      alt: 'Looper in Live 12: a large display of bar blocks with the transport icons, BPM, Length, ÷2, ×2 and Drag me!, and below it the big transport button, Undo, Clear, Quantization, Record length, Song and Tempo control, Speed, Reverse, Feedback and Input → Output.',
      source: 'manual',
      hotspots: [
        {
          id: 'display',
          x: 16,
          y: 44,
          w: 770,
          h: 122,
          name: 'Display',
          does: 'Shows where you are in the loop. The whole area turns red while recording.',
          kind: 'section',
        },
        {
          id: 'transport',
          x: 22,
          y: 170,
          w: 104,
          h: 28,
          name: 'Record · Overdub · Play · Stop',
          does: 'Record replaces the loop, Overdub layers on top, Play just plays, Stop stops.',
        },
        {
          id: 'bpmlength',
          x: 174,
          y: 170,
          w: 326,
          h: 28,
          name: 'BPM · Length',
          does: 'The loop’s tempo and its length in bars and beats.',
        },
        {
          id: 'halfdouble',
          x: 504,
          y: 168,
          w: 86,
          h: 32,
          name: '÷2 · ×2',
          does: '×2 doubles the loop by copying it; ÷2 keeps the half that is playing.',
          start: 'Record one bar, press ×2, then overdub a two-bar answer.',
        },
        {
          id: 'dragme',
          x: 646,
          y: 168,
          w: 134,
          h: 32,
          name: 'Drag me!',
          does: 'Drag out to save the loop as a clip, or drop a file in to replace it.',
        },
        {
          id: 'multi',
          x: 12,
          y: 228,
          w: 102,
          h: 86,
          name: 'Multi-Purpose Transport Button',
          does: 'One button for everything: record, then play, then overdub. Double-click stops; hold for undo or clear.',
          start: 'MIDI-map it to a footswitch to loop hands-free.',
        },
        {
          id: 'undo',
          x: 116,
          y: 252,
          w: 70,
          h: 30,
          name: 'Undo',
          does: 'Removes everything overdubbed since Overdub was last switched on. Then it becomes Redo.',
        },
        {
          id: 'clear',
          x: 116,
          y: 282,
          w: 70,
          h: 30,
          name: 'Clear',
          does: 'Empties the loop. During overdub with Live playing, tempo and length are kept.',
        },
        {
          id: 'quantization',
          x: 12,
          y: 318,
          w: 176,
          h: 54,
          name: 'Quantization',
          does: 'When button presses take effect while Live is playing, like a clip’s launch quantization.',
          start: '1 Bar keeps every loop start and stop on the downbeat.',
        },
        {
          id: 'record',
          x: 204,
          y: 214,
          w: 180,
          h: 36,
          name: 'Record',
          does: 'The record length: x bars records until you press again; a fixed length stops by itself.',
          start: 'Pick 4 bars before you start, so the loop always lands in time.',
        },
        {
          id: 'then',
          x: 410,
          y: 214,
          w: 74,
          h: 36,
          name: 'then',
          does: 'What follows a fixed-length recording: Play or Overdub.',
        },
        {
          id: 'songcontrol',
          x: 204,
          y: 264,
          w: 274,
          h: 54,
          name: 'Song control',
          does: 'Whether Looper’s buttons also start, or start and stop, Live’s transport.',
        },
        {
          id: 'tempocontrol',
          x: 204,
          y: 318,
          w: 274,
          h: 54,
          name: 'Tempo control',
          does: 'Whether the loop follows Live’s tempo, sets it, or ignores it.',
        },
        {
          id: 'octave',
          x: 498,
          y: 252,
          w: 34,
          h: 66,
          name: 'Octave arrows',
          does: 'Jump playback up or down an octave: double or half speed.',
        },
        {
          id: 'speed',
          x: 532,
          y: 218,
          w: 72,
          h: 116,
          name: 'Speed',
          does: 'Playback speed, and so pitch, of the loop.',
        },
        {
          id: 'reverse',
          x: 504,
          y: 340,
          w: 92,
          h: 32,
          name: 'Reverse',
          does: 'Plays the recorded loop backwards. New overdubs record forwards.',
        },
        {
          id: 'feedback',
          x: 640,
          y: 216,
          w: 142,
          h: 102,
          name: 'Feedback',
          does: 'How much of the old loop stays with each overdub pass. 100% keeps it; 50% halves it.',
          start: 'Around 80% lets old layers fade as you add new ones.',
        },
        {
          id: 'inout',
          x: 616,
          y: 318,
          w: 174,
          h: 54,
          name: 'Input → Output',
          does: 'When you hear the live input: always, never, or only while recording.',
        },
      ],
    },
  ],
  guide: {
    useFor:
      'Building a track live from layers, jamming over yourself, and capturing quick ideas into clips without stopping.',
    goodOn: [
      'Guitar and bass',
      'Vocals and beatbox',
      'Synths played live',
      'Return tracks for resampling',
    ],
    startHere: [
      'Record 4 bars, then Overdub, Tempo control Follow song tempo, Quantization 1 Bar.',
      'Input → Output Always when Looper sits on the track you play into.',
      'Input → Output Never when Looper sits on a return track fed by sends.',
    ],
    watchOut:
      'With Live stopped and Record on x bars, Looper guesses the tempo and may pick half or double. Set a bar count first.',
    pairsWith: ['Beat Repeat', 'Delay', 'Reverb', 'Utility'],
  },
  tryThis: [
    'Set Record to 2 bars, click the big button and play a riff: after two bars it loops by itself.',
    'Overdub a second layer, then press Undo: the new layer is gone and your first take remains.',
    'Press Reverse during playback, then overdub a part: the old loop plays backwards under your new forward layer.',
  ],
  menus: [
    {
      id: 'tempo',
      title: 'Tempo control',
      where: 'Tempo control chooser',
      columns: ['Setting', 'What it does'],
      groups: [
        {
          rows: [
            { term: 'None', text: 'The loop keeps its own tempo, apart from Live’s.' },
            {
              term: 'Follow song tempo',
              text: 'The loop speeds up or slows down to match Live’s tempo.',
            },
            {
              term: 'Set & Follow song tempo',
              text: 'Live’s tempo is set from your recording, then the loop follows any changes.',
            },
          ],
        },
      ],
    },
    {
      id: 'song',
      title: 'Song control',
      where: 'Song control chooser',
      columns: ['Setting', 'What it does'],
      groups: [
        {
          rows: [
            { term: 'None', text: 'Looper’s buttons do not touch Live’s transport.' },
            {
              term: 'Start Song',
              text: 'Play or Overdub also starts Live; Stop does not stop it.',
            },
            { term: 'Start & Stop Song', text: 'Looper starts and stops Live’s transport.' },
          ],
        },
      ],
    },
    {
      id: 'monitor',
      title: 'Input → Output',
      where: 'Chooser, bottom right',
      columns: ['Setting', 'What it does'],
      groups: [
        {
          rows: [
            { term: 'Always', text: 'You always hear the input.' },
            { term: 'Never', text: 'You never hear the input; good on a return track.' },
            { term: 'Rec/OVR', text: 'You hear the input only while recording or overdubbing.' },
            { term: 'Rec/OVR/Stop', text: 'You hear the input except while the loop is playing.' },
          ],
        },
      ],
    },
    {
      id: 'then',
      title: 'then',
      where: 'Right of the Record chooser',
      columns: ['Setting', 'What it does'],
      groups: [
        {
          rows: [
            { term: 'Play', text: 'After a fixed-length recording, the loop plays.' },
            { term: 'Overdub', text: 'After a fixed-length recording, Looper keeps layering.' },
          ],
        },
      ],
    },
  ],
  mistakes: [
    'Pressing Record to add a layer: it replaces the loop. Use Overdub to layer.',
    'Pressing Clear outside overdub mode and losing the loop’s tempo and length as well.',
    'Hearing your instrument twice because Input → Output is Always and the track monitors it too.',
  ],
};
