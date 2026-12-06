/**
 * @file src/theory/melody.ts
 * @author Asifur Rahman
 * @description The melody sketch: a grid of scale rows, 16 steps per bar, 1–4 bars. Covers the
 * chord under each step, the melody ideas (generators) and modifiers, fitting a line to the chords,
 * re-pitching and re-timing, and quantizing to the grid.
 */

import { MAX_BARS, STEPS_PER_BAR, clampBars, resizeLoop, type Bars, type GridRes } from './grid';
import { chordToneSteps, type ChordType } from './chords';
import { chordIndexAt } from './progressions';

/**
 * Melody sketches live on a grid of 16 steps per bar, 1–4 bars long. Each step
 * holds a scale-row index (0 = root, nS = root an octave up) or -1 for a rest.
 */
export type Melody = number[];

/** A step with no note. */
export const REST = -1;
/** An empty melody of `length` steps (one bar by default). */
export const emptyMelody = (length = STEPS_PER_BAR): Melody => Array.from({ length }, () => REST);

/** Default sketch from the prototype. */
export const DEFAULT_MELODY: Melody = [0, -1, -1, 2, -1, -1, 4, -1, 3, -1, -1, 2, -1, -1, 0, -1];

/**
 * What an idea needs to know about the music under it: the scale, and which chord
 * sounds at every step. The chords follow the loop with the same maths as the
 * player (`chordIndexAt`), so step s of the melody meets the chord the loop plays there.
 */
export interface MelodyContext {
  /** Number of notes in the scale (rows 0..scaleSize; scaleSize is the octave). */
  scaleSize: number;
  /**
   * The chords of the loop in order, each as scale rows [root, third, fifth]
   * (0 … scaleSize − 1). A sus chord has its 2nd or 4th in place of the third. Scales without seven notes have no chords: one home chord
   * built from the scale's nearest third and fifth stands in.
   */
  chords: readonly (readonly number[])[];
  /** "Change chord every", in 16th steps: 16 = one chord per bar. */
  changeEvery: number;
  /** Rows of a five-note subset (pentatonic) for seven-note scales, else null. */
  pentatonic: readonly number[] | null;
  /** The melody in the grid now, for ideas that answer it. */
  current?: Melody;
}

/** Random source from 0 (inclusive) to 1 (exclusive), like Math.random. Tests pass a fixed one. */
export type Rng = () => number;

/** A home chord for scales without seven notes: the root and the notes nearest a third and a fifth. */
function homeChord(intervals: readonly number[]): number[] {
  const n = intervals.length;
  const nearest = (target: number, avoid: number) => {
    let best = -1;
    for (let i = 1; i < n; i++) {
      if (i === avoid) continue;
      const d = Math.abs(intervals[i]! - target);
      const bd = best < 0 ? Infinity : Math.abs(intervals[best]! - target);
      // Ties go to the higher note: the major third, the augmented fifth.
      if (d < bd || (d === bd && intervals[i]! > intervals[best]!)) best = i;
    }
    return best;
  };
  // 3.5 semitones sits between a minor and a major third, so either counts as near.
  const third = nearest(3.5, -1);
  const fifth = nearest(7, third);
  return [0, third, fifth].filter((r) => r >= 0);
}

/**
 * Builds the context for a scale and the loop's chords.
 * @param degrees the loop's scale degrees (or one degree), as the chord loop stores them.
 * @param changeEvery "Change chord every", in 16th steps.
 * @param current the melody in the grid now, for Counter-melody.
 * @param chordType the Chords page's chord type: sus chords swap the third for the sus note.
 */
export function melodyContext(
  intervals: readonly number[],
  degrees: number | readonly number[] = 0,
  changeEvery: number = STEPS_PER_BAR,
  current?: Melody,
  chordType: ChordType = 'triad',
): MelodyContext {
  const n = intervals.length;
  const seven = n === 7;
  const list = typeof degrees === 'number' ? [degrees] : degrees;
  const chords =
    seven && list.length
      ? list.map((d) => chordToneSteps({ intervals }, ((Math.round(d) % 7) + 7) % 7, chordType))
      : [homeChord(intervals)];
  const minorThird = seven && intervals[2] === 3;
  // Drop the two tense notes: the 2nd and 6th of a minor-type scale, the 4th and 7th of a major
  // one.
  const pentatonic = seven ? (minorThird ? [0, 2, 3, 4, 6, n] : [0, 1, 2, 4, 5, n]) : null;
  const ctx: MelodyContext = {
    scaleSize: n,
    chords,
    changeEvery: Math.max(1, Math.round(changeEvery)),
    pentatonic,
  };
  if (current) ctx.current = current;
  return ctx;
}

/* ---------- The chord under each step. ---------- */

/** The chord sounding at `step` of the melody, as scale rows [root, third, fifth]. */
export function melodyChordAt(ctx: MelodyContext, step: number): readonly number[] {
  const i = chordIndexAt(0, Math.max(0, step), ctx.changeEvery, ctx.chords.length);
  return ctx.chords[i] ?? ctx.chords[0] ?? [0];
}

