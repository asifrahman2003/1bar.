/**
 * @file src/theory/chords.ts
 * @author Asifur Rahman
 * @description Diatonic chords built from a scale's own notes: triads, 7ths, add9, sus2, sus4 and
 * 9ths, with their names, roman numerals, MIDI notes and spelling. Also works out where a chord
 * type is not available and what it falls back to, and the Shift values for Live's Chord device.
 */

import { pc } from './notes';
import { MAJOR_INTERVALS, type Scale } from './scales';
import { scaleNoteNames } from './notes';

/** Roman numerals for degrees 0–6. Minor chords are written in lower case. */
const NUMERALS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'] as const;

/** Triad quality by (third, fifth) in semitones above the root. */
const TRIAD_QUALITY: Record<string, string> = {
  '4,7': '',
  '3,7': 'm',
  '3,6': 'dim',
  '4,8': 'aug',
  '4,6': '(♭5)',
  '3,8': 'm(♯5)',
  '2,7': 'sus2',
  '2,6': 'sus2(♭5)',
  '5,7': 'sus4',
  '5,8': 'sus4(♯5)',
  '2,5': 'sus2(♭♭5)',
};

/** Seventh-chord names by (triad quality, seventh in semitones). */
const SEVENTH_QUALITY: Record<string, string> = {
  ',11': 'maj7',
  ',10': '7',
  'm,10': 'm7',
  'm,11': 'm(maj7)',
  'dim,10': 'm7♭5',
  'dim,9': 'dim7',
  'aug,11': 'maj7♯5',
  'aug,10': '7♯5',
};

/**
 * Sevenths on the unusual triads a few scales make (Bhairav, Hungarian Minor), named by how they
 * sound, the way a lead sheet would. The notes stay spelled for the key.
 *   m + a diminished 7th: E G B D♭ sounds as E minor with a 6th, so Em6.
 *   major 3rd + ♭5 + minor 7th: G B D♭ F is G7♭5.
 */
const ODD_SEVENTH: Record<string, string> = {
  'm,9': 'm6',
  '(♭5),10': '7♭5',
};

/** Ninth-chord names: the seventh chord's name with the 9th added. */
const NINTH_QUALITY: Record<string, string> = {
  maj7: 'maj9',
  '7': '9',
  m7: 'm9',
  'm(maj7)': 'm(maj9)',
};

/**
 * What the chord grid builds on each degree.
 * - triad: root, 3rd, 5th.
 * - seventh: the triad plus the 7th.
 * - add9: the triad plus the 9th, no 7th.
 * - sus2 / sus4: the 2nd or the 4th replaces the 3rd.
 * - ninth: the 7th chord plus the 9th.
 */
export type ChordType = 'triad' | 'seventh' | 'add9' | 'sus2' | 'sus4' | 'ninth';

/** Every chord type, in the order the Chords page offers them. */
export const CHORD_TYPES: readonly ChordType[] = [
  'triad',
  'seventh',
  'add9',
  'sus2',
  'sus4',
  'ninth',
];

/** Scale steps above the chord root for each type, before any 9th. 1 = the 2nd, 3 = the 4th. */
const STEPS: Record<ChordType, readonly number[]> = {
  triad: [0, 2, 4],
  seventh: [0, 2, 4, 6],
  add9: [0, 2, 4],
  sus2: [0, 1, 4],
  sus4: [0, 3, 4],
  ninth: [0, 2, 4, 6],
};

/** Types that put the 9th (the scale's 2nd, an octave up) above the chord. */
const HAS_NINTH: Record<ChordType, boolean> = {
  triad: false,
  seventh: false,
  add9: true,
  sus2: false,
  sus4: false,
  ninth: true,
};

/** What a type falls back to where it is not available. */
export const FALLBACK_TYPE: Record<ChordType, ChordType> = {
  triad: 'triad',
  seventh: 'seventh',
  add9: 'triad',
  sus2: 'triad',
  sus4: 'triad',
  ninth: 'seventh',
};

/**
 * Why a type is not available on a degree. `interval` names the interval that breaks it,
 * `semis` is its size above the root (0–11) and `note` the note, spelled for the key.
 * - fifth: the 5th is not perfect (diminished or augmented chord).
 * - third: the 3rd is neither major nor minor (only in unusual scales).
 * - seventh: the 7th is neither major nor minor (only in unusual scales).
 * - ninth / second: a minor 9th (or 2nd) above the root, a half step: harsh as a chord.
 *   An augmented 9th or 2nd (3 semitones) is also refused.
 * - fourth: an augmented 4th (a tritone) or a diminished 4th above the root.
 */
export interface Unavailable {
  interval: 'fifth' | 'third' | 'seventh' | 'ninth' | 'second' | 'fourth';
  semis: number;
  note: string;
}

/** Semitones from the chord root on `degree` to the scale note `steps` steps above it (0–11). */
export function intervalAbove(iv: readonly number[], degree: number, steps: number): number {
  return pc(iv[(degree + steps) % 7]! - iv[degree]!);
}

