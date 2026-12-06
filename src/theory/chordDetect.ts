/**
 * @file src/theory/chordDetect.ts
 * @author Asifur Rahman
 * @description Names the chord in any set of played notes (from a MIDI instrument): triads, 6ths,
 * 7ths, sus, add9, 9ths and power chords, in any inversion, with a slash for the bass note when
 * it is not the root. Also gives its roman numeral in a key and whether it belongs to the key.
 *
 * Chord names follow `chords.ts`: "Fadd9", "Am(add9)", "Bm7♭5".
 */

import { pc } from './notes';
import { MAJOR_INTERVALS } from './scales';

interface Template {
  quality: string;
  /** Semitones above the root, root included. */
  tones: readonly number[];
  /** The third decides upper or lower case in the numeral; 0 for chords without one. */
  third: 3 | 4 | 0;
}

/**
 * Most common first: when the same notes make two chords (C6 is Am7, Csus2 is Gsus4) and the
 * bass does not decide it, the earlier one wins.
 */
const TEMPLATES: readonly Template[] = [
  { quality: '', tones: [0, 4, 7], third: 4 },
  { quality: 'm', tones: [0, 3, 7], third: 3 },
  { quality: '7', tones: [0, 4, 7, 10], third: 4 },
  { quality: 'maj7', tones: [0, 4, 7, 11], third: 4 },
  { quality: 'm7', tones: [0, 3, 7, 10], third: 3 },
  { quality: 'sus4', tones: [0, 5, 7], third: 0 },
  { quality: 'sus2', tones: [0, 2, 7], third: 0 },
  { quality: 'add9', tones: [0, 2, 4, 7], third: 4 },
  { quality: 'm(add9)', tones: [0, 2, 3, 7], third: 3 },
  { quality: '9', tones: [0, 2, 4, 7, 10], third: 4 },
  { quality: 'maj9', tones: [0, 2, 4, 7, 11], third: 4 },
  { quality: 'm9', tones: [0, 2, 3, 7, 10], third: 3 },
  { quality: 'dim', tones: [0, 3, 6], third: 3 },
  { quality: 'm7♭5', tones: [0, 3, 6, 10], third: 3 },
  { quality: 'dim7', tones: [0, 3, 6, 9], third: 3 },
  { quality: 'aug', tones: [0, 4, 8], third: 4 },
  { quality: '7sus4', tones: [0, 5, 7, 10], third: 0 },
  { quality: '6', tones: [0, 4, 7, 9], third: 4 },
  { quality: 'm6', tones: [0, 3, 7, 9], third: 3 },
  { quality: 'm(maj7)', tones: [0, 3, 7, 11], third: 3 },
  // Extended and altered chords, as a HiChord's Extend and Chrom joystick modes play them.
  { quality: '6/9', tones: [0, 2, 4, 7, 9], third: 4 },
  { quality: 'add11', tones: [0, 4, 5, 7], third: 4 },
  { quality: 'm11', tones: [0, 2, 3, 5, 7, 10], third: 3 },
  { quality: 'm11', tones: [0, 3, 5, 7, 10], third: 3 },
  { quality: '7♭9', tones: [0, 1, 4, 7, 10], third: 4 },
  { quality: '7♯9', tones: [0, 3, 4, 7, 10], third: 4 },
  { quality: 'maj13', tones: [0, 2, 4, 7, 9, 11], third: 4 },
  { quality: '5', tones: [0, 7], third: 0 },
];

/** Players often leave the 5th out of bigger chords; these still count without it. */
const FIFTH_OPTIONAL = new Set([
  '7',
  'maj7',
  'm7',
  '9',
  'maj9',
  'm9',
  'add9',
  'm(add9)',
  'm11',
  '7♭9',
  '7♯9',
  'maj13',
]);

export interface DetectedChord {
  /** Root pitch class, 0 = C. */
  root: number;
  /** Lowest note's pitch class. */
  bass: number;
  /** "m7", "add9", "" for a major triad. */
  quality: string;
  /** Upper case for a major 3rd, lower for a minor one, upper for sus and power chords. */
  minor: boolean;
  diminished: boolean;
  augmented: boolean;
  /** Whether the 5th was left out (C7 played as C E B♭). */
  noFifth: boolean;
}

const sameSet = (a: readonly number[], b: ReadonlySet<number>) =>
  a.length === b.size && a.every((x) => b.has(x));

/**
 * The chord in a set of MIDI notes, or null when there is none to name (fewer than two
 * different notes, or a cluster no template fits). Octaves and doublings do not matter.
 */