/** Every grid row (0..scaleSize) that is a note of the chord at `step`, low to high. */
export function chordTonesAt(ctx: MelodyContext, step: number): number[] {
  const rows = new Set<number>();
  for (const t of melodyChordAt(ctx, step)) {
    rows.add(t);
    // The root row repeats an octave up at the top of the grid.
    if (t === 0) rows.add(ctx.scaleSize);
  }
  return [...rows].sort((a, b) => a - b);
}

/** The grid rows that hold the root of the chord at `step` (two when it is the key's root). */
export function rootRowsAt(ctx: MelodyContext, step: number): number[] {
  const root = melodyChordAt(ctx, step)[0] ?? 0;
  return root === 0 ? [0, ctx.scaleSize] : [root];
}

/** Beats 1 and 3 of every bar, and every step where the chord changes. */
export const isStrongStep = (ctx: MelodyContext, step: number): boolean =>
  step % 8 === 0 || step % ctx.changeEvery === 0;

/** The row in `candidates` closest to `target`; a tie goes to the lower one. */
export function nearestRow(target: number, candidates: readonly number[]): number {
  let best = candidates[0];
  if (best === undefined) return target;
  for (const c of candidates) {
    const d = Math.abs(c - target);
    const bd = Math.abs(best - target);
    if (d < bd || (d === bd && c < best)) best = c;
  }
  return best;
}

/**
 * The scale row that belongs to the most chords of the loop: a note that can sit
 * still while the chords change under it. Ties go to the row nearest the middle.
 */
export function commonTone(ctx: MelodyContext): number {
  const n = ctx.scaleSize;
  const mid = Math.round(n / 2);
  let best = 0;
  let bestCount = -1;
  for (let r = 0; r <= n; r++) {
    const count = ctx.chords.filter((ch) => ch.includes(r % n)).length;
    if (count > bestCount || (count === bestCount && Math.abs(r - mid) < Math.abs(best - mid))) {
      best = r;
      bestCount = count;
    }
  }
  return best;
}

export function clampRow(r: number, scaleSize: number): number {
  return Math.max(0, Math.min(scaleSize, r));
}

/** Index of the last note, or -1. */
export function lastNote(m: Melody): number {
  for (let i = m.length - 1; i >= 0; i--) if (m[i]! >= 0) return i;
  return -1;
}

/** A random element of `a`. */
const pick = <T>(a: readonly T[], rng: Rng): T => a[Math.floor(rng() * a.length)]!;
/** The middle row of a grid with `n` scale notes. */
const mid = (n: number) => Math.round(n / 2);
/** Rows strictly inside the grid (not the lowest or highest), or all of them if none are. */
const inner = (rows: readonly number[], n: number) => {
  const kept = rows.filter((t) => t > 0 && t < n);
  return kept.length ? kept : rows;
};
/** Move by `d` rows, bouncing back off the top and bottom of the grid. */
const walk = (r: number, d: number, n: number) =>
  r + d < 0 || r + d > n ? clampRow(r - d, n) : r + d;
/** Keep `palette` rows when some of `rows` are in it. */
const within = (rows: readonly number[], palette?: readonly number[] | null) => {
  if (!palette) return rows;
  const kept = rows.filter((r) => palette.includes(r));
  return kept.length ? kept : rows;
};
/** The steps of a one-bar `pattern`, repeated over `bars` bars. */
const hitsOver = (bars: number, pattern: readonly number[]) =>
  Array.from({ length: bars }, (_, b) => pattern.map((h) => b * STEPS_PER_BAR + h)).flat();

/**
 * The next chord note from `prev` at `step`: the same or nearest (0), the next
 * one up (1) or the next one down (-1). Falls back to the nearest one.
 */
function chordStep(tones: readonly number[], prev: number, dir: number): number {
  if (dir > 0) return tones.find((t) => t > prev) ?? nearestRow(prev, tones);
  if (dir < 0) return [...tones].reverse().find((t) => t < prev) ?? nearestRow(prev, tones);
  return nearestRow(prev, tones);
}

/**
 * Make an idea fit the chords: a note on beat 1 or 3, or where the chord changes,
 * moves to the nearest note of the chord there, and so does the last note. Other
 * notes are passing notes and stay. With a `palette`, chord notes in it come first.
 */
export function landOnChords(
  m: Melody,
  ctx: MelodyContext,
  palette?: readonly number[] | null,
): Melody {
  const n = ctx.scaleSize;
  const out = m.map((r) => (r < 0 ? REST : clampRow(r, n)));
  const fit = (s: number) => {
    const tones = chordTonesAt(ctx, s);
    if (!tones.includes(out[s]!)) out[s] = nearestRow(out[s]!, within(tones, palette));
  };
  out.forEach((r, s) => {
    if (r >= 0 && isStrongStep(ctx, s)) fit(s);
  });
  const last = lastNote(out);
  if (last >= 0) fit(last);
  return out;
}

