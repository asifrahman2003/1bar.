/**
 * @file src/theory/scales.ts
 * @author Asifur Rahman
 * @description Every scale in Ableton Live's scale list, with its intervals, group and a one-line
 * feel, plus small helpers for finding and classifying scales.
 */

export interface Scale {
  /** Index into SCALE_GROUPS. */
  group: number;
  name: string;
  vibe: string;
  /** Semitones above the root. */
  intervals: readonly number[];
  /** Colour used for the mode wheel (the seven modes only). */
  color?: string;
}

/** The headings the Chords page groups the scales under. `Scale.group` indexes this list. */
export const SCALE_GROUPS = [
  'The seven modes',
  'Everyday extras',
  'Seven-note colours',
  'Five-note scales',
  'Symmetrical and beyond',
] as const;

/** Every scale in Ableton Live's scale list, ordered and grouped as on the Chords page. */
export const SCALES: readonly Scale[] = [
  {
    group: 0,
    name: 'Lydian',
    vibe: 'Dreamy, weightless. Major with a raised 4th',
    intervals: [0, 2, 4, 6, 7, 9, 11],
    color: '#F2E55C',
  },
  {
    group: 0,
    name: 'Major',
    vibe: 'Bright and settled. Also called Ionian',
    intervals: [0, 2, 4, 5, 7, 9, 11],
    color: '#B9E86A',
  },
  {
    group: 0,
    name: 'Mixolydian',
    vibe: 'Major with a bluesy flat 7th',
    intervals: [0, 2, 4, 5, 7, 9, 10],
    color: '#7EE0B0',
  },
  {
    group: 0,
    name: 'Dorian',
    vibe: 'Minor with a hopeful lift. A house favourite',
    intervals: [0, 2, 3, 5, 7, 9, 10],
    color: '#5CC9D6',
  },
  {
    group: 0,
    name: 'Minor',
    vibe: 'Moody and serious. Also called Aeolian',
    intervals: [0, 2, 3, 5, 7, 8, 10],
    color: '#7CA8F5',
  },
  {
    group: 0,
    name: 'Phrygian',
    vibe: 'Dark and tense, with a flat 2nd',
    intervals: [0, 1, 3, 5, 7, 8, 10],
    color: '#6F60D6',
  },
  {
    group: 0,
    name: 'Locrian',
    vibe: 'Unstable. Rarely used as a home key',
    intervals: [0, 1, 3, 5, 6, 8, 10],
    color: '#5440B0',
  },
  {
    group: 1,
    name: 'Major Pentatonic',
    vibe: 'Five safe notes of major. Hard to play a wrong one',
    intervals: [0, 2, 4, 7, 9],
  },
  {
    group: 1,
    name: 'Minor Pentatonic',
    vibe: 'Five safe notes of minor. Riffs, basslines, hooks',
    intervals: [0, 3, 5, 7, 10],
  },
  {
    group: 1,
    name: 'Minor Blues',
    vibe: 'Minor pentatonic plus one gritty passing note',
    intervals: [0, 3, 5, 6, 7, 10],
  },
  {
    group: 1,
    name: 'Harmonic Minor',
    vibe: 'Minor with a raised 7th. Dramatic pull back home',
    intervals: [0, 2, 3, 5, 7, 8, 11],
  },
  {
    group: 1,
    name: 'Melodic Minor',
    vibe: 'Minor with a raised 6th and 7th. Smooth and jazzy',
    intervals: [0, 2, 3, 5, 7, 9, 11],
  },
  {
    group: 2,
    name: 'Harmonic Major',
    vibe: 'Major with a flat 6th. Bright with a dark twist',
    intervals: [0, 2, 4, 5, 7, 8, 11],
  },
  {
    group: 2,
    name: 'Dorian #4',
    vibe: 'Dorian with a raised 4th for extra tension',
    intervals: [0, 2, 3, 6, 7, 9, 10],
  },
  {
    group: 2,
    name: 'Phrygian Dominant',
    vibe: 'Flat 2nd against a major 3rd. Dramatic and hot',
    intervals: [0, 1, 4, 5, 7, 8, 10],
  },
  {
    group: 2,
    name: 'Lydian Augmented',
    vibe: 'Lydian with a raised 5th. Bright and floating',
    intervals: [0, 2, 4, 6, 8, 9, 11],
  },
  {
    group: 2,
    name: 'Lydian Dominant',
    vibe: 'Lydian with a flat 7th. Bright but funky',
    intervals: [0, 2, 4, 6, 7, 9, 10],
  },
  {
    group: 2,
    name: 'Super Locrian',
    vibe: 'Almost every note lowered. Very tense, used in jazz',
    intervals: [0, 1, 3, 4, 6, 8, 10],
  },
  {
    group: 2,
    name: 'Bhairav',
    vibe: 'Flat 2nd and flat 6th around a major 3rd',
    intervals: [0, 1, 4, 5, 7, 8, 11],
  },
  {
    group: 2,
    name: 'Hungarian Minor',
    vibe: 'Harmonic minor with a raised 4th. Two big leaps',
    intervals: [0, 2, 3, 6, 7, 8, 11],
  },
  {
    group: 3,
    name: 'Hirajoshi',
    vibe: 'Sparse and haunting, with two half-step pairs',
    intervals: [0, 2, 3, 7, 8],
  },
  {
    group: 3,
    name: 'In-Sen',
    vibe: 'Open and stark, starting with a half step',
    intervals: [0, 1, 5, 7, 10],
  },
  {
    group: 3,
    name: 'Iwato',
    vibe: 'The darkest of this group, with a flat 5th',
    intervals: [0, 1, 5, 6, 10],
  },
  { group: 3, name: 'Kumoi', vibe: 'Minor-leaning but gentle', intervals: [0, 2, 3, 7, 9] },
  {
    group: 3,
    name: 'Pelog Selisir',
    vibe: 'Uneven steps that shimmer',
    intervals: [0, 1, 3, 7, 8],
  },
  {
    group: 3,
    name: 'Pelog Tembung',
    vibe: 'Wide leaps between tight clusters',
    intervals: [0, 1, 5, 7, 8],
  },
  {
    group: 4,
    name: 'Whole Tone',
    vibe: 'Six evenly spaced notes. Floating, never resolves',
    intervals: [0, 2, 4, 6, 8, 10],
  },
  {
    group: 4,
    name: 'Half-whole Dim.',
    vibe: 'Alternates half and whole steps. Tense',
    intervals: [0, 1, 3, 4, 6, 7, 9, 10],
  },
  {
    group: 4,
    name: 'Whole-half Dim.',
    vibe: 'Alternates whole and half steps. Tense',
    intervals: [0, 2, 3, 5, 6, 8, 9, 11],
  },
  {
    group: 4,
    name: '8-Tone Spanish',
    vibe: 'Eight notes with extra chromatic colour',
    intervals: [0, 1, 3, 4, 5, 6, 8, 10],
  },
  {
    group: 4,
    name: 'Messiaen 3',
    vibe: 'Nine notes in a repeating pattern',
    intervals: [0, 2, 3, 4, 6, 7, 8, 10, 11],
  },
  {
    group: 4,
    name: 'Messiaen 4',
    vibe: 'Eight notes, mirrored at the half octave',
    intervals: [0, 1, 2, 5, 6, 7, 8, 11],
  },
  {
    group: 4,
    name: 'Messiaen 5',
    vibe: 'Six notes, mirrored at the half octave',
    intervals: [0, 1, 5, 6, 7, 11],
  },
  {
    group: 4,
    name: 'Messiaen 6',
    vibe: 'Eight notes, mirrored at the half octave',
    intervals: [0, 2, 4, 5, 6, 8, 10, 11],
  },
  {
    group: 4,
    name: 'Messiaen 7',
    vibe: 'Ten notes. Nearly everything',
    intervals: [0, 1, 2, 3, 5, 6, 7, 8, 9, 11],
  },
];

/** The major scale: the yardstick for roman numerals (a degree that differs gets a ♭ or ♯). */
export const MAJOR_INTERVALS = [0, 2, 4, 5, 7, 9, 11] as const;

/** Seven-note scales are the only ones the chord grid builds chords on. */
export const isHeptatonic = (s: Scale): boolean => s.intervals.length === 7;

/** True when the scale has a major third, which decides which progression set to offer. */
export const hasMajorThird = (s: Scale): boolean => isHeptatonic(s) && s.intervals[2] === 4;

/** Index into SCALES for a scale name, or -1 when there is none. */
export const scaleIndexByName = (name: string): number => SCALES.findIndex((s) => s.name === name);