export function detectChord(midi: readonly number[]): DetectedChord | null {
  if (midi.length === 0) return null;
  const pcs = new Set(midi.map(pc));
  if (pcs.size < 2) return null;
  const bass = pc(Math.min(...midi));

  let best: { d: DetectedChord; score: number } | null = null;
  for (const root of pcs) {
    // The notes as intervals above this root.
    const rel = new Set([...pcs].map((p) => pc(p - root)));
    for (const [order, t] of TEMPLATES.entries()) {
      const full = sameSet(t.tones, rel);
      const no5 =
        !full &&
        FIFTH_OPTIONAL.has(t.quality) &&
        !rel.has(7) &&
        sameSet(
          t.tones.filter((x) => x !== 7),
          rel,
        );
      if (!full && !no5) continue;
      // The bass as root beats everything; then the more common chord; a full chord beats one
      // missing its 5th.
      const score = (root === bass ? 0 : 1000) + order + (no5 ? 100 : 0);
      if (best && best.score <= score) continue;
      best = {
        score,
        d: {
          root,
          bass,
          quality: t.quality,
          minor: t.third === 3,
          diminished: t.quality.startsWith('dim') || t.quality === 'm7♭5',
          augmented: t.quality === 'aug',
          noFifth: no5,
        },
      };
    }
  }
  return best?.d ?? null;
}

/**
 * Which inversion the bass makes, in words: "1st inversion" (3rd in the bass), "2nd inversion"
 * (5th), "3rd inversion" (7th), or null in root position. Any other bass note (a 9th, 6th or
 * sus note) is "<note> in the bass".
 */
export function inversionName(
  c: DetectedChord,
  name: (pitchClass: number) => string,
): string | null {
  if (c.bass === c.root) return null;
  const above = pc(c.bass - c.root);
  // Sus and power chords have no 3rd, so their 2nd or 4th is not an inversion.
  if ((above === 3 || above === 4) && !c.quality.includes('sus') && c.quality !== '5') {
    return '1st inversion';
  }
  if (above >= 6 && above <= 8) return '2nd inversion';
  if (above === 10 || above === 11 || (above === 9 && c.quality === 'dim7')) return '3rd inversion';
  return `${name(c.bass)} in the bass`;
}

/** The chord symbol, with a slash bass when the lowest note is not the root: "C/E", "Am7/G". */
export function chordSymbol(c: DetectedChord, name: (pitchClass: number) => string): string {
  const base = name(c.root) + c.quality;
  return c.bass === c.root ? base : `${base}/${name(c.bass)}`;
}

const NUMERALS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'] as const;

/**
 * The roman numeral of the chord's root in a key, measured against the major scale as on the
 * Chords page: in A minor, C is ♭III and G is ♭VII. Lower case for a minor 3rd, ° for
 * diminished, + for augmented. Roots outside the major scale take ♭, except the tritone, ♯IV.
 */
export function chordNumeral(c: DetectedChord, keyRoot: number): string {
  const semis = pc(c.root - keyRoot);
  let degree = MAJOR_INTERVALS.indexOf(semis as (typeof MAJOR_INTERVALS)[number]);
  let prefix = '';
  if (degree < 0) {
    if (semis === 6) {
      degree = 3;
      prefix = '♯';
    } else {
      degree = MAJOR_INTERVALS.indexOf((semis + 1) as (typeof MAJOR_INTERVALS)[number]);
      prefix = '♭';
    }
  }
  const n = NUMERALS[degree]!;
  return prefix + (c.minor ? n.toLowerCase() : n) + (c.diminished ? '°' : c.augmented ? '+' : '');
}

/** Whether every note of the chord is in the scale (a chord from the key, not borrowed). */
export function chordInKey(
  midi: readonly number[],
  keyRoot: number,
  intervals: readonly number[],
): boolean {
  return midi.every((m) => intervals.includes(pc(m - keyRoot)));
}

/** Names for the interval between two notes, by semitones within an octave. */
export const INTERVAL_NAMES = [
  'Octave',
  'Minor 2nd',
  'Major 2nd',
  'Minor 3rd',
  'Major 3rd',
  'Perfect 4th',
  'Tritone',
  'Perfect 5th',
  'Minor 6th',
  'Major 6th',
  'Minor 7th',
  'Major 7th',
] as const;

/** The interval between the lowest and highest of two notes, e.g. "Perfect 5th". */
export function intervalName(a: number, b: number): string {
  return INTERVAL_NAMES[pc(Math.abs(b - a))]!;
}
