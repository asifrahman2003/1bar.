/**
 * @file src/theory/progressions.ts
 * @author Asifur Rahman
 * @description The starting chord loops for major-type and minor-type keys, grouped by style, and
 * the timing maths that says which chord plays at a step.
 */

import { hasMajorThird, type Scale } from './scales';

/** A family of starting loops for the style filter. */
export const PROGRESSION_STYLES = [
  'Starting points',
  'House and techno',
  'Disco and funk',
  'Trance and progressive',
  'Festival and dance-pop',
  'Future bass and melodic',
  'Drum and bass and dubstep',
  'Longer loops',
] as const;

export type ProgressionStyle = (typeof PROGRESSION_STYLES)[number];

// Listening cues for browsing the presets, independent of their scale degrees.
export type ProgressionMood = 'Bright' | 'Warm' | 'Dreamy' | 'Moody' | 'Tense' | 'Driving';

export interface Progression {
  mood: ProgressionMood;
  title: string;
  vibe: string;
  /** Scale degrees, 0-based (0 = I or i). */
  degrees: readonly number[];
  style: ProgressionStyle;
}

/** A progression as written in the lists below: title, mood, vibe and degrees. */
type Row = [title: string, mood: ProgressionMood, vibe: string, degrees: readonly number[]];
const rows = (style: ProgressionStyle, list: readonly Row[]): Progression[] =>
  list.map(([title, mood, vibe, degrees]) => ({ title, mood, vibe, degrees, style }));

/*
 * The styles are where each loop is commonly heard, not rules. Every list keeps its first six
 * loops in place (the store and the tests refer to them by index), and no two loops in a list
 * share the same degrees, so a loop can be recognised from its chords.
 */

// Degrees in a major key: 0 I, 1 ii, 2 iii, 3 IV, 4 V, 5 vi.
export const MAJOR_PROGRESSIONS: readonly Progression[] = [
  ...rows('Starting points', [
    ['The four-chord loop', 'Bright', 'Familiar and open. Works on almost anything', [0, 4, 5, 3]],
    ['Start on the minor', 'Moody', 'Same four chords, more emotional', [5, 3, 0, 4]],
    ['Two-chord vamp', 'Dreamy', 'From Notes: Fmaj7 to Cmaj7 in C. Try it with 7ths on', [3, 0]],
    ['Two, five, one', 'Warm', 'Smooth and jazzy. Best with 7ths on', [1, 4, 0]],
    ['Rise and resolve', 'Driving', 'Climbs away, then pulls back home', [0, 3, 5, 4]],
    ['Doo-wop turn', 'Warm', 'Warm, old-school movement', [0, 5, 3, 4]],
  ]),
  ...rows('House and techno', [
    ['Piano house', 'Bright', 'Two bright chords, back and forth', [0, 3]],
    ['Gospel house', 'Bright', 'Home, up to the IV, and a lift before it loops', [0, 3, 0, 4]],
  ]),
  ...rows('Disco and funk', [
    [
      'Disco turnaround',
      'Driving',
      'Keeps circling and never settles. Try it with 7ths on',
      [1, 4, 0, 5],
    ],
    ['Funk vamp', 'Driving', 'Two chords, ii to V. The groove does the work', [1, 4]],
    ['Soul climb', 'Warm', 'Steps up through the key, then back home', [0, 1, 2, 3]],
    ['Boogie', 'Warm', 'Starts on the IV and falls towards home. Best with 7ths on', [3, 2, 1, 0]],
  ]),
  ...rows('Festival and dance-pop', [
    [
      'Festival anthem',
      'Bright',
      'Starts on the lift. Big-room and dance-pop choruses',
      [3, 0, 4, 5],
    ],
    ['Step-up build', 'Driving', 'Climbs chord by chord until it lands on home', [3, 4, 5, 0]],
    ['Sunny loop', 'Bright', 'Gentle and bright. Tropical and summer house', [0, 2, 5, 3]],
  ]),
  ...rows('Future bass and melodic', [
    ['Royal road', 'Dreamy', 'Bittersweet and soaring. Common in future bass', [3, 4, 2, 5]],
    ['Open sky', 'Dreamy', 'Never quite lands on home, so it keeps floating', [3, 4, 5, 4]],
  ]),
  ...rows('Longer loops', [
    [
      'Eight-bar pop',
      'Bright',
      'The four-chord loop twice, ending open so it wants to repeat',
      [0, 4, 5, 3, 0, 4, 3, 4],
    ],
  ]),
];