/** End the phrase on the root of the chord under its last note, the one nearest the note before. */
function endOnRoot(m: Melody, ctx: MelodyContext, palette?: readonly number[] | null): Melody {
  const last = lastNote(m);
  if (last < 0) return m;
  let before = last - 1;
  while (before >= 0 && m[before]! < 0) before--;
  const from = before >= 0 ? m[before]! : m[last]!;
  const roots = within(rootRowsAt(ctx, last), palette);
  const ok = !palette || roots.some((r) => palette.includes(r));
  m[last] = nearestRow(from, ok ? roots : within(chordTonesAt(ctx, last), palette));
  return m;
}

/**
 * A line through `onsets` that climbs to one high point (at `peakAt` of the way
 * through) and falls back to the root of the last chord. Chord notes on beats 1
 * and 3; the peak is a chord note and the only note that high.
 */
function arcLine(
  ctx: MelodyContext,
  rng: Rng,
  length: number,
  onsets: readonly number[],
  peakAt: number,
): Melody {
  const n = ctx.scaleSize;
  const m = emptyMelody(length);
  const N = onsets.length;
  if (!N) return m;
  // With three or more notes the peak is never the first or the last one.
  const peak = N < 3 ? N - 1 : Math.max(1, Math.min(N - 2, Math.round((N - 1) * peakAt)));
  const low = pick([0, 1, 2], rng);
  const high = clampRow(low + pick([4, 5, 6], rng), n);
  let prev = -1;
  onsets.forEach((s, i) => {
    // Up to the peak the line never steps down; after it, never up.
    const rising = i <= peak;
    const t = rising ? (peak ? i / peak : 1) : (N - 1 - i) / (N - 1 - peak);
    let r = Math.round(low + (high - low) * t);
    if (prev >= 0) r = rising ? Math.max(r, prev) : Math.min(r, prev);
    if (isStrongStep(ctx, s) || i === peak) {
      const tones = chordTonesAt(ctx, s);
      const way = prev < 0 ? tones : tones.filter((x) => (rising ? x >= prev : x <= prev));
      r = nearestRow(r, way.length ? way : tones);
    }
    m[s] = r;
    prev = r;
  });
  endOnRoot(m, ctx);
  // One peak: nothing else reaches the high point.
  const top = m[onsets[peak]!]!;
  onsets.forEach((s, i) => {
    if (i === peak || m[s]! < top) return;
    const lower = chordTonesAt(ctx, s).filter((t) => t < top);
    const before = i > 0 ? m[onsets[i - 1]!]! : top - 1;
    m[s] =
      (isStrongStep(ctx, s) || i === N - 1) && lower.length ? nearestRow(before, lower) : top - 1;
  });
  return m;
}

/* ---------- The ideas. ---------- */

/** What an idea is for, shown as one labelled row of buttons. */
export const MELODY_GROUPS = [
  'Start simple',
  'Hooks for the drop',
  'Arps and movement',
  'Breakdown lines',
  'Answer what you have',
] as const;
export type MelodyGroup = (typeof MELODY_GROUPS)[number];

export interface MelodyGenerator {
  name: string;
  group: MelodyGroup;
  /** One short line: what the idea is and where it goes in a track. */
  explain: string;
  /** Writes `bars` bars (16 steps each) over the chords in `ctx`. */
  run: (ctx: MelodyContext, rng: Rng, bars: number) => Melody;
  /** Rows the idea keeps to (Five notes only). Chord fixes prefer them. */
  palette?: (ctx: MelodyContext) => readonly number[] | null;
  /**
   * The notes of `ctx.current` this idea keeps exactly as they are (Counter-melody).
   * Only the other notes are quantized and fitted to the chords.
   */
  keeps?: (ctx: MelodyContext, bars: number) => Melody;
}

/** The six hit points used by several ideas: a 3-3-2 feel across the bar. */
const HITS = [0, 3, 6, 8, 11, 14] as const;

/**
 * Repeat and vary: a three-note idea on every beat, moved to the nearest notes of
 * each chord, with only the very last note changed to the chord's root.
 */
function repeatAndVary(c: MelodyContext, rng: Rng, bars: number): Melody {
  const n = c.scaleSize;
  const m = emptyMelody(STEPS_PER_BAR * bars);
  const tones = chordTonesAt(c, 0);
  const a0 = pick(inner(tones, n), rng);
  const a1 = walk(a0, pick([1, -1, 2], rng), n);
  const a2 = pick(
    tones.filter((t) => Math.abs(t - a0) <= 3),
    rng,
  );
  for (let bar = 0; bar < bars; bar++) {
    [0, 4, 8, 12].forEach((b, k) => {
      const at = bar * STEPS_PER_BAR + b;
      const x0 = nearestRow(a0, chordTonesAt(c, at));
      const d = x0 - a0;
      m[at] = x0;
      m[at + 1] = clampRow(a1 + d, n);
      m[at + 3] =
        k === 3 && bar === bars - 1
          ? nearestRow(x0, rootRowsAt(c, at + 3))
          : nearestRow(clampRow(a2 + d, n), chordTonesAt(c, at + 3));
    });
  }
  return m;
}

