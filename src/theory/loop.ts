/**
 * @file src/theory/loop.ts
 * @author Asifur Rahman
 * @description The editable chord loop: a progression of scale degrees and a one-bar chord rhythm.
 * Presets (progressions.ts, rhythms.ts) load into it, and every part of the app that plays, draws
 * or exports the loop reads it through `activeLoop`.
 *
 * Only scale degrees are stored, so the loop follows the key and the scale.
 * The rhythm is one bar of 16 steps: each step holds how many 16ths a chord
 * struck there rings, or 0 when nothing is struck.
 */

import { diatonicChords, type ChordType } from './chords';
import type { Progression } from './progressions';
import { CHORD_RHYTHMS, type ChordRhythm } from './rhythms';
import type { Scale } from './scales';
import { voiceLead } from './voicing';

/** A progression holds 2–8 chords. The rhythm is one bar of 16ths. */
export const MIN_CHORDS = 2;
export const MAX_CHORDS = 8;
export const RHYTHM_STEPS = 16;

/** One bar of chord rhythm: at each 16th, how long a chord struck there rings (0 = no hit). */
export type ChordSteps = readonly number[];

/** What the chords store holds for the loop. */
export interface ChordLoopSource {
  /** Scale degrees, 0-based (0 = I or i). */
  degrees: readonly number[];
  rhythm: ChordSteps;
  /** "Change chord every", in 16th steps. */
  changeEvery: number;
}

export interface ActiveLoop extends ChordLoopSource {
  /** False for scales without seven-note chords: the loop then has no chords. */
  hasChords: boolean;
}

/** The loop that plays. Every consumer (engine, pages, MIDI export) reads it through this. */
export function activeLoop(c: ChordLoopSource, scale: Scale): ActiveLoop {
  const hasChords = scale.intervals.length === 7;
  return {
    degrees: hasChords ? c.degrees : [],
    rhythm: c.rhythm,
    changeEvery: c.changeEvery,
    hasChords,
  };
}

/** The chord options that decide which notes the loop's chords play. */
export interface LoopVoicing {
  /** Triad, 7th, add9, sus2, sus4 or 9th. Degrees where it is not available play their fallback. */
  chordType: ChordType;
  /** House stack: double the root an octave up. */
  doubleRoot: boolean;
  /** Voice-lead the loop (theory/voicing.ts) instead of stacking every chord from its root. */
  smoothVoicing: boolean;
}

/**
 * The loop's chords as MIDI notes, one chord per degree: root position, or
 * voice-led when smooth voicing is on. The engine, the .mid download and the
 * loop previews all read the notes through this, so they always agree.
 * Single-chord previews (a chord card, the keyboard) stay in root position.
 */
export function loopChordNotes(
  degrees: readonly number[],
  root: number,
  scale: Scale,
  v: LoopVoicing,
): number[][] {
  const chords = diatonicChords(root, scale, { type: v.chordType, doubleRoot: v.doubleRoot });
  if (!chords.length) return [];
  const plain = degrees.flatMap((d) => (chords[d] ? [chords[d].midi] : []));
  return v.smoothVoicing ? voiceLead(plain) : plain;
}

/* ---------- Comparing with the presets. ---------- */

const sameList = (a: readonly number[], b: readonly number[]) =>
  a.length === b.length && a.every((x, i) => x === b[i]);

export const sameDegrees = sameList;
export const sameSteps = sameList;

/** Index of the preset with exactly these degrees, or -1. */
export function progressionPresetIndex(
  degrees: readonly number[],
  presets: readonly Progression[],
): number {
  return presets.findIndex((p) => sameDegrees(p.degrees, degrees));
}

/** Index into CHORD_RHYTHMS of the preset with exactly these steps, or -1. */
export function rhythmPresetIndex(steps: ChordSteps): number {
  return CHORD_RHYTHMS.findIndex((r) => sameSteps(rhythmSteps(r), steps));
}

/* ---------- The rhythm as steps. ---------- */

/** Every hit as long as it may be: at least one 16th, never past the next hit or the bar end. */
export function capSteps(steps: ChordSteps): number[] {
  const out = Array.from({ length: RHYTHM_STEPS }, (_, i) =>
    Math.max(0, Math.round(steps[i] ?? 0)),
  );
  // Walk backwards, so each hit knows where the next one starts.
  let next = RHYTHM_STEPS;
  for (let i = RHYTHM_STEPS - 1; i >= 0; i--) {
    if (!out[i]) continue;
    out[i] = Math.max(1, Math.min(out[i]!, next - i));
    next = i;
  }
  return out;
}

