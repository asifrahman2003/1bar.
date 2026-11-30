import { STEPS_PER_BAR, repeatBar, type GridRes } from './grid';

/**
 * Melody sketches live on a grid of 16 steps per bar, 1–4 bars long. Each step
 * holds a scale-row index (0 = root, nS = root an octave up) or -1 for a rest.
 */
export type Melody = number[];

export const REST = -1;
/** An empty melody of `length` steps (one bar by default). */
export const emptyMelody = (length = STEPS_PER_BAR): Melody => Array.from({ length }, () => REST);

/** Default sketch from the prototype. */
export const DEFAULT_MELODY: Melody = [0, -1, -1, 2, -1, -1, 4, -1, 3, -1, -1, 2, -1, -1, 0, -1];

export interface MelodyContext {
  /** Number of notes in the scale (rows 0..scaleSize; scaleSize is the octave). */
  scaleSize: number;
  /** Scale rows of the first chord of the loop (root, third, fifth). */
  chordTones: readonly number[];
  /** Rows of a five-note subset (pentatonic) for seven-note scales, else null. */
  pentatonic: readonly number[] | null;
}

export type Rng = () => number;

/** Builds the context for a scale and the first chord degree of the loop. */
export function melodyContext(intervals: readonly number[], firstDegree: number): MelodyContext {
  const n = intervals.length;
  const seven = n === 7;
  const chordTones = seven
    ? [firstDegree, (firstDegree + 2) % 7, (firstDegree + 4) % 7]
    : [0, Math.floor(n / 2), n];
  const minorThird = seven && intervals[2] === 3;
  const pentatonic = seven ? (minorThird ? [0, 2, 3, 4, 6, n] : [0, 1, 2, 4, 5, n]) : null;
  return { scaleSize: n, chordTones, pentatonic };
}

/** The six hit points used by most generators: a 3-3-2 feel across the bar. */
const HITS = [0, 3, 6, 8, 11, 14] as const;

export interface MelodyGenerator {
  name: string;
  explain: string;
  /** One bar (16 steps). */
  run: (ctx: MelodyContext, rng: Rng) => Melody;
  /**
   * Several bars at once, for generators that can shape a longer phrase.
   * Without it, generateMelody repeats one bar across the length.
   */
  runBars?: (ctx: MelodyContext, rng: Rng, bars: number) => Melody;
}

const pick = <T>(a: readonly T[], rng: Rng): T => a[Math.floor(rng() * a.length)]!;

/**
 * Repeat and vary: a three-note idea on every beat, with only the very last one
 * changed to the home note. Over several bars only the last bar varies, so the
 * phrase answers itself once, at the end.
 */
function repeatAndVary(c: MelodyContext, rng: Rng, bars: number): Melody {
  const m = emptyMelody(STEPS_PER_BAR * bars);
  const a = [
    pick(c.chordTones, rng),
    clampRow(pick(c.chordTones, rng) + 1, c.scaleSize),
    pick(c.chordTones, rng),
  ];
  for (let bar = 0; bar < bars; bar++) {
    [0, 4, 8, 12].forEach((b, k) => {
      const at = bar * STEPS_PER_BAR + b;
      m[at] = a[0]!;
      m[at + 1] = a[1]!;
      m[at + 3] = k === 3 && bar === bars - 1 ? c.chordTones[0]! : a[2]!;
    });
  }
  return m;
}

