import { pc } from './notes';
import { MAJOR_INTERVALS, type Scale } from './scales';
import { scaleNoteNames } from './notes';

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

export interface ChordOptions {
  /** Add the seventh (stack a fourth scale-third). */
  seventh?: boolean;
  /** Double the root an octave up, the way the prototype voiced pads. */
  doubleRoot?: boolean;
  /** MIDI note of the lowest C to build from. 48 is C2 in Live. */
  baseMidi?: number;
}

export interface Chord {
  /** Roman numeral relative to the major scale, e.g. "♭VII", "ii", "vii°". */
  roman: string;
  /** Chord symbol, e.g. "Am7". */
  name: string;
  /** Root note name, spelled for the key. */
  root: string;
  /** MIDI notes, lowest first, in close position. */
  midi: number[];
  /** Note names matching `midi`. */
  noteNames: string[];
  quality: string;
}

/**
 * Builds the diatonic chord on a scale degree by stacking thirds inside the scale.
 * Only meaningful for seven-note scales.
 */
export function diatonicChord(
  rootPc: number,
  scale: Scale,
  degree: number,
  { seventh = false, doubleRoot = false, baseMidi = 48 }: ChordOptions = {},
): Chord {
  const iv = scale.intervals;
  if (iv.length !== 7) throw new Error(`${scale.name} is not a seven-note scale`);
  const names = scaleNoteNames(rootPc, iv);
  const pcs = iv.map((i) => pc(rootPc + i));

  const idx = [degree, (degree + 2) % 7, (degree + 4) % 7];
  if (seventh) idx.push((degree + 6) % 7);

  const midi = [baseMidi + pcs[degree]!];
  const noteNames = [names[degree]!];
  for (let i = 1; i < idx.length; i++) {
    midi.push(midi[i - 1]! + pc(pcs[idx[i]!]! - pcs[idx[i - 1]!]!));
    noteNames.push(names[idx[i]!]!);
  }

  const third = midi[1]! - midi[0]!;
  const fifth = midi[2]! - midi[0]!;
  const minor = third === 3;
  const dim = minor && fifth === 6;
  const aug = third === 4 && fifth === 8;

  let quality = TRIAD_QUALITY[`${third},${fifth}`] ?? '?';
  const standard = ['', 'm', 'dim', 'aug'].includes(quality);
  if (seventh) {
    const sv = midi[3]! - midi[0]!;
    const named = SEVENTH_QUALITY[`${quality},${sv}`];
    quality =
      named !== undefined && standard
        ? named
        : `${quality} +${sv === 11 ? 'maj7' : sv === 10 ? '7' : sv === 9 ? '6' : sv}`;
  }

  const shift = iv[degree]! - MAJOR_INTERVALS[degree]!;
  const prefix = shift < 0 ? '♭' : shift > 0 ? '♯' : '';
  const numeral = minor ? NUMERALS[degree]!.toLowerCase() : NUMERALS[degree]!;
  const roman = prefix + numeral + (dim ? '°' : aug ? '+' : '');

  if (doubleRoot) {
    midi.push(midi[0]! + 12);
    noteNames.push(names[degree]!);
  }

  return { roman, name: names[degree]! + quality, root: names[degree]!, midi, noteNames, quality };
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
