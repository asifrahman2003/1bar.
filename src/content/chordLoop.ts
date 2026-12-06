/**
 * @file src/content/chordLoop.ts
 * @author Asifur Rahman
 * @description Copy for the editable chord loop on the Chords page: the progression and
 * chord-rhythm editors, the voicing options and the melody sketch options.
 */

/** Copy for the editable chord loop (Chords page loop builder) and the melody sketch options. */
export const CHORD_LOOP_COPY = {
  editOpen: 'Edit this loop',
  editClose: 'Done editing',
  edited: 'Edited',
  backToPreset: 'Back to the preset',
  backToPresetHint: 'Reload the last starting loop and chord rhythm you picked.',

  progressionLabel: 'Your own progression · 2 to 8 chords',
  slotName: (n: number, roman: string, name: string) => `Chord ${n}: ${roman} ${name}`,
  pickFor: (n: number) => `Chord ${n}`,
  noneSelected: 'Click a chord above to swap it for another chord in the key.',
  addChord: 'Add a chord',
  remove: 'Remove',
  progressionHint:
    'Only the chord numbers are stored, so your progression follows the key and the scale. A new chord starts on the home chord.',
  noChords:
    'This scale has no seven-note chords, so there is no progression to edit. Pick a seven-note scale, like Minor or Dorian, and your chords come back.',
  progEditedNote:
    'Your own progression is in the loop. Press the play button on a starting loop above to swap it for that one.',

  rhythmLabel: 'Your own chord rhythm · one bar',
  rhythmGridLabel: 'Chord rhythm steps',
  rowName: 'Chord',
  rhythmHint:
    'Click a cell to strike the chord there. Click it again to clear it. Shift-click to make it ring longer, or shift-click a later cell to stretch it there. A chord stops when the next one is struck. On a keyboard, Shift and the arrow keys change the length and Delete removes a hit.',
  rhythmEditedNote:
    'Your own rhythm. Short hits leave room for the kick and bass; long ones fill the bar like a pad.',
  selected: 'Selected hit',
  noneSelectedHit: 'Click a hit to change how long it rings.',
  longer: 'Longer',
  shorter: 'Shorter',
  delete: 'Delete',
  hit: 'struck',
  held: 'still ringing',
  empty: 'empty',

  /** On the Bass page, under the progression picker. */
  bassOwn:
    'Playing your own progression from the Chords page loop builder. Pick one above to replace it.',
  ownTitle: 'Your own chords',
} as const;

/** Copy for Smooth voicing in the loop builder. */
export const VOICING_COPY = {
  toggle: 'Smooth voicing',
  on: 'Smooth voicing: each chord uses the notes closest to the one before, so the chords glue together. The chord cards above still show root position.',
  off: 'Root position: every chord is stacked from its root, like in the chord cards.',
  held: 'Amber notes are held over from the chord before.',
  /** Screen-reader text under each chord block. */
  notesName: (n: number, notes: string, held: string) =>
    `Chord ${n} plays ${notes}.${held ? ` Held from the chord before: ${held}.` : ''}`,
  keyboardOpen: 'See it on the keyboard',
  keyboardClose: 'Hide the keyboard',
  keyboardLabel: 'Chord on the keyboard',
  keyboardHint:
    'Pick a chord to see and hear the notes the loop plays. While the loop plays, the keyboard follows it.',
  keyboardPick: (name: string, notes: string) => `${name}: ${notes}`,
} as const;

/** Copy for the melody sketch's options toggle. */
export const MELODY_OPTIONS_COPY = {
  open: 'More options',
  close: 'Fewer options',
  /** The status tag when the options are not the defaults, e.g. "2 bars · 1/8". */
  status: (bars: number, grid: number) =>
    [bars > 1 ? `${bars} bars` : '', grid === 8 ? '1/8' : ''].filter(Boolean).join(' · '),
  statusHint:
    'The melody is longer than one bar or on the 1/8 grid. Open More options to change it.',
} as const;
