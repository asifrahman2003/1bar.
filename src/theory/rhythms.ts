/**
 * @file src/theory/rhythms.ts
 * @author Asifur Rahman
 * @description Preset one-bar chord rhythms and the "Change chord every" options, in 16th steps,
 * plus a helper to draw a rhythm as hit, held and rest cells.
 */

export interface ChordRhythm {
  name: string;
  /** 16th steps in the bar where the chord is struck. */
  hits: readonly number[];
  /** How many 16th steps each hit is held. */
  length: number;
  note: string;
}

/** The preset one-bar chord rhythms offered on the Chords page. */
export const CHORD_RHYTHMS: readonly ChordRhythm[] = [
  {
    name: 'Held',
    hits: [0],
    length: 15,
    note: 'One long chord per bar. A pad. Leaves the rhythm to the drums and bass.',
  },
  { name: 'Two per bar', hits: [0, 8], length: 6, note: 'Hits on beats 1 and 3. Steady and open.' },
  {
    name: 'Off-beat stabs',
    hits: [2, 6, 10, 14],
    length: 1,
    note: 'Short stabs between the kicks. The classic house answer to four on the floor.',
  },
  {
    name: 'Push (3-3-2)',
    hits: [0, 3, 6, 8, 11, 14],
    length: 2,
    note: 'Groups of three, three and two 16ths. It pulls against the straight kick, which is what makes it groove.',
  },
  {
    name: 'Piano house',
    hits: [0, 3, 6, 10, 13],
    length: 2,
    note: 'Syncopated hits that land early. Play it short and let the gaps breathe.',
  },
  {
    name: 'Pulse',
    hits: [0, 4, 8, 12],
    length: 3,
    note: 'A chord on every beat, with the kick. Driving, but it can crowd the bass.',
  },
];

/** One "Change chord every" choice: its length in 16th steps, its label and a note on its feel. */
export interface ChangeOption {
  steps: number;
  label: string;
  note: string;
}

/** "Change chord every" options, in 16th steps. */
export const CHANGE_OPTIONS: readonly ChangeOption[] = [
  {
    steps: 8,
    label: 'Half a bar',
    note: 'Two chords per bar. Busy and urgent. Good for one bar at the end of a phrase.',
  },
  {
    steps: 16,
    label: '1 bar',
    note: 'The default. Easy to follow and easy to write a bassline to.',
  },
  {
    steps: 32,
    label: '2 bars',
    note: 'Slower harmony. Deep and hypnotic, with more room for a melody.',
  },
  {
    steps: 64,
    label: '4 bars',
    note: 'Almost static. The groove carries the track and the chord change is an event.',
  },
];

/** For drawing a rhythm strip: 'hit', 'held' or 'rest' for each of 16 steps. */
export function rhythmCells(r: ChordRhythm): ('hit' | 'held' | 'rest')[] {
  return Array.from({ length: 16 }, (_, i) => {
    if (r.hits.includes(i)) return 'hit';
    if (r.hits.some((h) => i > h && i < h + r.length)) return 'held';
    return 'rest';
  });
}
