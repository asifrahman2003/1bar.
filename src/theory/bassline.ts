/**
 * @file src/theory/bassline.ts
 * @author Asifur Rahman
 * @description An editable bassline: 16 steps per bar, 1–4 bars.
 *
 * Each step is empty or the start of a note. A note stores a ROLE (root,
 * fifth, octave, approach), never a pitch, so the line keeps following the
 * chords and the key whatever you change. Steps covered by an earlier note's
 * length are "held". Lengths are kept so a note never overlaps the next one
 * and never runs past the end of the loop.
 */

import { bassNoteFor, type BassPattern, type BassRole } from './bass';
import { STEPS_PER_BAR, loopIndex } from './grid';
import type { MidiNote } from '@/lib/midi';

/** Octave shift of one note: down one, none, or up one. */
export type BassOctave = -1 | 0 | 1;

export interface BassNote {
  role: BassRole;
  /** In 16th steps, at least 1. */
  length: number;
  /** Octaves away from the normal bass register. */
  octave: BassOctave;
  /** Played louder. */
  accent: boolean;
}

export type BassLine = (BassNote | null)[];

/** Random source from 0 (inclusive) to 1 (exclusive), like Math.random. Tests pass a fixed one. */
export type Rng = () => number;

/** The order a click cycles through. After the approach note the cell is cleared. */
export const ROLE_CYCLE: readonly BassRole[] = ['R', '5', '8', 'A'];

/** Notes on the 8th-note grid are accented, the 16ths in between are softer. */
export const defaultAccent = (step: number): boolean => step % 2 === 0;

/** A bass note. Its accent defaults to whether `step` falls on the 8th-note grid. */
export const note = (
  role: BassRole,
  length: number,
  step = 0,
  octave: BassOctave = 0,
  accent = defaultAccent(step),
): BassNote => ({ role, length, octave, accent });

export const emptyLine = (length = STEPS_PER_BAR): BassLine => Array.from({ length }, () => null);

/**
 * Caps every note so it ends before the next note and at the end of the loop,
 * and keeps lengths whole and at least 1. Returns a new array.
 */
export function capLengths(line: BassLine): BassLine {
  const out = [...line];
  // Walk backwards, so each note knows where the next one starts.
  let next = out.length;
  for (let i = out.length - 1; i >= 0; i--) {
    const n = out[i];
    if (!n) continue;
    const length = Math.max(1, Math.min(Math.round(n.length) || 1, next - i));
    if (length !== n.length) out[i] = { ...n, length };
    next = i;
  }
  return out;
}

/** A one-bar preset, repeated across `bars` bars. */
export function patternLine(p: BassPattern, bars = 1): BassLine {
  const bar = emptyLine();
  for (const h of p.hits) bar[h.step] = note(h.role, h.length, h.step);
  const line: BassLine = [];
  for (let b = 0; b < bars; b++) line.push(...bar);
  return capLengths(line);
}

/** The step of the note sounding at `step` (its start), or -1 when nothing is. */
export function noteAt(line: BassLine, step: number): number {
  for (let i = step; i >= 0; i--) {
    const n = line[i];
    if (n) return i + n.length > step ? i : -1;
  }
  return -1;
}

/** Longest the note at `step` may be before it reaches the next note or the loop end. */
export function maxLength(line: BassLine, step: number): number {
  let i = step + 1;
  while (i < line.length && !line[i]) i++;
  return i - step;
}

export type BassCellView =
  { kind: 'note'; note: BassNote } | { kind: 'held'; from: number } | { kind: 'rest' };

/** What each step shows: a note, a held note, or silence. */
export function lineCells(line: BassLine): BassCellView[] {
  const out: BassCellView[] = [];
  let from = -1;
  let end = 0;
  line.forEach((n, i) => {
    if (n) {
      out.push({ kind: 'note', note: n });
      from = i;
      end = i + n.length;
    } else if (i < end) out.push({ kind: 'held', from });
    else out.push({ kind: 'rest' });
  });
  return out;
}

/* ---------- Edits. Each returns a new line with lengths capped. ---------- */

