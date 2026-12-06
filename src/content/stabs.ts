/**
 * @file src/content/stabs.ts
 * @author Asifur Rahman
 * @description Data for the "Stabs" section of the "Synth words" note: the same chord held, then
 * played as stabs, each row one bar of sixteenths over a kick on every beat. The rows play through
 * the Chords page's rhythm player, so what you see is what you hear.
 */

export interface StabRow {
  id: string;
  name: string;
  /** Sixteenth steps (0–15) where the chord is struck. */
  hits: readonly number[];
  /** How many sixteenths each hit lasts. */
  len: number;
  note: string;
}

export const STAB_ROWS: readonly StabRow[] = [
  {
    id: 'stab-held',
    name: 'Held chord',
    hits: [0],
    len: 15,
    note: 'Not a stab: the chord rings for the whole bar. It fills the space, like a pad.',
  },
  {
    id: 'stab-offbeat',
    name: 'Off-beat stabs',
    hits: [2, 6, 10, 14],
    len: 1,
    note: 'One sixteenth each, between the kicks. The kick and the chord take turns: the classic house stab.',
  },
  {
    id: 'stab-push',
    name: 'Pushed stabs',
    hits: [0, 3, 6, 8, 11, 14],
    len: 1,
    note: 'The same short chord, three, three and two steps apart, so it pulls against the beat.',
  },
];

/** "1.1.3", the bar.beat.sixteenth of a step in bar 1, as Live writes it. */
export const stepPosition = (step: number): string =>
  `1.${Math.floor(step / 4) + 1}.${(step % 4) + 1}`;