/**
 * Whether `type` is available on scale degree `degree` of a seven-note scale, worked out
 * from the intervals so it holds in every key and mode. Returns null when it is, or the
 * interval that rules it out:
 * - triad and seventh are always available (they are the scale's own chords);
 * - add9 needs a major or minor triad with a perfect 5th and a major 9th (2 semitones);
 * - ninth needs that too, plus a major or minor 7th, so it is maj9, 9, m9 or m(maj9);
 * - sus2 needs a major 2nd and a perfect 5th; sus4 a perfect 4th and a perfect 5th.
 * A minor 9th (E with F in C major) is a half-step rub that sounds harsh, sus4 on the
 * IV chord of major (F with B) is a tritone, and the diminished chord has no perfect 5th.
 */
export function chordTypeAvailability(
  scale: Pick<Scale, 'intervals'>,
  degree: number,
  type: ChordType,
  rootPc = 0,
): Unavailable | null {
  const iv = scale.intervals;
  if (iv.length !== 7) throw new Error('Chord types need a seven-note scale');
  if (type === 'triad' || type === 'seventh') return null;
  const names = scaleNoteNames(rootPc, iv);
  const at = (interval: Unavailable['interval'], steps: number): Unavailable => ({
    interval,
    semis: intervalAbove(iv, degree, steps),
    note: names[(degree + steps) % 7]!,
  });

  if (intervalAbove(iv, degree, 4) !== 7) return at('fifth', 4);
  if (type === 'sus2') return intervalAbove(iv, degree, 1) === 2 ? null : at('second', 1);
  if (type === 'sus4') return intervalAbove(iv, degree, 3) === 5 ? null : at('fourth', 3);

  // add9 and ninth.
  const third = intervalAbove(iv, degree, 2);
  if (third !== 3 && third !== 4) return at('third', 2);
  if (type === 'ninth') {
    const seventh = intervalAbove(iv, degree, 6);
    if (seventh !== 10 && seventh !== 11) return at('seventh', 6);
  }
  return intervalAbove(iv, degree, 1) === 2 ? null : at('ninth', 1);
}

/** The type a degree really plays: `type`, or its fallback where `type` is not available. */
export function effectiveChordType(
  scale: Pick<Scale, 'intervals'>,
  degree: number,
  type: ChordType,
): ChordType {
  return chordTypeAvailability(scale, degree, type) ? FALLBACK_TYPE[type] : type;
}

/**
 * The chord's main tones as scale steps (0–6, 0 = the key's root): root, 3rd (or the
 * sus note) and 5th, after any fallback. The melody ideas land on these. The 7th and 9th
 * are left out: they colour the chord, but a melody resting on them sounds unresolved.
 */
export function chordToneSteps(
  scale: Pick<Scale, 'intervals'>,
  degree: number,
  type: ChordType = 'triad',
): number[] {
  const t = scale.intervals.length === 7 ? effectiveChordType(scale, degree, type) : 'triad';
  return STEPS[t].slice(0, 3).map((s) => (degree + s) % 7);
}

export interface ChordOptions {
  /** What to build on each degree. Triad by default. */
  type?: ChordType;
  /** Double the root an octave up, the way the prototype voiced pads. */
  doubleRoot?: boolean;
  /** MIDI note of the lowest C to build from. 48 is C2 in Live. */
  baseMidi?: number;
}

export interface Chord {
  /** Roman numeral relative to the major scale, e.g. "♭VII", "ii", "vii°". Always the triad's. */
  roman: string;
  /** Chord symbol, e.g. "Am7", "Fadd9", "Gsus4". */
  name: string;
  /** Root note name, spelled for the key. */
  root: string;
  /** MIDI notes, lowest first: close position from the root, any 9th above the rest. */
  midi: number[];
  /** Note names matching `midi`. */
  noteNames: string[];
  /** The chord tones without the doubled root, in stacking order: "C E G D" for Cadd9. */
  tones: string[];
  quality: string;
  /** The type this chord is built as: the one asked for, or its fallback. */
  type: ChordType;
  /** When the type asked for is not available here: what was asked and why. */
  fallback: { from: ChordType; why: Unavailable } | null;
}

/**
 * Builds the chord on a scale degree from the scale's own notes, so it follows any
 * seven-note key and mode. Triads and 7ths stack thirds inside the scale. A type that
 * is not available on this degree (see chordTypeAvailability) falls back to the triad,
 * or to the 7th chord for `ninth`.
 *
 * Names: add9 on a major triad is "Fadd9"; on a minor triad it is "Am(add9)", with the
 * brackets, so the "m" is not read as part of "madd". 9ths are "maj9", "9" and "m9".
 */