/**
 * A click on a cell: an empty or held cell gets a root note of `length`;
 * a note moves on to the next role, and after the approach note it is cleared.
 */
export function cycleAt(line: BassLine, step: number, length = 1): BassLine {
  if (step < 0 || step >= line.length) return [...line];
  const out = [...line];
  const n = out[step];
  if (!n) out[step] = note('R', length, step);
  else {
    const next = ROLE_CYCLE[ROLE_CYCLE.indexOf(n.role) + 1];
    out[step] = next ? { ...n, role: next } : null;
  }
  return capLengths(out);
}

/** Change one note's fields. Does nothing on an empty step. */
export function updateNote(line: BassLine, step: number, patch: Partial<BassNote>): BassLine {
  const n = line[step];
  if (!n) return [...line];
  const out = [...line];
  out[step] = { ...n, ...patch };
  return capLengths(out);
}

export function removeNote(line: BassLine, step: number): BassLine {
  const out = [...line];
  if (step >= 0 && step < out.length) out[step] = null;
  return out;
}

/** Make the note at `step` longer or shorter by `by` steps, between 1 and the next note. */
export function nudgeLength(line: BassLine, step: number, by: number): BassLine {
  const n = line[step];
  if (!n) return [...line];
  const length = Math.max(1, Math.min(maxLength(line, step), n.length + by));
  return updateNote(line, step, { length });
}

/**
 * Shift-click: on a note it grows by one cell (and goes back to one cell once
 * it can't grow); on a later cell it stretches the note sounding before it to
 * end with that cell. Nothing happens if no note comes before.
 */
export function stretchTo(line: BassLine, step: number, cell = 1): BassLine {
  const own = line[step];
  if (own) {
    const max = maxLength(line, step);
    return updateNote(line, step, { length: own.length >= max ? cell : own.length + cell });
  }
  let from = step - 1;
  while (from >= 0 && !line[from]) from--;
  if (from < 0) return [...line];
  return updateNote(line, from, { length: step + cell - from });
}

/* ---------- Chords under the line. ---------- */

/** Index of the chord playing at an absolute 16th step. */
export function chordAt(abs: number, changeEvery: number, count: number): number {
  if (count <= 0) return -1;
  return Math.floor(abs / Math.max(1, changeEvery)) % count;
}

/** Index of the chord after the next change. */
export function nextChordAt(abs: number, changeEvery: number, count: number): number {
  const every = Math.max(1, changeEvery);
  return chordAt((Math.floor(abs / every) + 1) * every, every, count);
}

export interface Harmony {
  /** Chord roots as pitch classes (just the key root when the scale has no chords). */
  roots: readonly number[];
  /** "Change chord every", in 16th steps. */
  changeEvery: number;
  /** Pitch classes of the scale. */
  scalePcs: readonly number[];
}

/** The MIDI note for a bass note at an absolute 16th step. Used by playback and the .mid file. */
export function bassPitch(n: BassNote, abs: number, h: Harmony): number {
  const count = Math.max(1, h.roots.length);
  const root = h.roots[chordAt(abs, h.changeEvery, count)] ?? 0;
  const next = h.roots[nextChordAt(abs, h.changeEvery, count)] ?? root;
  return bassNoteFor(n.role, root, next, h.scalePcs) + 12 * n.octave;
}

/** MIDI velocities for accented and soft notes. */
export const VELOCITY = { accent: 110, soft: 85 } as const;
/** Playback level of a soft note against an accented one. */
export const SOFT_GAIN = 0.75;

/**
 * How many bars the .mid file holds: the line repeated until it and the chord
 * loop line up again, so the clip loops cleanly in Live. Capped at 32 bars.
 */
export function exportBars(lineBars: number, chordCount: number, changeEvery: number): number {
  const a = STEPS_PER_BAR * Math.max(1, lineBars);
  const b = chordCount > 1 ? chordCount * Math.max(1, changeEvery) : a;
  const gcd = (x: number, y: number): number => (y === 0 ? x : gcd(y, x % y));
  // The line and the chord loop line up again after the least common multiple of their lengths.
  const lcm = (a / gcd(a, b)) * b;
  const bars = lcm / STEPS_PER_BAR;
  return bars <= 32 ? bars : Math.max(1, lineBars);
}

