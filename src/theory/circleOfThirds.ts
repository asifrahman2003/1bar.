/**
 * @file src/theory/circleOfThirds.ts
 * @author Asifur Rahman
 * @description The diatonic circle of thirds: a seven-note scale laid round a circle so each step
 * clockwise is a third up in the scale. Neighbours on the circle are the key's chords, so this
 * also works out the chord from a starting note and a size (triad up to the 13th), a sus chord
 * that swaps the 3rd for the 2nd or 4th, the notes two chords share, and the chords one step
 * either way.
 */

import { pc, scaleNoteNames } from './notes';
import type { Scale } from './scales';
import {
  chordTypeAvailability,
  diatonicChord,
  intervalAbove,
  type Chord,
  type ChordType,
  type Unavailable,
} from './chords';

/**
 * Scale degrees (0–6) in circle order, clockwise from the key's root. Each is two scale steps
 * above the one before: a third, whatever its size in semitones turns out to be in the scale.
 * Seven is odd, so stepping by two visits every note once before coming home.
 */
export const CIRCLE_DEGREES = [0, 2, 4, 6, 1, 3, 5] as const;

/**
 * How many neighbours make the chord: 3 is the triad, 4 the 7th chord, 5 the 9th, 6 the 11th
 * and 7 the 13th, which uses every note of the key.
 */
export type CircleSize = 3 | 4 | 5 | 6 | 7;

export const CIRCLE_SIZES: readonly CircleSize[] = [3, 4, 5, 6, 7];

/**
 * The chord builder's type for the sizes it builds itself, so names and fallbacks match the
 * chord grid. The 11th and 13th grow out of the 9th chord here.
 */
export const CIRCLE_CHORD_TYPE: Record<CircleSize, ChordType> = {
  3: 'triad',
  4: 'seventh',
  5: 'ninth',
  6: 'ninth',
  7: 'ninth',
};

/**
 * What the 3rd is: kept ('third'), or swapped for the 2nd ('sus2') or the 4th ('sus4').
 * On the circle the 2nd is the 9th (four places round) and the 4th the 11th (five places).
 */
export type CircleSwap = 'third' | 'sus2' | 'sus4';

export const CIRCLE_SWAPS: readonly CircleSwap[] = ['third', 'sus2', 'sus4'];

/** What each note of a circle chord is. The 2nd and 4th only appear in sus chords. */
export type CircleRole = 'root' | '2nd' | '3rd' | '4th' | '5th' | '7th' | '9th' | '11th' | '13th';

/** Roles of a run of neighbours, root first. */
const RUN_ROLES: readonly CircleRole[] = ['root', '3rd', '5th', '7th', '9th', '11th', '13th'];

/** Wraps any integer into 0–6: a place on the circle. */
const wrap = (n: number): number => ((n % 7) + 7) % 7;

/** The scale degree (0–6) at a place on the circle. */
export const circleDegree = (position: number): number => (wrap(position) * 2) % 7;

/** The place on the circle (0–6, clockwise from the key's root) of a scale degree. */
export const circlePosition = (degree: number): number => (wrap(degree) * 4) % 7;

export interface CircleNote {
  /** Place on the circle, 0–6 clockwise. 0 is the key's root. */
  position: number;
  /** Scale degree, 0–6. */
  degree: number;
  /** Note name, spelled for the key. */
  name: string;
  /** Pitch class, 0–11. */
  pc: number;
}

/**
 * The seven notes of a key in circle order: C E G B D F A in C major. Empty for scales that
 * are not seven notes: stepping by thirds only closes into this circle when there are seven.
 */
export function circleOfThirds(rootPc: number, scale: Pick<Scale, 'intervals'>): CircleNote[] {
  const iv = scale.intervals;
  if (iv.length !== 7) return [];
  const names = scaleNoteNames(rootPc, iv);
  return CIRCLE_DEGREES.map((degree, position) => ({
    position,
    degree,
    name: names[degree]!,
    pc: pc(rootPc + iv[degree]!),
  }));
}