export function diatonicChord(
  rootPc: number,
  scale: Scale,
  degree: number,
  { type: asked = 'triad', doubleRoot = false, baseMidi = 48 }: ChordOptions = {},
): Chord {
  const iv = scale.intervals;
  if (iv.length !== 7) throw new Error(`${scale.name} is not a seven-note scale`);
  const names = scaleNoteNames(rootPc, iv);
  const pcs = iv.map((i) => pc(rootPc + i));

  const why = chordTypeAvailability(scale, degree, asked, rootPc);
  const type = why ? FALLBACK_TYPE[asked] : asked;
  const idx = STEPS[type].map((s) => (degree + s) % 7);

  // Close position from the root.
  const midi = [baseMidi + pcs[degree]!];
  const noteNames = [names[degree]!];
  for (let i = 1; i < idx.length; i++) {
    // Each note is the nearest one above the note below it.
    midi.push(midi[i - 1]! + pc(pcs[idx[i]!]! - pcs[idx[i - 1]!]!));
    noteNames.push(names[idx[i]!]!);
  }

  // The triad underneath (stacked thirds) names the chord and its roman numeral.
  const third = intervalAbove(iv, degree, 2);
  const fifth = intervalAbove(iv, degree, 4);
  const minor = third === 3;
  const dim = minor && fifth === 6;
  const aug = third === 4 && fifth === 8;
  const triad = TRIAD_QUALITY[`${third},${fifth}`] ?? '?';
  const standard = ['', 'm', 'dim', 'aug'].includes(triad);

  let quality = triad;
  /** Set when the chord is better named from another note, as a slash chord. */
  let slashName: string | null = null;
  if (type === 'seventh' || type === 'ninth') {
    const sv = intervalAbove(iv, degree, 6);
    const named = SEVENTH_QUALITY[`${triad},${sv}`];
    const odd = ODD_SEVENTH[`${triad},${sv}`];
    if (named !== undefined && standard) quality = named;
    else if (odd !== undefined) quality = odd;
    else if (triad === 'sus2(♭5)' && sv === 9) {
      // B D♭ F A♭: the notes of a D♭7 (D♭ F A♭ C♭) with its 7th in the bass, so D♭7/B.
      quality = '7';
      slashName = `${names[(degree + 2) % 7]!}7/${names[degree]!}`;
    } else quality = `${triad} +${sv === 11 ? 'maj7' : sv === 10 ? '7' : sv === 9 ? '6' : sv}`;
    // Only offered on maj7, 7, m7 and m(maj7) chords (see chordTypeAvailability).
    if (type === 'ninth') quality = NINTH_QUALITY[quality] ?? `${quality}(9)`;
  } else if (type === 'add9') {
    quality = minor ? 'm(add9)' : `${triad}add9`;
  } else if (type === 'sus2' || type === 'sus4') {
    quality = type;
  }

  // The 9th sits above everything else: the 2nd an octave up.
  if (HAS_NINTH[type]) {
    midi.push(midi[0]! + 12 + intervalAbove(iv, degree, 1));
    noteNames.push(names[(degree + 1) % 7]!);
  }
  const tones = [...noteNames];

  // A degree lower or higher than in the major scale gets a ♭ or ♯ in front of its numeral.
  const shift = iv[degree]! - MAJOR_INTERVALS[degree]!;
  const prefix = shift < 0 ? '♭' : shift > 0 ? '♯' : '';
  const numeral = minor ? NUMERALS[degree]!.toLowerCase() : NUMERALS[degree]!;
  const roman = prefix + numeral + (dim ? '°' : aug ? '+' : '');

  // A 9th chord already has five notes, and an extra root would sit between the 7th and the
  // 9th (C E G B C D): a cluster that blurs. The house stack leaves 9th chords alone.
  if (doubleRoot && type !== 'ninth') {
    // The root an octave up. With an add9 it goes under the 9th, so the chord stays
    // within an octave and a 2nd of its root (C E G C D for Cadd9).
    const at = HAS_NINTH[type] ? midi.length - 1 : midi.length;
    midi.splice(at, 0, midi[0]! + 12);
    noteNames.splice(at, 0, names[degree]!);
  }

  return {
    roman,
    name: slashName ?? names[degree]! + quality,
    root: names[degree]!,
    midi,
    noteNames,
    tones,
    quality,
    type,
    fallback: why ? { from: asked, why } : null,
  };
}

/** All seven diatonic chords, or an empty list for scales that are not seven notes. */
export function diatonicChords(rootPc: number, scale: Scale, opts?: ChordOptions): Chord[] {
  if (scale.intervals.length !== 7) return [];
  return [0, 1, 2, 3, 4, 5, 6].map((d) => diatonicChord(rootPc, scale, d, opts));
}

/**
 * Shift values for Live's Chord MIDI effect: each added note in semitones above the
 * lowest note, e.g. [57, 60, 64, 69] gives [3, 7, 12]. Live's Chord device has six Shift knobs.
 */
export function chordShifts(midi: readonly number[]): number[] {
  const low = midi[0];
  if (low === undefined) return [];
  return midi.slice(1, 7).map((m) => m - low);
}