/** Piano-house riff rhythms: syncopated stabs, most ending on the "and" of beat 4. */
const RIFF_RHYTHMS = [
  [0, 3, 6, 10, 14],
  [0, 3, 6, 8, 11, 14],
  [0, 6, 10, 14],
  [0, 3, 6, 10, 12],
] as const;

/** One-note techno rhythms: short and repetitive. */
const TECHNO_RHYTHMS = [
  [0, 3, 6, 10, 13],
  [2, 3, 6, 10, 11, 14],
  [3, 6, 10, 13],
  [0, 3, 6, 8, 11, 14],
] as const;

/** Garage rhythms: two bars, quick pairs with gaps. The second bar answers the first. */
const GARAGE_RHYTHMS = [
  [
    [0, 3, 6, 7, 10, 13],
    [2, 3, 6, 10, 11, 14],
  ],
  [
    [0, 2, 3, 8, 10, 11],
    [3, 6, 7, 10, 14, 15],
  ],
] as const;

/** Trance arp shapes: which chord note (low to high) on each 16th of a beat. */
const TRANCE_SHAPES = [
  [0, 1, 2, 1],
  [0, 1, 2, 3],
  [0, 2, 1, 2],
  [2, 1, 0, 1],
  [0, 1, 0, 2],
] as const;

/** Vocal-style rhythms: two to three notes a bar, with room to breathe. */
const VOCAL_RHYTHMS = [
  [0, 6, 8],
  [0, 4, 10],
  [0, 8, 12],
  [0, 3, 8],
  [2, 8, 12],
] as const;