/**
 * Why a chord stopped short of the size asked for.
 * - ninth: the chord builder's own reason (a minor 9th, or no perfect 5th). It stays a 7th.
 * - eleventh: the 11th is neither perfect nor sharp. It stays a 9th.
 * - thirteenth: the 13th is not a major 6th above the root: a minor 13th sits a half step
 *   above the 5th, the same rub that rules out a minor 9th. It stays an 11th.
 * `semis` is the interval above the root (0–11) and `note` the note, spelled for the key.
 */
export type CircleFallback =
  | { from: 'ninth'; why: Unavailable }
  | { from: 'eleventh' | 'thirteenth'; semis: number; note: string };

/**
 * Why a swap is not offered on a note at a size.
 * - rule: the chord builder's own reason (no major 2nd, no perfect 4th, no perfect 5th).
 * - size: the size already holds that note. A 9th chord's 9th is the 2nd an octave up, so
 *   sus2 stops at the 7th; an 11th chord's 11th is the 4th, so sus4 skips the 11th.
 */
export type CircleSwapBlock =
  | { reason: 'rule'; swap: 'sus2' | 'sus4'; why: Unavailable }
  | { reason: 'size'; swap: 'sus2' | 'sus4' };

export interface CircleChord {
  /** Place on the circle of the chord's root. */
  position: number;
  /** Scale degree of the chord's root, 0–6. */
  degree: number;
  /**
   * The chord. Triads, 7ths and 9ths with the 3rd come straight from the chord grid's builder;
   * the rest are built here in the same shape. Never has a doubled root.
   */
  chord: Chord;
  /**
   * The places on the circle of the chord's notes, in the order they stack (the same order as
   * `chord.tones` and `chord.midi`). With the 3rd they are neighbours, one per chord tone.
   */
  positions: number[];
  /** What each note is, matching `positions`. */
  roles: CircleRole[];
  /** How many places round the chord reaches before any fallback cut it short. */
  size: CircleSize;
  /** The swap the chord was built with: 'third' when the one asked for is not offered here. */
  swap: CircleSwap;
  /** With a sus, the place of the 3rd it leaves out. */
  dropped: number | null;
  /** With a sus, the place of the 2nd or 4th that takes the 3rd's place. */
  swapped: number | null;
  /** When the size asked for does not fit on this note: the extension and why. */
  fallback: CircleFallback | null;
  /** A major 3rd with a perfect 11th above it: a minor 9th apart, so the 3rd is often left out. */
  clash: boolean;
}

/** Ninth-chord quality → the 11th chord's, with a perfect 11th or a sharp one. */
const ELEVENTH: Record<string, { perfect: string; sharp: string }> = {
  maj9: { perfect: 'maj11', sharp: 'maj9♯11' },
  '9': { perfect: '11', sharp: '9♯11' },
  m9: { perfect: 'm11', sharp: 'm9♯11' },
  'm(maj9)': { perfect: 'm(maj11)', sharp: 'm(maj9)♯11' },
};

/** Ninth-chord quality → the 13th chord's, with a perfect 11th or a sharp one. */
const THIRTEENTH: Record<string, { perfect: string; sharp: string }> = {
  maj9: { perfect: 'maj13', sharp: 'maj13♯11' },
  '9': { perfect: '13', sharp: '13♯11' },
  m9: { perfect: 'm13', sharp: 'm13♯11' },
  'm(maj9)': { perfect: 'm(maj13)', sharp: 'm(maj13)♯11' },
};

/**
 * Whether a swap is offered on the note at `position` with a chord of `size`. Null when it is
 * (and always for 'third'). The interval rules are the chord grid's own, so a sus is only
 * offered where it is a clean chord: a major 2nd or a perfect 4th, and a perfect 5th.
 */
