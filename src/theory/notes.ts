/**
 * @file src/theory/notes.ts
 * @author Asifur Rahman
 * @description Note names and pitch numbers: pitch classes, MIDI to frequency, Live-style octave
 * labels (MIDI 60 = C3) and key-aware spelling, so F major shows B♭, not A♯.
 */

/** Pitch-class names used where there is no key to spell against (flats, like Live's key picker). */
export const ROOT_NAMES = [
  'C',
  'D♭',
  'D',
  'E♭',
  'E',
  'F',
  'F♯',
  'G',
  'A♭',
  'A',
  'B♭',
  'B',
] as const;

/** The seven letter names and the pitch class of each natural note, in step. */
const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'] as const;
const NATURAL_PCS = [0, 2, 4, 5, 7, 9, 11] as const;

/** Wraps any integer into 0–11. */
export const pc = (n: number): number => ((n % 12) + 12) % 12;

/** Equal temperament, tuned to A = 440 Hz at MIDI 69 (A3 in Live, A4 in scientific pitch). */
export const midiToFreq = (midi: number): number => 440 * Math.pow(2, (midi - 69) / 12);

/**
 * Ableton Live labels MIDI note 60 as C3 (not C4 as in scientific pitch notation).
 * Everything the site tells a user to draw in Live's piano roll uses Live's numbering.
 */
export const LIVE_OCTAVE_OFFSET = -2;

/** Live's octave number for a MIDI note: 60 gives 3, 48 gives 2. */
export const octaveOf = (midi: number): number => Math.floor(midi / 12) + LIVE_OCTAVE_OFFSET;

/** "A2" style label, in Live's octave numbering. */
export const midiLabel = (midi: number, name: string): string => `${name}${octaveOf(midi)}`;

const accidental = (a: number): string => (a > 0 ? '♯'.repeat(a) : '♭'.repeat(-a));

/**
 * Spells a seven-note scale so each letter appears once (B♭ in F major, not A♯).
 * Tries every letter and accidental for the root and keeps the spelling with the
 * fewest accidentals, preferring flats on a tie.
 */
export function spellHeptatonic(rootPc: number, intervals: readonly number[]): string[] {
  let best: { names: string[]; cost: number } | null = null;
  for (let L = 0; L < 7; L++) {
    for (let a = -1; a <= 1; a++) {
      if (pc(NATURAL_PCS[L]! + a) !== rootPc) continue;
      const names: string[] = [];
      let cost = 0;
      for (let i = 0; i < 7; i++) {
        const li = (L + i) % 7;
        const notePc = pc(rootPc + intervals[i]!);
        // Signed semitones from the plain letter, folded into -6…5: how many sharps or flats.
        const d = ((notePc - NATURAL_PCS[li]! + 18) % 12) - 6;
        cost += Math.abs(d);
        names.push(LETTERS[li]! + accidental(d));
      }
      if (!best || cost < best.cost || (cost === best.cost && a < 0)) best = { names, cost };
    }
  }
  if (!best) throw new Error(`Cannot spell root ${rootPc}`);
  return best.names;
}

/** Parent scales that lend their spelling to scales with more or fewer than seven notes. */
const MAJOR = [0, 2, 4, 5, 7, 9, 11];
const NATURAL_MINOR = [0, 2, 3, 5, 7, 8, 10];

/**
 * Note names for any scale. Seven-note scales are spelled letter by letter.
 * Other sizes borrow the spelling of the parallel major (if the scale has a major
 * third) or natural minor, so A major pentatonic shows C♯, not D♭. Notes outside
 * both fall back to flats.
 */
export function scaleNoteNames(rootPc: number, intervals: readonly number[]): string[] {
  if (intervals.length === 7) return spellHeptatonic(rootPc, intervals);
  const parents =
    intervals.includes(4) && !intervals.includes(3)
      ? [MAJOR, NATURAL_MINOR]
      : [NATURAL_MINOR, MAJOR];
  return intervals.map((i) => {
    for (const parent of parents) {
      const j = parent.indexOf(i);
      if (j >= 0) return spellHeptatonic(rootPc, parent)[j]!;
    }
    return ROOT_NAMES[pc(rootPc + i)]!;
  });
}

/**
 * The name of any pitch in a key, for notes played from outside the site (a MIDI instrument):
 * the key's own spelling when the note is in the scale, otherwise the name Live's key picker uses.
 */
export function noteNameInKey(midi: number, rootPc: number, intervals: readonly number[]): string {
  const i = intervals.indexOf(pc(midi - rootPc));
  return i >= 0 ? scaleNoteNames(rootPc, intervals)[i]! : ROOT_NAMES[pc(midi)]!;
}