export const MELODY_GENERATORS: readonly MelodyGenerator[] = [
  {
    name: 'Chord tones',
    group: 'Start simple',
    explain:
      'Chord tones: every note comes from the chord playing under it, so nothing can clash. A safe first idea for any section.',
    run: (c, rng, bars) => {
      const m = emptyMelody(bars * STEPS_PER_BAR);
      let prev = mid(c.scaleSize);
      for (const s of hitsOver(bars, HITS)) {
        const tones = chordTonesAt(c, s);
        const near = tones.filter((t) => Math.abs(t - prev) <= 3);
        prev = pick(near.length ? near : tones, rng);
        m[s] = prev;
      }
      return endOnRoot(m, c);
    },
  },
  {
    name: 'Step by step',
    group: 'Start simple',
    explain:
      'Step by step: it moves to the note next door each time, like walking up or down stairs, and lands on a chord note on beats 1 and 3.',
    run: (c, rng, bars) => {
      const n = c.scaleSize;
      const m = emptyMelody(bars * STEPS_PER_BAR);
      let r = -1;
      for (const s of hitsOver(bars, HITS)) {
        if (r < 0) r = pick(inner(chordTonesAt(c, s), n), rng);
        else {
          const target = walk(r, pick([-1, 1, 1, -1, 2], rng), n);
          r = isStrongStep(c, s) ? nearestRow(target, chordTonesAt(c, s)) : target;
        }
        m[s] = r;
      }
      return endOnRoot(m, c);
    },
  },
  {
    name: 'Rhythm on one note',
    group: 'Start simple',
    explain:
      'Rhythm on one note: get the rhythm right first, then click other rows to change single notes. The note only moves where a chord needs it.',
    run: (c, _rng, bars) => {
      const m = emptyMelody(bars * STEPS_PER_BAR);
      const r = commonTone(c);
      for (const s of hitsOver(bars, HITS)) m[s] = r;
      return m;
    },
  },
  {
    name: 'Five notes only',
    group: 'Start simple',
    explain:
      'Five notes only: a pentatonic set, the scale without its two tense notes. Very hard to make sound wrong.',
    palette: (c) => c.pentatonic,
    run: (c, rng, bars) => {
      const n = c.scaleSize;
      const m = emptyMelody(bars * STEPS_PER_BAR);
      const set = c.pentatonic ?? Array.from({ length: n + 1 }, (_, i) => i);
      let i = -1;
      for (const s of hitsOver(bars, HITS)) {
        const tones = chordTonesAt(c, s).filter((t) => set.includes(t));
        if (i < 0) {
          i = set.indexOf(pick(inner(tones.length ? tones : set, n), rng));
        } else {
          const d = pick([-1, 1, 1, -1], rng);
          // Bounce off the ends of the set instead of sticking there.
          i = i + d < 0 || i + d >= set.length ? i - d : i + d;
        }
        let r = set[i]!;
        if (isStrongStep(c, s) && tones.length) {
          r = nearestRow(r, tones);
          i = set.indexOf(r);
        }
        m[s] = r;
      }
      return endOnRoot(m, c, set);
    },
  },
  {
    name: 'Repeat and vary',
    group: 'Hooks for the drop',
    explain:
      'Repeat and vary: one tiny three-note idea on every beat, moved to fit each chord, with only the last note changed. Repetition makes a drop hook stick.',
    run: repeatAndVary,
  },
  {
    name: 'Off the beat',
    group: 'Hooks for the drop',
    explain:
      'Off the beat: every note lands between the kicks, so beats 1 and 3 are left to the drums and the hook bounces. A classic house drop.',
    run: (c, rng, bars) => {
      const n = c.scaleSize;
      const m = emptyMelody(bars * STEPS_PER_BAR);
      const dirs = [0, pick([1, -1], rng), pick([0, 1, -1], rng), pick([1, -1], rng)];
      const pickup = pick([5, 13], rng);
      const lean = pick([1, -1], rng);
      const anchor = pick(inner(chordTonesAt(c, 2), n), rng);
      for (let bar = 0; bar < bars; bar++) {
        const base = bar * STEPS_PER_BAR;
        let prev = nearestRow(anchor, chordTonesAt(c, base + 2));
        [2, 6, 10, 14].forEach((h, i) => {
          if (i > 0) prev = chordStep(chordTonesAt(c, base + h), prev, dirs[i]!);
          m[base + h] = prev;
        });
        // A 16th just before one of them, one scale step away from it.
        m[base + pickup] = walk(m[base + pickup + 1]!, lean, n);
      }
      return m;
    },
  },
  {
    name: 'Piano-house riff',
    group: 'Hooks for the drop',
    explain:
      'Piano-house riff: syncopated stabs on chord notes that move with every chord; the last hit of a bar jumps early to the next chord. Play it on a piano or organ in the drop.',
    run: (c, rng, bars) => {
      const n = c.scaleSize;
      const m = emptyMelody(bars * STEPS_PER_BAR);
      const rhythm = pick(RIFF_RHYTHMS, rng);
      const dirs = rhythm.map((_, i) => (i === 0 ? 0 : pick([0, 0, 1, -1], rng)));
      const tones = chordTonesAt(c, rhythm[0]);
      const upper = tones.filter((t) => t >= mid(n) - 1);
      const anchor = pick(upper.length ? upper : tones, rng);
      for (let bar = 0; bar < bars; bar++) {
        const base = bar * STEPS_PER_BAR;
        let prev = anchor;
        rhythm.forEach((h, i) => {
          // A hit on the last 8th anticipates the next bar's chord, except at the very end.
          const push = h === 14 && bar < bars - 1;
          const under = chordTonesAt(c, push ? base + STEPS_PER_BAR : base + h);
          prev = i === 0 ? nearestRow(anchor, under) : chordStep(under, prev, dirs[i]!);
          m[base + h] = prev;
        });
      }
      return m;
    },
  },
  {
    name: 'One-note techno',
    group: 'Hooks for the drop',
    explain:
      'One-note techno: one note in a hypnotic rhythm that stays put while the chords change under it. Move a filter in Live instead of adding notes.',
    run: (c, rng, bars) => {
      const n = c.scaleSize;
      const m = emptyMelody(bars * STEPS_PER_BAR);
      const rhythm = pick(TECHNO_RHYTHMS, rng);
      const pedal = commonTone(c);
      // The second pitch: the octave when there is one in the grid, else the next chord note.
      const others = chordTonesAt(c, 0).filter((t) => t !== pedal);
      const second =
        pedal === 0
          ? n
          : pedal === n
            ? 0
            : (others.find((t) => t > pedal) ?? others.at(-1) ?? pedal);
      const accent = rng() < 0.7 ? 1 + Math.floor(rng() * (rhythm.length - 1)) : -1;
      for (let bar = 0; bar < bars; bar++)
        rhythm.forEach((h, i) => (m[bar * STEPS_PER_BAR + h] = i === accent ? second : pedal));
      return m;
    },
  },
  {
    name: 'Garage skip',
    group: 'Hooks for the drop',
    explain:
      "Garage skip: quick pairs of notes with gaps, and a different rhythm every other bar, like 2-step garage. Add a swing groove from Live's Groove Pool for the shuffle.",
    run: (c, rng, bars) => {
      const n = c.scaleSize;
      const m = emptyMelody(bars * STEPS_PER_BAR);
      const [a, b] = pick(GARAGE_RHYTHMS, rng);
      const dirs = [pick([1, -1, 0], rng), pick([1, -1], rng), pick([0, -1], rng)];
      const tones = chordTonesAt(c, 0);
      let prev = pick(inner(tones, n), rng);
      let k = 0;
      for (let bar = 0; bar < bars; bar++) {
        const base = bar * STEPS_PER_BAR;
        const rhythm = bar % 2 === 0 ? a : b;
        rhythm.forEach((h, i) => {
          const s = base + h;
          const pairEnd = i > 0 && rhythm[i - 1] === h - 1;
          if (pairEnd && !isStrongStep(c, s)) {
            // The second note of a pair: one scale step from the first.
            m[s] = walk(prev, pick([1, -1], rng), n);
          } else {
            prev = chordStep(chordTonesAt(c, s), prev, dirs[k++ % dirs.length]!);
            m[s] = prev;
          }
        });
      }
      return endOnRoot(m, c);
    },
  },
  {
    name: 'Arpeggio',
    group: 'Arps and movement',
    explain:
      'Arpeggio: the notes of each chord one after another, up and back down, on every 8th note. Good as a pluck in the intro or under a breakdown.',
    run: (c, _rng, bars) => {
      const m = emptyMelody(bars * STEPS_PER_BAR);
      for (let s = 0; s < m.length; s += 2) {
        const tones = chordTonesAt(c, s);
        const seq = tones.length > 2 ? [...tones, ...tones.slice(1, -1).reverse()] : tones;
        const pos = (s % c.changeEvery) / 2;
        m[s] = seq[pos % seq.length]!;
      }
      return m;
    },
  },
  {
    name: 'Trance 16ths',
    group: 'Arps and movement',
    explain:
      'Trance 16ths: the notes of each chord as a steady 16th-note arp. Open a filter on it through the build-up, then let it run in the drop.',
    run: (c, rng, bars) => {
      const m = emptyMelody(bars * STEPS_PER_BAR);
      const shape = pick(TRANCE_SHAPES, rng);
      for (let s = 0; s < m.length; s++) {
        const tones = chordTonesAt(c, s);
        m[s] = tones[shape[s % 4]! % tones.length]!;
      }
      return m;
    },
  },
  {
    name: 'Rise and fall',
    group: 'Breakdown lines',
    explain:
      'Rise and fall: the line climbs to one high point and comes back down to a root. Most memorable melodies have a single peak.',
    // One bar uses the 3-3-2 hits; longer lines use fewer notes a bar, so the climb is clear.
    run: (c, rng, bars) =>
      arcLine(c, rng, bars * STEPS_PER_BAR, hitsOver(bars, bars > 1 ? [0, 6, 8, 12] : HITS), 0.5),
  },
  {
    name: 'Vocal-style line',
    group: 'Breakdown lines',
    explain:
      'Vocal-style line: few notes with room to breathe, one high point, ending on the root. Lengthen the notes in Live for a breakdown lead.',
    run: (c, rng, bars) => {
      const a = pick(VOCAL_RHYTHMS, rng);
      const b = pick(VOCAL_RHYTHMS, rng);
      const onsets: number[] = [];
      for (let bar = 0; bar < bars; bar++) {
        // The last bar of a longer line holds back: the root on beat 1, then beat 3.
        const rhythm = bars > 1 && bar === bars - 1 ? [0, 8] : bar % 2 === 0 ? a : b;
        onsets.push(...rhythm.map((h) => bar * STEPS_PER_BAR + h));
      }
      return arcLine(c, rng, bars * STEPS_PER_BAR, onsets, 0.6);
    },
  },
  {
    name: 'Call and response',
    group: 'Answer what you have',
    explain:
      "Call and response: a short phrase in beats 1 and 2, the same phrase again in beats 3 and 4, ending on the chord's root as the answer.",
    run: (c, rng, bars) => {
      const n = c.scaleSize;
      const m = emptyMelody(bars * STEPS_PER_BAR);
      const t0 = chordTonesAt(c, 0);
      const a = [pick(t0, rng), pick(t0, rng), pick([1, 2, 3, 4], rng) % (n + 1)] as const;
      for (let bar = 0; bar < bars; bar++) {
        const base = bar * STEPS_PER_BAR;
        for (const half of [0, 8]) {
          const at = base + half;
          const x0 = nearestRow(a[0], chordTonesAt(c, at));
          const d = x0 - a[0];
          m[at] = x0;
          m[at + 2] = nearestRow(clampRow(a[1] + d, n), chordTonesAt(c, at + 2));
          m[at + 3] = clampRow(a[2] + d, n);
        }
        m[base + 6] = walk(m[base + 3]!, 1, n);
        m[base + 14] = nearestRow(m[base + 11]!, rootRowsAt(c, base + 14));
      }
      return m;
    },
  },
  {
    name: 'Counter-melody',
    group: 'Answer what you have',
    keeps: counterCall,
    explain:
      'Counter-melody: answers the melody you have in its gaps, with fewer notes in the other half of the range. A busy melody keeps every other bar.',
    run: (c, rng, bars) => {
      const n = c.scaleSize;
      const len = bars * STEPS_PER_BAR;
      let call = counterCall(c, bars);
      if (!call.some((r) => r >= 0)) {
        // Nothing to answer yet: start from chord tones, thinned out.
        call = thinOut(MELODY_GENERATORS[0]!.run(c, rng, bars));
      }
      const callNotes = call.filter((r) => r >= 0);
      const avg = callNotes.reduce((a, r) => a + r, 0) / Math.max(1, callNotes.length);
      // The other half of the grid from the call.
      const [lo, hi] = avg >= n / 2 ? [0, Math.ceil(n / 2)] : [Math.floor(n / 2), n];
      const inRange = (rows: readonly number[]) => {
        const kept = rows.filter((r) => r >= lo && r <= hi);
        return kept.length ? kept : rows;
      };
      const off = pick([0, 2], rng);
      // Whole silent beats first; in a busy melody, any 8th with silence either side.
      let keep = emptyBeats(call).map((b) => b + off);
      if (!keep.length) keep = quietEighths(call);
      // Fewer notes than the call: drop every other answer note until there are.
      while (keep.length > 1 && keep.length >= callNotes.length)
        keep = keep.filter((_, i) => i % 2 === 0);
      const m = emptyMelody(len);
      let prev = nearestRow(Math.round((lo + hi) / 2), inRange(chordTonesAt(c, keep[0] ?? 0)));
      keep.forEach((s, i) => {
        const endOfRun = keep[i + 1] === undefined || keep[i + 1]! - s > 4;
        if (i > 0) {
          const target = walk(prev, pick([-1, 1, -2, 2], rng), n);
          prev =
            isStrongStep(c, s) || endOfRun
              ? nearestRow(target, inRange(chordTonesAt(c, s)))
              : clampRow(Math.max(lo, Math.min(hi, target)), n);
        } else prev = nearestRow(prev, inRange(chordTonesAt(c, s)));
        m[s] = prev;
      });
      return m.map((r, i) => (call[i]! >= 0 ? call[i]! : r));
    },
  },
];