export const MELODY_GENERATORS: readonly MelodyGenerator[] = [
  {
    name: 'Chord tones',
    explain:
      'Chord tones: every note is taken from the first chord of your loop, so nothing can clash.',
    run: (c, rng) => {
      const m = emptyMelody();
      HITS.forEach((h) => (m[h] = pick(c.chordTones, rng)));
      return m;
    },
  },
  {
    name: 'Step by step',
    explain:
      'Step by step: it starts on a chord note and then moves to the note next door each time, like walking up or down stairs.',
    run: (c, rng) => {
      const m = emptyMelody();
      let r = pick(c.chordTones, rng);
      HITS.forEach((h) => {
        m[h] = r;
        r = clampRow(r + pick([-1, 1, 1, -1, 2], rng), c.scaleSize);
      });
      return m;
    },
  },
  {
    name: 'Call and response',
    explain:
      'Call and response: a short phrase in beats 1 and 2, the same phrase again in beats 3 and 4, ending on the home note as the answer.',
    run: (c, rng) => {
      const m = emptyMelody();
      const a = [
        pick(c.chordTones, rng),
        pick(c.chordTones, rng),
        pick([1, 2, 3, 4], rng) % (c.scaleSize + 1),
      ];
      [0, 2, 3].forEach((h, i) => {
        m[h] = a[i]!;
        m[h + 8] = a[i]!;
      });
      m[6] = clampRow(a[2]! + 1, c.scaleSize);
      m[14] = c.chordTones[0]!;
      return m;
    },
  },
  {
    name: 'Rhythm on one note',
    explain:
      'Rhythm on one note: get the rhythm right first. Then drag single notes up or down by clicking other rows.',
    run: (c) => {
      const m = emptyMelody();
      const r = clampRow(c.chordTones[2]!, c.scaleSize);
      HITS.forEach((h) => (m[h] = r));
      return m;
    },
  },
  {
    name: 'Arpeggio',
    explain:
      'Arpeggio: the notes of the chord played one after another, up and then back down, on every 8th note.',
    run: (c) => {
      const m = emptyMelody();
      const up = [...c.chordTones].sort((a, b) => a - b);
      const seq = [...up, c.scaleSize, ...[...up].reverse()];
      for (let q = 0; q < 8; q++) m[q * 2] = seq[q % seq.length]!;
      return m;
    },
  },
  {
    name: 'Rise and fall',
    explain:
      'Rise and fall: the line climbs to one high point and comes back down. Most memorable melodies have a single peak.',
    run: (c, rng) => {
      const m = emptyMelody();
      const b0 = pick([0, 1, 2], rng);
      [0, 1, 2, 3, 2, 1].forEach((d, i) => (m[HITS[i]!] = clampRow(b0 + d, c.scaleSize)));
      m[HITS[3]] = clampRow(b0 + 4, c.scaleSize);
      return m;
    },
  },
  {
    name: 'Repeat and vary',
    explain:
      'Repeat and vary: one tiny three-note idea played on every beat, with only the last one changed. Repetition makes it stick.',
    run: (c, rng) => repeatAndVary(c, rng, 1),
    runBars: repeatAndVary,
  },
  {
    name: 'Five notes only',
    explain:
      'Five notes only: it uses a pentatonic set, five of the seven scale notes with the two tense ones left out. Very hard to make sound wrong.',
    run: (c, rng) => {
      const m = emptyMelody();
      const set = c.pentatonic ?? [0, 1, 2, 3, c.scaleSize];
      let r = pick([0, 2, 3], rng);
      HITS.forEach((h) => {
        m[h] = set[r % set.length]!;
        r = Math.max(0, Math.min(set.length - 1, r + pick([-1, 1, 1, -1], rng)));
      });
      return m;
    },
  },
  {
    name: 'Off the beat',
    explain:
      'Off the beat: every note lands between the kicks. It leaves the downbeats to the drums and makes the melody bounce.',
    run: (c, rng) => {
      const m = emptyMelody();
      [2, 6, 10, 14].forEach((h) => (m[h] = pick(c.chordTones, rng)));
      m[pick([5, 13], rng)] = clampRow(pick(c.chordTones, rng) + 1, c.scaleSize);
      return m;
    },
  },
];

export function clampRow(r: number, scaleSize: number): number {
  return Math.max(0, Math.min(scaleSize, r));
}

/**
 * Write a new idea of `bars` bars. Generators that can shape a longer phrase do;
 * the others make one bar and repeat it, like Duplicate Loop in Live. On the
 * 1/8 grid the result is moved onto 8th notes so every note can be edited.
 */
export function generateMelody(
  g: MelodyGenerator,
  ctx: MelodyContext,
  rng: Rng,
  bars = 1,
  res: GridRes = 16,
): Melody {
  const m = g.runBars ? g.runBars(ctx, rng, bars) : repeatBar(g.run(ctx, rng), bars);
  return res === 8 ? quantizeMelody(m, 2) : m;
}

/**
 * Move notes onto a grid of `every` 16ths. A note between grid steps moves to
 * the one before it if that is free, else the one after it (within the loop);
 * if both are taken it is dropped. Only used for freshly generated ideas.
 */
export function quantizeMelody(m: Melody, every: number): Melody {
  if (every <= 1) return [...m];
  const out = m.map((r, i) => (i % every === 0 ? r : REST));
  m.forEach((r, i) => {
    if (r < 0 || i % every === 0) return;
    const before = i - (i % every);
    const after = before + every;
    if (out[before] === REST) out[before] = r;
    else if (after < m.length && out[after] === REST) out[after] = r;
  });
  return out;
}

export interface MelodyModifier {
  name: string;
  /**
   * @param m the whole melody (every bar).
   * @param scaleSize notes in the scale.
   * @param step one grid step in 16ths: 1 on the 1/16 grid, 2 on the 1/8 grid.
   */
  run: (m: Melody, scaleSize: number, step?: number) => Melody;
}

export const MELODY_MODIFIERS: readonly MelodyModifier[] = [
  {
    name: 'Play it backwards',
    // Reverse grid step by grid step, so notes on the grid stay on the grid.
    run: (m, _n, step = 1) => {
      const len = m.length;
      const out = emptyMelody(len);
      m.forEach((r, i) => (out[(((len - step - i) % len) + len) % len] = r));
      return out;
    },
  },
  { name: 'Flip upside down', run: (m, n) => m.map((r) => (r < 0 ? REST : n - r)) },
  {
    name: 'Start one step later',
    run: (m, _n, step = 1) => m.map((_, i) => m[(i - step + m.length) % m.length]!),
  },
  { name: 'Move it up a note', run: (m, n) => m.map((r) => (r < 0 ? REST : clampRow(r + 1, n))) },
  {
    name: 'Thin it out',
    run: (m) => {
      let k = 0;
      return m.map((r) => {
        if (r < 0) return REST;
        k++;
        return k % 2 === 0 ? REST : r;
      });
    },
  },
  { name: 'Clear', run: (m) => emptyMelody(m.length) },
];

/** MIDI notes for each melody row, starting from the root in the octave above middle C. */
export function melodyRowMidis(rootPc: number, intervals: readonly number[]): number[] {
  const out: number[] = [];
  for (let i = 0; i <= intervals.length; i++)
    out.push(60 + rootPc + (i < intervals.length ? intervals[i]! : 12));
  return out;
}
