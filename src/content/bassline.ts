/**
 * @file src/content/bassline.ts
 * @author Asifur Rahman
 * @description Copy for the editable bassline in the Bass page's builder, plus the generator and
 * modifier buttons that write or change a line. The ids match the moves in
 * `src/theory/bassline.ts`.
 */

import type { BassGeneratorId, BassModifierId } from '@/theory/bassline';

/** Copy for the editable bassline in the Bass page's builder. */
export const BASSLINE_COPY = {
  patternLabel: 'Pattern · where the bass plays in each bar',
  edited: 'Edited',
  backToPreset: 'Back to the preset',
  backToPresetHint: 'Reload one bar of the last pattern you picked.',
  editOpen: 'Edit this bassline',
  editClose: 'Done editing',
  editedNote:
    'Your own line. Every note is a root, fifth, octave or approach note, so it follows the chords when they change.',
  writeLabel: 'Write a new idea',
  changeLabel: 'Change the one you have',
  editHint:
    'Click a cell to add a root. Click a note again for the fifth, the octave, the approach note, then nothing. Shift-click to make a note longer, or shift-click a later cell to stretch it there. On a keyboard, Shift and the arrow keys change the length and Delete removes a note.',
  selected: 'Selected note',
  noneSelected: 'Click a note to change it here.',
  role: 'Note',
  octave: 'Octave',
  octaves: [
    { value: -1, label: 'Down', mark: '↓' },
    { value: 0, label: 'Normal', mark: '' },
    { value: 1, label: 'Up', mark: '↑' },
  ],
  accent: 'Accent',
  longer: 'Longer',
  shorter: 'Shorter',
  delete: 'Delete',
  legendHeld: 'Still ringing',
  legendSoft: 'Faded: softer note',
  legendOctave: '↑ ↓ octave up or down',
  download: 'Download .mid',
  downloadTitle:
    'A MIDI clip with the real notes for your key and chords. Accents are louder velocities. Drag it onto a MIDI track in Live.',
  downloadNote:
    'Drag the file onto a MIDI track in Live. It repeats your line until it lines up with the chord loop.',
  gridLabel: 'Bass steps',
} as const;

export interface BassAction<Id extends string> {
  id: Id;
  name: string;
  /** One line on why, shown after it is used. */
  explain: string;
}

export const BASS_GENERATORS: readonly BassAction<BassGeneratorId>[] = [
  {
    id: 'avoid',
    name: 'Avoid the kick',
    explain: 'Avoid the kick: the bass plays in the gaps, so kick and bass take turns.',
  },
  {
    id: 'lock',
    name: 'Lock to the kick',
    explain: 'Lock to the kick: bass and kick hit together for a heavy, simple low end.',
  },
];

export const BASS_MODIFIERS: readonly BassAction<BassModifierId>[] = [
  {
    id: 'ghosts',
    name: 'Add ghost notes',
    explain: 'Add ghost notes: short quiet notes between the main ones add groove.',
  },
  {
    id: 'walk',
    name: 'Walk to the next chord',
    explain: 'Walk to the next chord: a note just before each change leads the ear into it.',
  },
  {
    id: 'vary',
    name: 'Vary the last bar',
    explain:
      'Vary the last bar: a small fill at the end tells the listener the loop is about to repeat. A one-bar loop becomes two bars first.',
  },
  { id: 'clear', name: 'Clear', explain: 'Cleared. Click cells to write your own line.' },
];