/** Every other note removed. */
function thinOut(m: Melody): Melody {
  let k = 0;
  return m.map((r) => {
    if (r < 0) return REST;
    k++;
    return k % 2 === 0 ? REST : r;
  });
}

/** First steps of the beats (every 4 steps) with no note in them. */
function emptyBeats(m: Melody): number[] {
  const out: number[] = [];
  for (let b = 0; b < m.length; b += 4) if (m.slice(b, b + 4).every((r) => r < 0)) out.push(b);
  return out;
}

/**
 * The part of your melody that Counter-melody keeps. A melody with no silent beat
 * and no quiet 8th has no room for an answer, so it keeps the first bar of every
 * two (the first half of a one-bar melody) and answers in the rest.
 */
function counterCall(ctx: MelodyContext, bars: number): Melody {
  const call = resizeLoop(ctx.current ?? [], bars, REST);
  if (!call.some((r) => r >= 0) || emptyBeats(call).length || quietEighths(call).length)
    return call;
  const span = bars > 1 ? 2 * STEPS_PER_BAR : STEPS_PER_BAR;
  return call.map((r, i) => (i % span < span / 2 ? r : REST));
}

/** 8th-note steps that are silent, with silence on the 16ths either side. */
function quietEighths(m: Melody): number[] {
  const out: number[] = [];
  for (let s = 0; s < m.length; s += 2)
    if ((m[s - 1] ?? REST) < 0 && m[s]! < 0 && (m[s + 1] ?? REST) < 0) out.push(s);
  return out;
}

