/**
 * @file src/content/drumPatterns.ts
 * @author Asifur Rahman
 * @description The drum styles for the Drums page sequencer: the seven drum rows, the style
 * families and one bar of steps per row for each style, plus `patternToHits` to repeat a pattern
 * across bars.
 *
 * Steps are 16th notes, 0 to 15 in a 4/4 bar. drumPatterns.test.ts checks every pattern.
 */

/**
 * The drum-machine rows, in the order they are played and shown in the mixer: kick, snare,
 * clap, closed hat, open hat, shaker and perc.
 */
export const DRUM_ROW_IDS = ['k', 's', 'cl', 'c', 'o', 'sh', 'pc'] as const;
export type DrumRow = (typeof DRUM_ROW_IDS)[number];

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
  /** The style's typical tempo, in beats per minute. */
  bpm: number;
  note: string;
  /** Steps (0–15) for kick, snare, clap, closed hat, open hat, shaker and perc. */
  k: readonly number[];
  s: readonly number[];
  cl: readonly number[];
  c: readonly number[];
  o: readonly number[];
  sh: readonly number[];
  pc: readonly number[];
}

const E8 = [0, 2, 4, 6, 8, 10, 12, 14];
const FOUR = [0, 4, 8, 12];
/** Every 16th, and the 16ths between the 8th notes (the "e" and "a" of each beat). */
const S16 = Array.from({ length: 16 }, (_, i) => i);
const BETWEEN = [1, 3, 5, 7, 9, 11, 13, 15];
const BACKBEAT = [4, 12];