export function circleSwapBlock(
  rootPc: number,
  scale: Pick<Scale, 'intervals'>,
  position: number,
  size: CircleSize,
  swap: CircleSwap,
): CircleSwapBlock | null {
  if (swap === 'third') return null;
  const why = chordTypeAvailability(scale, circleDegree(position), swap, rootPc);
  if (why) return { reason: 'rule', swap, why };
  if ((swap === 'sus2' && size >= 5) || (swap === 'sus4' && size === 6)) {
    return { reason: 'size', swap };
  }
  return null;
}

/**
 * The chord made by a note on the circle and its neighbours clockwise: three for the triad,
 * four for the 7th chord, five for the 9th, six for the 11th and all seven for the 13th.
 *
 * Extensions only go on where they fit, and each needs the one below it: the chord builder
 * decides the 9th; the 11th must be perfect or sharp; the 13th must be a major 6th above the
 * root. Where one does not fit, the chord stops at the size below and `fallback` says why.
 *
 * A sus swaps the 3rd for the 2nd or 4th: it steps off the run of neighbours. It falls back to
 * the 3rd where `circleSwapBlock` says it is not offered.
 */
export function circleChord(
  rootPc: number,
  scale: Scale,
  position: number,
  size: CircleSize = 3,
  swap: CircleSwap = 'third',
): CircleChord {
  const p = wrap(position);
  const degree = circleDegree(p);
  const iv = scale.intervals;
  const sus = circleSwapBlock(rootPc, scale, p, size, swap) ? 'third' : swap;

  // The 9th, from the chord builder, decides whether anything past the 7th fits.
  let fallback: CircleFallback | null = null;
  let built: CircleSize = size;
  const base = diatonicChord(rootPc, scale, degree, { type: CIRCLE_CHORD_TYPE[size] });
  if (size >= 5 && base.fallback) {
    fallback = { from: 'ninth', why: base.fallback.why };
    built = 4;
  }
  const names = scaleNoteNames(rootPc, iv);
  const noteAt = (steps: number) => names[(degree + steps) % 7]!;
  const eleventh = intervalAbove(iv, degree, 3);
  const thirteenth = intervalAbove(iv, degree, 5);
  // A sus4 chord's 11th is its 4th, which the sus rule has already checked.
  if (built >= 6 && sus !== 'sus4' && eleventh !== 5 && eleventh !== 6) {
    fallback = { from: 'eleventh', semis: eleventh, note: noteAt(3) };
    built = 5;
  }
  if (built === 7 && thirteenth !== 9) {
    fallback = { from: 'thirteenth', semis: thirteenth, note: noteAt(5) };
    built = 6;
  }

  // A sus4 chord with no room for its 13th is the 9sus4: its 11th is the 4th, already there.
  if (sus === 'sus4' && built === 6) built = 5;

  if (sus === 'third' && built <= 5) {
    // The chord builder's own chord, untouched: the same as the chord grid. Where the 9th does
    // not fit, the builder has already made it the 7th chord.
    return {
      position: p,
      degree,
      chord: base,
      positions: base.tones.map((_, i) => wrap(p + i)),
      roles: RUN_ROLES.slice(0, base.tones.length),
      size: built,
      swap: 'third',
      dropped: null,
      swapped: null,
      fallback,
      clash: false,
    };
  }

  // Places round the circle (0 = the root), in the order they stack. A sus4 chord's 11th is
  // its 4th, already in the chord, so it is not stacked again.
  const offsets = [0, 1, 2, 3, 4, 5, 6].slice(0, built).filter((o) => !(sus === 'sus4' && o === 5));
  const swapOffset = sus === 'sus2' ? 4 : sus === 'sus4' ? 5 : null;
  if (swapOffset !== null) offsets[1] = swapOffset;
  const roles = offsets.map((o, i) =>
    i === 1 && sus !== 'third' ? (sus === 'sus2' ? '2nd' : '4th') : RUN_ROLES[o]!,
  );

  // Scale steps above the root for each place: two per place round the circle. The 2nd and 4th
  // of a sus sit in the bottom octave, in place of the 3rd; the 9th and up go above the 7th.
  const steps = offsets.map((o, i) =>
    i === 1 && sus !== 'third' ? (sus === 'sus2' ? 1 : 3) : 2 * o,
  );
  const low = base.midi[0]!;
  const midi = steps.map((s) => low + (s >= 7 ? 12 : 0) + intervalAbove(iv, degree, s % 7));
  const tones = steps.map((s) => noteAt(s % 7));

  const quality = (() => {
    const seventh = intervalAbove(iv, degree, 6);
    if (sus !== 'third') {
      // 7, 9 and 13 name the dominant family, maj7, maj9 and maj13 the major one. A minor 7th
      // chord with its 3rd swapped out is the same family as the dominant: Dm7 → D7sus4.
      const family = seventh === 11 ? 'maj' : '';
      const top =
        built === 3 ? '' : family + ({ 4: '7', 5: '9', 7: '13' } as const)[built as 4 | 5 | 7];
      return `${top}${sus}`;
    }
    const table = built === 6 ? ELEVENTH : THIRTEENTH;
    const named = table[base.quality];
    if (!named) return `${base.quality}(${built === 6 ? '11' : '13'})`;
    return eleventh === 6 ? named.sharp : named.perfect;
  })();

  const chord: Chord = {
    roman: base.roman,
    name: base.root + quality,
    root: base.root,
    midi,
    noteNames: tones,
    tones,
    quality,
    type: sus === 'third' ? 'ninth' : built === 3 ? sus : built === 4 ? 'seventh' : 'ninth',
    fallback: base.fallback,
  };
  return {
    position: p,
    degree,
    chord,
    positions: offsets.map((o) => wrap(p + o)),
    roles,
    size: built,
    swap: sus,
    dropped: sus === 'third' ? null : wrap(p + 1),
    swapped: swapOffset === null ? null : wrap(p + swapOffset),
    fallback,
    clash: sus === 'third' && built >= 6 && intervalAbove(iv, degree, 2) === 4 && eleventh === 5,
  };
}