/** The bassline as MIDI notes with real pitches, over `bars` bars (the line loops). */
export function bassMidiNotes(line: BassLine, h: Harmony, bars?: number): MidiNote[] {
  const len = line.length;
  if (len === 0) return [];
  const total = STEPS_PER_BAR * (bars ?? len / STEPS_PER_BAR);
  const out: MidiNote[] = [];
  for (let abs = 0; abs < total; abs++) {
    const n = line[abs % len];
    if (!n) continue;
    out.push({
      pitch: bassPitch(n, abs, h),
      start: abs,
      length: Math.min(n.length, total - abs),
      velocity: n.accent ? VELOCITY.accent : VELOCITY.soft,
    });
  }
  return out;
}

/* ---------- Generators and modifiers. ---------- */

export interface Kicks {
  /** The drum loop's kick row, 16 × drumBars steps. */
  row: readonly boolean[];
  bars: number;
}

/** Is there a kick under step `abs` of the bassline? The drum loop may be a different length. */
export const kickAt = (k: Kicks, abs: number): boolean =>
  !!k.row[loopIndex(Math.floor(abs / STEPS_PER_BAR), abs % STEPS_PER_BAR, k.bars)];

export interface WriteContext {
  bars: number;
  /** One grid cell in 16ths: 1 at 1/16, 2 at 1/8. */
  cell: number;
  kicks: Kicks;
  rng: Rng;
}

export type BassGeneratorId = 'avoid' | 'lock';
export type BassModifierId = 'ghosts' | 'walk' | 'vary' | 'clear';

/**
 * Avoid the kick: a short root on every cell without a kick. With a
 * four-on-the-floor kick that is rolling 16ths at 1/16 and off-beat 8ths at 1/8.
 */
export function avoidTheKick(c: WriteContext): BassLine {
  const line = emptyLine(STEPS_PER_BAR * c.bars);
  for (let s = 0; s < line.length; s += c.cell) if (!kickAt(c.kicks, s)) line[s] = note('R', 1, s);
  return line;
}

/**
 * Lock to the kick: a note on every kick, held until the next one (up to two
 * beats). Beat 1 is always the root; the others are roots or fifths.
 * Without kicks it locks to the beats instead.
 */
export function lockToTheKick(c: WriteContext): BassLine {
  const len = STEPS_PER_BAR * c.bars;
  const line = emptyLine(len);
  const any = Array.from({ length: len }, (_, s) => kickAt(c.kicks, s)).some(Boolean);
  for (let s = 0; s < len; s++) {
    if (any ? !kickAt(c.kicks, s) : s % 4 !== 0) continue;
    const role: BassRole = s % STEPS_PER_BAR === 0 || c.rng() < 0.65 ? 'R' : '5';
    // Ask for two beats; capLengths then ends it at the next kick.
    line[s] = note(role, 8, s);
  }
  return capLengths(line);
}

export function generateBassLine(id: BassGeneratorId, c: WriteContext): BassLine {
  return id === 'avoid' ? avoidTheKick(c) : lockToTheKick(c);
}

/**
 * Add ghost notes: short, soft octave or fifth notes in empty off-beat cells
 * (the 16ths between the 8ths at 1/16, the off-beat 8ths at 1/8) that have no
 * kick. One bar's choice is used in every bar, so the groove repeats.
 * Notes already there stay as they are.
 */
export function addGhostNotes(line: BassLine, c: Pick<WriteContext, 'cell' | 'kicks' | 'rng'>) {
  const offbeat = c.cell === 1 ? [1, 3, 5, 7, 9, 11, 13, 15] : [2, 6, 10, 14];
  let picks = offbeat
    .filter(() => c.rng() < 0.5)
    .map((s) => ({ s, role: (c.rng() < 0.6 ? '8' : '5') as BassRole }));
  if (picks.length === 0) picks = [{ s: offbeat[offbeat.length - 1]!, role: '8' }];
  const cells = lineCells(line);
  const out = [...line];
  for (let bar = 0; bar * STEPS_PER_BAR < line.length; bar++) {
    for (const p of picks) {
      const s = bar * STEPS_PER_BAR + p.s;
      if (cells[s]?.kind !== 'rest' || kickAt(c.kicks, s)) continue;
      out[s] = note(p.role, 1, s, 0, false);
    }
  }
  return capLengths(out);
}