export const DRUM_PATTERNS: readonly DrumPattern[] = [
  {
    name: 'House',
    family: 'House and techno',
    bpm: 124,
    note: 'Four on the floor, from my notebooks. Kick on every beat, clap on 2 and 4, open hat at the end. Added: a shaker on the 16ths between the hats.',
    k: FOUR,
    s: [],
    cl: BACKBEAT,
    c: [0, 2, 4, 6, 8, 10, 12],
    o: [14],
    sh: BETWEEN,
    pc: [],
  },
  {
    name: 'Tech house',
    family: 'House and techno',
    bpm: 126,
    note: 'Four on the floor, open hat on every off-beat, and ghost hats on the 16ths for shuffle. A shaker on every 16th drives it and a perc answers between the kicks. Turn the clap down and let the bass carry the groove.',
    k: FOUR,
    s: [],
    cl: BACKBEAT,
    c: [1, 3, 7, 9, 11, 15],
    o: [2, 6, 10, 14],
    sh: S16,
    pc: [3, 10, 13],
  },
  {
    name: 'Deep house',
    family: 'House and techno',
    bpm: 120,
    note: 'Slower and softer. Clap on 2 and 4, closed hat on the off-beats with one pickup at the end of the bar, a quiet shaker on the 16ths and two perc hits in the gaps.',
    k: FOUR,
    s: [],
    cl: BACKBEAT,
    c: [2, 6, 10, 14, 15],
    o: [],
    sh: S16,
    pc: [7, 13],
  },
  {
    name: 'Afro house',
    family: 'House and techno',
    bpm: 122,
    note: 'Steady kick under a syncopated clap, a shaker on every 16th and a conga-style perc in the gaps. The percussion pattern is the hook.',
    k: FOUR,
    s: [],
    cl: [3, 6, 10, 12],
    c: E8,
    o: [2, 10],
    sh: S16,
    pc: [1, 7, 9, 14],
  },
  {
    name: 'Techno',
    family: 'House and techno',
    bpm: 132,
    note: 'Same kick, clap on 2 and 4, open hat on every off-beat, 16th hats filling the gaps. One perc pattern that never changes keeps it hypnotic.',
    k: FOUR,
    s: [],
    cl: BACKBEAT,
    c: [0, 1, 3, 4, 5, 7, 8, 9, 11, 12, 13, 15],
    o: [2, 6, 10, 14],
    sh: [],
    pc: [6, 11, 14],
  },
  {
    name: 'Trance',
    family: 'House and techno',
    bpm: 138,
    note: 'Four on the floor with a loud open hat on every off-beat and closed hats rolling on the 16ths between. Clap layered on the snare on 2 and 4, and a shaker rolling on every 16th.',
    k: FOUR,
    s: [4, 12],
    cl: BACKBEAT,
    c: [0, 1, 3, 4, 5, 7, 8, 9, 11, 12, 13, 15],
    o: [2, 6, 10, 14],
    sh: S16,
    pc: [],
  },
  {
    name: 'Speed garage',
    family: 'Garage and breaks',
    bpm: 132,
    note: 'Four on the floor with shuffled garage hats on top. A clap layered on the snare on 2 and 4. Add swing.',
    k: FOUR,
    s: [4, 12],
    cl: BACKBEAT,
    c: [2, 3, 6, 10, 11, 14],
    o: [],
    sh: [],
    pc: [7, 14],
  },
  {
    name: 'UK garage',
    family: 'Garage and breaks',
    bpm: 132,
    note: 'Two-step: the kick skips beats, the hats shuffle, and a perc ticks between the snares. Add swing.',
    k: [0, 10],
    s: [4, 12],
    cl: [],
    c: [2, 3, 6, 10, 11, 14],
    o: [],
    sh: [],
    pc: [7, 9, 15],
  },
  {
    name: 'Breakbeat',
    family: 'Garage and breaks',
    bpm: 130,
    note: 'Broken kick with the snare on 2 and 4, plus a late ghost snare. Two perc hits fill the holes in the kick.',
    k: [0, 3, 10],
    s: [4, 12, 15],
    cl: [],
    c: E8,
    o: [],
    sh: [],
    pc: [6, 13],
  },
  {
    name: 'Drum and bass',
    family: 'Garage and breaks',
    bpm: 174,
    note: 'The two-step skeleton at high tempo. Snare stays on 2 and 4, a shaker runs on every 16th, and a perc ghosts around the kick.',
    k: [0, 10],
    s: [4, 12],
    cl: [],
    c: E8,
    o: [],
    sh: S16,
    pc: [7, 9],
  },
  {
    name: 'Jersey club',
    family: 'Garage and breaks',
    bpm: 140,
    note: 'Five kicks to the bar: three straight, then two quick ones that bounce into the next bar. Clap on 2 and 4.',
    k: [0, 4, 8, 11, 14],
    s: [],
    cl: BACKBEAT,
    c: E8,
    o: [],
    sh: [],
    pc: [],
  },
  {
    name: 'Dubstep',
    family: 'Slow and half-time',
    bpm: 140,
    note: 'Half-time: kick on 1, one big snare on 3, lots of space between.',
    k: [0, 11],
    s: [8],
    cl: [],
    c: E8,
    o: [],
    sh: [],
    pc: [],
  },
  {
    name: 'Trap',
    family: 'Slow and half-time',
    bpm: 140,
    note: 'Half-time: one snare on beat 3 with a clap layered on it, a hat roll at the end of the bar and a sparse perc.',
    k: [0, 6, 10],
    s: [8],
    cl: [8],
    c: [0, 2, 4, 6, 8, 10, 12, 13, 14, 15],
    o: [],
    sh: [],
    pc: [3, 13],
  },
  {
    name: 'Dembow',
    family: 'Slow and half-time',
    bpm: 95,
    note: 'Steady kick with the snare pushing between the beats. A shaker fills the 16ths between the hats.',
    k: FOUR,
    s: [3, 6, 11, 14],
    cl: [],
    c: E8,
    o: [],
    sh: BETWEEN,
    pc: [],
  },
  {
    name: 'Boom bap',
    family: 'Slow and half-time',
    bpm: 90,
    note: 'Laid-back kick and snare. Nudge the hats late for swing.',
    k: [0, 7, 10],
    s: [4, 12],
    cl: [],
    c: E8,
    o: [],
    sh: [],
    pc: [],
  },
];

/** One row per drum, 16 steps per bar (so 16 × bars long). */
export type DrumHits = Record<DrumRow, boolean[]>;

/** A one-bar preset as hits, repeated across `bars` bars. */
export function patternToHits(p: DrumPattern, bars = 1): DrumHits {
  const row = (steps: readonly number[]) =>
    Array.from({ length: 16 * bars }, (_, i) => steps.includes(i % 16));
  return Object.fromEntries(DRUM_ROW_IDS.map((id) => [id, row(p[id])])) as DrumHits;
}

/** The rows of the step grid, top to bottom: kick at the bottom, like the pads of a Drum Rack. */
export const DRUM_ROWS: readonly { id: DrumRow; name: string; color: string }[] = [
  { id: 'pc', name: 'Perc', color: '#F2E55C' },
  { id: 'sh', name: 'Shaker', color: '#B9E86A' },
  { id: 'o', name: 'Open hat', color: '#7EE0B0' },
  { id: 'c', name: 'Closed hat', color: '#7CC4F5' },
  { id: 'cl', name: 'Clap', color: '#B79CF5' },
  { id: 's', name: 'Snare', color: '#F598B4' },
  { id: 'k', name: 'Kick', color: '#FFB32C' },
];