// Degrees in a minor key: 0 i, 2 ♭III, 3 iv, 4 v, 5 ♭VI, 6 ♭VII.
export const MINOR_PROGRESSIONS: readonly Progression[] = [
  ...rows('Starting points', [
    ['Deep loop', 'Moody', 'Rolling and moody. A solid house starting point', [0, 5, 2, 6]],
    ['Two-chord vamp', 'Dreamy', 'Leaves room for bass and vocals', [0, 3]],
    ['Dark climb', 'Tense', 'Steps down and back for tension', [0, 6, 5, 6]],
    ['Soulful turn', 'Warm', 'Minor start that opens up', [0, 3, 6, 2]],
    ['Late lift', 'Bright', 'Holds back, then lands on home', [5, 6, 0, 0]],
    ['Walk down', 'Moody', 'Falls step by step', [0, 6, 5, 4]],
  ]),
  ...rows('House and techno', [
    ['Rocking pair', 'Moody', 'Home and one step down, back and forth. Deep house', [0, 6]],
    ['Out and back', 'Driving', 'Leaves home twice and comes straight back', [0, 3, 6, 0]],
    ['Techno drone', 'Tense', 'Mostly one chord, with a dark neighbour at the end', [0, 0, 0, 5]],
  ]),
  ...rows('Disco and funk', [
    ['Minor funk vamp', 'Driving', 'Home to the iv and back. Try it with 7ths on', [0, 3, 0, 4]],
    ['Disco strings', 'Warm', 'Falls through four chords, made for a string line', [3, 6, 2, 5]],
    ['Nu-disco', 'Bright', 'Bright middle, then round again', [0, 2, 5, 6]],
  ]),
  ...rows('Trance and progressive', [
    ['Anthem', 'Bright', 'Starts away from home and arrives on the last chord', [5, 2, 6, 0]],
    ['Uplifter', 'Bright', 'Keeps climbing. Good under a trance lead', [0, 5, 6, 4]],
    ['Progressive roll', 'Driving', 'Brightens, then falls back. Progressive house', [0, 2, 6, 5]],
    ['Past home', 'Dreamy', 'Lifts through home to the bright chord', [5, 6, 0, 2]],
  ]),
  ...rows('Future bass and melodic', [
    ['Bittersweet', 'Moody', 'Starts off home and only touches it once', [3, 5, 0, 6]],
    ['Slow bloom', 'Dreamy', 'Two lifts, a dip, then home', [5, 6, 4, 0]],
  ]),
  ...rows('Drum and bass and dubstep', [
    [
      'Half-step tension',
      'Tense',
      'Two dark chords a long way apart. Dubstep and drum and bass',
      [0, 5],
    ],
    ['Liquid', 'Dreamy', 'Climbs gently. Liquid drum and bass, with 7ths on', [0, 2, 3, 5]],
  ]),
  ...rows('Longer loops', [
    [
      'Eight-bar story',
      'Moody',
      'The Deep loop, then an answer that turns back with the v',
      [0, 5, 2, 6, 0, 5, 3, 4],
    ],
  ]),
];

/** The starting loops offered for a scale. Non-heptatonic scales get none. */
export function progressionsFor(scale: Scale): readonly Progression[] {
  if (scale.intervals.length !== 7) return [];
  return hasMajorThird(scale) ? MAJOR_PROGRESSIONS : MINOR_PROGRESSIONS;
}

/**
 * Which chord (index into the progression) sounds at a given step.
 * `changeEvery` is in 16th steps: 16 = one chord per bar.
 */
export function chordIndexAt(
  bar: number,
  step: number,
  changeEvery: number,
  length: number,
): number {
  if (length <= 0) return -1;
  // The absolute 16th step, cut into chord-length blocks, wrapping round the progression.
  return Math.floor((bar * 16 + step) / changeEvery) % length;
}

/** How many bars one pass of the progression lasts, e.g. 4 chords at one bar each = 4. */
export function loopBars(length: number, changeEvery: number): number {
  return Math.max(0, (length * changeEvery) / 16);
}

/** Validates a degree list from outside the app's own data: 2–8 whole numbers from 0 to 6. */
export function isValidDegreeList(x: unknown): x is number[] {
  return (
    Array.isArray(x) &&
    x.length >= 2 &&
    x.length <= 8 &&
    x.every((d) => Number.isInteger(d) && d >= 0 && d <= 6)
  );
}