/** The notes of `a` that are also in `b`, in `a`'s stacking order. */
export function sharedNotes(a: Pick<Chord, 'tones'>, b: Pick<Chord, 'tones'>): string[] {
  return a.tones.filter((n) => b.tones.includes(n));
}

export interface CircleNeighbour extends CircleChord {
  /** The notes it has in common with the chord it sits next to, in that chord's order. */
  shared: string[];
}

/**
 * The chords that start one step either way round the circle: `below` starts a third under
 * the chord's root (Am next to C), `above` a third over it (Em next to C). Two neighbouring
 * triads always have two notes in common, which is why one can stand in for the other.
 *
 * The neighbours keep their 3rd: they are the runs on the circle. A sus on this chord still
 * counts in the shared notes, since that is the chord you hear.
 */
export function circleNeighbours(
  rootPc: number,
  scale: Scale,
  position: number,
  size: CircleSize = 3,
  swap: CircleSwap = 'third',
): { below: CircleNeighbour; above: CircleNeighbour } {
  const here = circleChord(rootPc, scale, position, size, swap);
  const next = (step: number): CircleNeighbour => {
    const c = circleChord(rootPc, scale, here.position + step, size);
    return { ...c, shared: sharedNotes(here.chord, c.chord) };
  };
  return { below: next(-1), above: next(1) };
}

/** The places on the circle whose note is sounding in `midis`, in any octave. */
export function circlePositionsOf(
  circle: readonly CircleNote[],
  midis: readonly number[],
): number[] {
  const sounding = new Set(midis.map(pc));
  return circle.filter((n) => sounding.has(n.pc)).map((n) => n.position);
}
