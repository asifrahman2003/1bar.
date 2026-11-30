export type DrumRow = 'k' | 's' | 'c' | 'o';

/** Families the styles are grouped by in the style picker, in the order they are shown. */
export const DRUM_FAMILIES = [
  'House and techno',
  'Garage and breaks',
  'Slow and half-time',
] as const;
export type DrumFamily = (typeof DRUM_FAMILIES)[number];

export interface DrumPattern {
  name: string;
  family: DrumFamily;
  bpm: number;
  note: string;
  /** Steps (0–15) for kick, snare/clap, closed hat and open hat. */
  k: readonly number[];
  s: readonly number[];
  c: readonly number[];
  o: readonly number[];
}

const E8 = [0, 2, 4, 6, 8, 10, 12, 14];
const FOUR = [0, 4, 8, 12];

export const DRUM_PATTERNS: readonly DrumPattern[] = [
  {
    name: 'House',
    family: 'House and techno',
    bpm: 124,
    note: 'Four on the floor, from your notes. Kick on every beat, clap on 2 and 4, open hat at the end.',
    k: FOUR,
    s: [4, 12],
    c: [0, 2, 4, 6, 8, 10, 12],
    o: [14],
  },
  {
    name: 'Tech house',
    family: 'House and techno',
    bpm: 126,
    note: 'Four on the floor, open hat on every off-beat, and ghost hats on the 16ths for shuffle. Turn the clap down and let the bass carry the groove.',
    k: FOUR,
    s: [4, 12],
    c: [1, 3, 7, 9, 11, 15],
    o: [2, 6, 10, 14],
  },
  {
    name: 'Deep house',
    family: 'House and techno',
    bpm: 120,
    note: 'Slower and softer. Closed hat on the off-beats with one pickup at the end of the bar.',
    k: FOUR,
    s: [4, 12],
    c: [2, 6, 10, 14, 15],
    o: [],
  },
  {
    name: 'Afro house',
    family: 'House and techno',
    bpm: 122,
    note: 'Steady kick under a syncopated rim or clap. The percussion pattern is the hook.',
    k: FOUR,
    s: [3, 6, 10, 12],
    c: E8,
    o: [2, 10],
  },
  {
    name: 'Techno',
    family: 'House and techno',
    bpm: 132,
    note: 'Same kick, open hat on every off-beat, 16th hats filling the gaps.',
    k: FOUR,
    s: [4, 12],
    c: [0, 1, 3, 4, 5, 7, 8, 9, 11, 12, 13, 15],
    o: [2, 6, 10, 14],
  },
  {
    name: 'Trance',
    family: 'House and techno',
    bpm: 138,
    note: 'Four on the floor with a loud open hat on every off-beat and closed hats rolling on the 16ths between. Clap on 2 and 4.',
    k: FOUR,
    s: [4, 12],
    c: [0, 1, 3, 4, 5, 7, 8, 9, 11, 12, 13, 15],
    o: [2, 6, 10, 14],
  },
  {
    name: 'Speed garage',
    family: 'Garage and breaks',
    bpm: 132,
    note: 'Four on the floor with shuffled garage hats on top. Add swing.',
    k: FOUR,
    s: [4, 12],
    c: [2, 3, 6, 10, 11, 14],
    o: [],
  },
  {
    name: 'UK garage',
    family: 'Garage and breaks',
    bpm: 132,
    note: 'Two-step: the kick skips beats, the hats shuffle. Add swing.',
    k: [0, 10],
    s: [4, 12],
    c: [2, 3, 6, 10, 11, 14],
    o: [],
  },
  {
    name: 'Breakbeat',
    family: 'Garage and breaks',
    bpm: 130,
    note: 'Broken kick with the snare on 2 and 4, plus a late ghost snare.',
    k: [0, 3, 10],
    s: [4, 12, 15],
    c: E8,
    o: [],
  },
  {
    name: 'Drum and bass',
    family: 'Garage and breaks',
    bpm: 174,
    note: 'The two-step skeleton at high tempo. Snare stays on 2 and 4.',
    k: [0, 10],
    s: [4, 12],
    c: E8,
    o: [],
  },
  {
    name: 'Jersey club',
    family: 'Garage and breaks',
    bpm: 140,
    note: 'Five kicks to the bar: three straight, then two quick ones that bounce into the next bar.',
    k: [0, 4, 8, 11, 14],
    s: [4, 12],
    c: E8,
    o: [],
  },
  {
    name: 'Dubstep',
    family: 'Slow and half-time',
    bpm: 140,
    note: 'Half-time: kick on 1, one big snare on 3, lots of space between.',
    k: [0, 11],
    s: [8],
    c: E8,
    o: [],
  },
  {
    name: 'Trap',
    family: 'Slow and half-time',
    bpm: 140,
    note: 'Half-time: one snare on beat 3, with a hat roll at the end of the bar.',
    k: [0, 6, 10],
    s: [8],
    c: [0, 2, 4, 6, 8, 10, 12, 13, 14, 15],
    o: [],
  },
  {
    name: 'Dembow',
    family: 'Slow and half-time',
    bpm: 95,
    note: 'Steady kick with the snare pushing between the beats.',
    k: FOUR,
    s: [3, 6, 11, 14],
    c: E8,
    o: [],
  },
  {
    name: 'Boom bap',
    family: 'Slow and half-time',
    bpm: 90,
    note: 'Laid-back kick and snare. Nudge the hats late for swing.',
    k: [0, 7, 10],
    s: [4, 12],
    c: E8,
    o: [],
  },
];

/** One row per drum, 16 steps per bar (so 16 × bars long). */
export type DrumHits = Record<DrumRow, boolean[]>;

/** A one-bar preset as hits, repeated across `bars` bars. */
export function patternToHits(p: DrumPattern, bars = 1): DrumHits {
  const row = (steps: readonly number[]) =>
    Array.from({ length: 16 * bars }, (_, i) => steps.includes(i % 16));
  return { k: row(p.k), s: row(p.s), c: row(p.c), o: row(p.o) };
}

export const DRUM_ROWS: readonly { id: DrumRow; name: string; color: string }[] = [
  { id: 'o', name: 'Open hat', color: '#7EE0B0' },
  { id: 'c', name: 'Closed hat', color: '#7CC4F5' },
  { id: 's', name: 'Snare / clap', color: '#F598B4' },
  { id: 'k', name: 'Kick', color: '#FFB32C' },
];