/** A preset rhythm (hits plus one length) as steps. */
export function rhythmSteps(r: Pick<ChordRhythm, 'hits' | 'length'>): number[] {
  const out = Array<number>(RHYTHM_STEPS).fill(0);
  for (const h of r.hits) if (h >= 0 && h < RHYTHM_STEPS) out[h] = r.length;
  return capSteps(out);
}

/** The steps where a chord is struck. */
export function stepHits(steps: ChordSteps): number[] {
  return steps.flatMap((len, i) => (len > 0 ? [i] : []));
}

/** For drawing a strip: 'hit', 'held' or 'rest' for each of the 16 steps. */
export function chordStepCells(steps: ChordSteps): ('hit' | 'held' | 'rest')[] {
  let end = 0;
  return Array.from({ length: RHYTHM_STEPS }, (_, i) => {
    const len = steps[i] ?? 0;
    if (len > 0) {
      end = i + len;
      return 'hit';
    }
    return i < end ? 'held' : 'rest';
  });
}

/** The step of the hit ringing at `step` (its start), or -1. */
export function hitAt(steps: ChordSteps, step: number): number {
  for (let i = step; i >= 0; i--) {
    const len = steps[i] ?? 0;
    if (len > 0) return i + len > step ? i : -1;
  }
  return -1;
}

/** Longest the hit at `step` may ring before the next hit or the bar end. */
export function maxHitLength(steps: ChordSteps, step: number): number {
  let i = step + 1;
  while (i < RHYTHM_STEPS && !steps[i]) i++;
  return i - step;
}

/* ---------- Rhythm edits. Each returns new, capped steps. ---------- */

const inBar = (step: number) => Number.isInteger(step) && step >= 0 && step < RHYTHM_STEPS;

/**
 * A click: strike a chord here (one cell long), or clear the hit that starts
 * here. A hit placed where an earlier chord is still ringing cuts that chord short.
 */
export function toggleHit(steps: ChordSteps, step: number, length = 1): number[] {
  const out = capSteps(steps);
  if (!inBar(step)) return out;
  out[step] = out[step] ? 0 : Math.max(1, length);
  return capSteps(out);
}

export function removeHit(steps: ChordSteps, step: number): number[] {
  const out = capSteps(steps);
  if (inBar(step)) out[step] = 0;
  return out;
}

/** Longer (positive) or shorter (negative), never below one 16th or into the next hit. */
export function nudgeHit(steps: ChordSteps, step: number, by: number): number[] {
  const out = capSteps(steps);
  const len = inBar(step) ? out[step]! : 0;
  if (!len) return out;
  out[step] = Math.max(1, Math.min(maxHitLength(out, step), len + by));
  return out;
}

/**
 * Shift-click: on a hit it grows by one cell (and goes back to one cell once it
 * can't grow); on a later cell it stretches the hit before it to end with that
 * cell. Nothing happens if no hit comes before.
 */
export function stretchHit(steps: ChordSteps, step: number, cell = 1): number[] {
  const out = capSteps(steps);
  if (!inBar(step)) return out;
  const own = out[step]!;
  if (own) {
    out[step] = own >= maxHitLength(out, step) ? cell : own + cell;
    return capSteps(out);
  }
  let from = step - 1;
  while (from >= 0 && !out[from]) from--;
  if (from < 0) return out;
  out[from] = step + cell - from;
  return capSteps(out);
}

/* ---------- Progression edits. ---------- */

const validDegree = (d: number) => Number.isInteger(d) && d >= 0 && d <= 6;

/** Put `degree` in slot `slot`. */
export function setSlot(degrees: readonly number[], slot: number, degree: number): number[] {
  const out = [...degrees];
  if (slot >= 0 && slot < out.length && validDegree(degree)) out[slot] = degree;
  return out;
}

/** Add a chord at the end (the home chord unless you say otherwise), up to MAX_CHORDS. */
export function addSlot(degrees: readonly number[], degree = 0): number[] {
  if (degrees.length >= MAX_CHORDS || !validDegree(degree)) return [...degrees];
  return [...degrees, degree];
}

/** Remove a chord, down to MIN_CHORDS. */
export function removeSlot(degrees: readonly number[], slot: number): number[] {
  if (degrees.length <= MIN_CHORDS || slot < 0 || slot >= degrees.length) return [...degrees];
  return degrees.filter((_, i) => i !== slot);
}