/**
 * Steps where a chord change lands inside the loop, plus the loop end (the
 * line starts again there, and over a longer chord loop a change comes then).
 */
export function changePoints(length: number, changeEvery: number): number[] {
  const every = Math.max(1, changeEvery);
  const out: number[] = [];
  for (let p = every; p < length; p += every) out.push(p);
  out.push(length);
  return out;
}

/**
 * Walk to the next chord: an approach note on the last cell before each chord
 * change. A note already there becomes the approach note.
 */
export function walkToNextChord(line: BassLine, changeEvery: number, cell = 1): BassLine {
  const out = [...line];
  for (const p of changePoints(line.length, changeEvery)) {
    const s = p - cell;
    if (s < 0) continue;
    const n = out[s];
    out[s] = n ? { ...n, role: 'A', octave: 0 } : note('A', cell, s);
  }
  return capLengths(out);
}

type FillShape = readonly [offset: number, role: BassRole, length: number][];

/** Second halves of a fill bar, at 1/16 and at 1/8. Each ends on an approach note. */
const FILLS: Readonly<Record<1 | 2, readonly FillShape[]>> = {
  1: [
    [
      [8, 'R', 2],
      [10, '5', 2],
      [12, '8', 1],
      [13, '5', 1],
      [14, 'R', 1],
      [15, 'A', 1],
    ],
    [
      [8, 'R', 3],
      [11, '5', 1],
      [12, '8', 2],
      [14, '5', 1],
      [15, 'A', 1],
    ],
    [
      [8, '5', 2],
      [10, '8', 2],
      [12, '5', 1],
      [13, '8', 1],
      [14, '5', 1],
      [15, 'A', 1],
    ],
  ],
  2: [
    [
      [8, 'R', 2],
      [10, '5', 2],
      [12, '8', 2],
      [14, 'A', 2],
    ],
    [
      [8, '8', 2],
      [10, '5', 2],
      [12, 'R', 2],
      [14, 'A', 2],
    ],
    [
      [8, 'R', 4],
      [12, '5', 2],
      [14, 'A', 2],
    ],
  ],
};

/**
 * Vary the last bar: keep the first half of the final bar, then replace the
 * second half with a short run of roots, fifths and octaves that ends on an
 * approach note into the top of the loop.
 */
export function varyLastBar(line: BassLine, rng: Rng, cell = 1): BassLine {
  const len = line.length;
  if (len < STEPS_PER_BAR) return [...line];
  const start = len - STEPS_PER_BAR;
  const half = start + STEPS_PER_BAR / 2;
  const out = [...line];
  for (let s = half; s < len; s++) out[s] = null;
  const shapes = FILLS[cell === 2 ? 2 : 1];
  const shape = shapes[Math.floor(rng() * shapes.length)] ?? shapes[0]!;
  // The offset in the bar decides the accent, as bars are 16 steps.
  for (const [o, role, length] of shape) out[start + o] = note(role, length, o);
  return capLengths(out);
}

/* ---------- Words. ---------- */

export const ROLE_NAMES: Readonly<Record<BassRole, string>> = {
  R: 'root',
  '5': 'fifth',
  '8': 'octave',
  A: 'approach',
};

export const lengthName = (n: number): string => `${n} ${n === 1 ? 'sixteenth' : 'sixteenths'}`;

/** "root, 2 sixteenths, octave up, accent". */
export function describeNote(n: BassNote): string {
  return [
    ROLE_NAMES[n.role],
    lengthName(n.length),
    n.octave > 0 ? 'octave up' : n.octave < 0 ? 'octave down' : '',
    n.accent ? 'accent' : '',
  ]
    .filter(Boolean)
    .join(', ');
}