/** The idea that answers the melody you have. Its index in MELODY_GENERATORS. */
export const COUNTER_MELODY = MELODY_GENERATORS.findIndex((g) => g.keeps);

/**
 * Write a new idea of `bars` bars over the chords in `ctx`. Every idea is then
 * fitted to the chords (landOnChords). On the 1/8 grid the result is moved onto
 * 8th notes first, so every note can be edited. An idea that answers
 * `ctx.current` keeps the notes it answers exactly as they are.
 */
export function generateMelody(
  g: MelodyGenerator,
  ctx: MelodyContext,
  rng: Rng,
  bars = 1,
  res: GridRes = 16,
): Melody {
  const b = clampBars(bars);
  const out = g.run(ctx, rng, b);
  const kept = g.keeps ? g.keeps(ctx, b) : null;
  // Only the new notes are quantized and fitted; the kept ones are put back on top.
  let m = kept ? out.map((r, i) => (kept[i]! >= 0 ? REST : r)) : out;
  if (res === 8) m = quantizeMelody(m, 2);
  m = landOnChords(m, ctx, g.palette?.(ctx) ?? null);
  if (kept) m = m.map((r, i) => (kept[i]! >= 0 ? kept[i]! : r));
  return m;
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

/* ---------- Keeping one half of an idea. ---------- */

/** The steps that hold a note: the rhythm. */
export function melodyOnsets(m: Melody): number[] {
  return m.flatMap((r, i) => (r >= 0 ? [i] : []));
}

/** The notes in order, without their timing. */
export function melodyPitches(m: Melody): number[] {
  return m.filter((r) => r >= 0);
}

export const sameMelody = (a: Melody, b: Melody): boolean =>
  a.length === b.length && a.every((r, i) => r === b[i]);

/**
 * New notes on the same rhythm, following the chords: a chord note on beat 1 and 3
 * and where the chord changes, steps of one or two notes in between, and the
 * chord's root at the end. Tries a few times to come up with something different.
 */
export function repitchMelody(m: Melody, ctx: MelodyContext, rng: Rng): Melody {
  const n = ctx.scaleSize;
  const onsets = melodyOnsets(m);
  let out = [...m];
  for (let tries = 0; tries < 6; tries++) {
    out = emptyMelody(m.length);
    let prev = -1;
    for (const s of onsets) {
      const tones = chordTonesAt(ctx, s);
      if (prev < 0) {
        const middle = tones.filter((t) => Math.abs(t - mid(n)) <= 2);
        prev = pick(middle.length ? middle : tones, rng);
      } else {
        const target = walk(prev, pick([-2, -1, -1, 0, 1, 1, 2], rng), n);
        prev = isStrongStep(ctx, s) ? nearestRow(target, tones) : target;
      }
      out[s] = prev;
    }
    out = landOnChords(endOnRoot(out, ctx), ctx);
    if (!sameMelody(out, m)) break;
  }
  return out;
}

/** How likely a 16th of the bar is to get a note in a new rhythm: beats first, then 8ths. */
function stepWeight(s: number): number {
  if (s === 0) return 8;
  if (s === 8) return 6;
  if (s % 4 === 0) return 4;
  if (s % 2 === 0) return 3;
  return 2;
}

/**
 * A new rhythm for `count` notes over `bars` bars: one bar of onsets, picked with
 * the beats most likely, repeated in every bar until the notes run out.
 * @param cell grid step in 16ths: 2 keeps every onset on an 8th.
 */
export function newRhythm(count: number, bars: number, rng: Rng, cell = 1): number[] {
  const slots = Array.from({ length: STEPS_PER_BAR }, (_, s) => s).filter((s) => s % cell === 0);
  const per = Math.min(slots.length, Math.max(1, Math.ceil(count / Math.max(1, bars))));
  const chosen: number[] = [];
  const pool = [...slots];
  while (chosen.length < per && pool.length) {
    const total = pool.reduce((a, s) => a + stepWeight(s), 0);
    // Weighted pick: a random point along the summed weights, then the slot it falls in.
    let x = rng() * total;
    let i = 0;
    for (; i < pool.length - 1; i++) {
      x -= stepWeight(pool[i]!);
      if (x < 0) break;
    }
    chosen.push(pool.splice(i, 1)[0]!);
  }
  chosen.sort((a, b) => a - b);
  return hitsOver(bars, chosen).slice(0, count);
}

/**
 * The same notes in the same order on a new rhythm. A note that lands on beat 1
 * or 3 (or a chord change) and would clash moves to the nearest chord note.
 * @param cell grid step in 16ths: 2 on the 1/8 grid.
 */
export function retimeMelody(m: Melody, ctx: MelodyContext, rng: Rng, cell = 1): Melody {
  const notes = melodyPitches(m);
  if (!notes.length) return [...m];
  const bars = Math.max(1, Math.round(m.length / STEPS_PER_BAR));
  const was = melodyOnsets(m).join();
  let out = [...m];
  for (let tries = 0; tries < 8; tries++) {
    const onsets = newRhythm(notes.length, bars, rng, cell);
    out = emptyMelody(m.length);
    onsets.forEach((s, i) => (out[s] = notes[i]!));
    if (onsets.join() !== was) break;
  }
  return landOnChords(out, ctx);
}

/**
 * How many bars an idea needs to cover the chord loop once (1–4): the fewest
 * whole bars that a number of loop passes fills exactly. A loop longer than four
 * bars gets four.
 */
export function melodyBarsForLoop(chordCount: number, changeEvery: number): Bars {
  const loop = Math.max(1, chordCount) * Math.max(1, changeEvery);
  for (let b = 1; b <= MAX_BARS; b++) if ((b * STEPS_PER_BAR) % loop === 0) return clampBars(b);
  return clampBars(Math.min(MAX_BARS, Math.ceil(loop / STEPS_PER_BAR)));
}

/* ---------- Changing the one you have. ---------- */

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
      // The cell from i to i + step mirrors to the one starting at len − step − i, wrapped into
      // range.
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
  { name: 'Thin it out', run: (m) => thinOut(m) },
  { name: 'Clear', run: (m) => emptyMelody(m.length) },
];

/**
 * MIDI notes for each melody row: the root in the octave from middle C (MIDI 60, C3 in Live)
 * up, and the last row the root an octave higher.
 */
export function melodyRowMidis(rootPc: number, intervals: readonly number[]): number[] {
  const out: number[] = [];
  for (let i = 0; i <= intervals.length; i++)
    out.push(60 + rootPc + (i < intervals.length ? intervals[i]! : 12));
  return out;
}
