/**
 * @file src/theory/bass.ts
 * @author Asifur Rahman
 * @description Bass presets and bass roles: the one-bar patterns on the Bass page, and how a role
 * (root, fifth, octave, approach) turns into a MIDI note under the chord above it.
 */

import { pc } from './notes';

/** What a bass note is, relative to the chord playing above it. */
export type BassRole = 'R' | '5' | '8' | 'A';

export interface BassHit {
  /** 16th step in the bar (0–15). */
  step: number;
  role: BassRole;
  /** How many 16th steps the note lasts. */
  length: number;
}

export interface BassPattern {
  name: string;
  note: string;
  hits: readonly BassHit[];
}

/** Shorthand for one hit, so the pattern table stays readable. */
const h = (step: number, role: BassRole, length: number): BassHit => ({ step, role, length });

/** The one-bar bass presets on the Bass page. Steps are 16ths (0–15); roles follow the chords. */
export const BASS_PATTERNS: readonly BassPattern[] = [
  {
    name: 'Root notes',
    note: 'From my notes: play the bottom note of each chord, on beats 1 and 3. Simple and solid, and the best place to start.',
    hits: [h(0, 'R', 6), h(8, 'R', 6)],
  },
  {
    name: 'Off-beat house',
    note: 'The classic house bass: one note on every off-beat, so the kick and bass take turns. Look at the two rows above.',
    hits: [h(2, 'R', 2), h(6, 'R', 2), h(10, 'R', 2), h(14, 'R', 2)],
  },
  {
    name: 'Rolling 16ths',
    note: 'Fills every 16th except where the kick lands. Driving tech house and techno. Works best with a short, plucky sound.',
    hits: [1, 2, 3, 5, 6, 7, 9, 10, 11, 13, 14].map((s) => h(s, 'R', 1)).concat([h(15, '8', 1)]),
  },
  {
    name: 'Octave bounce',
    note: 'Root, then the same note an octave up, between the kicks. Disco and nu-disco. It adds energy without adding a new note.',
    hits: [2, 6, 10, 14].flatMap((s) => [h(s, 'R', 1), h(s + 1, '8', 1)]),
  },
  {
    name: 'Root, fifth, octave',
    note: 'Walks up the chord: root, fifth, octave. The last note steps into the next chord from just below it.',
    hits: [h(0, 'R', 2), h(3, '5', 2), h(6, '8', 2), h(10, '5', 2), h(14, 'A', 2)],
  },
  {
    name: 'Tech house stab',
    note: 'Short, syncopated hits with gaps between. The groove comes from the silence. Turn the duck on and listen to the pump.',
    hits: [h(3, 'R', 1), h(6, 'R', 1), h(10, 'R', 1), h(11, '8', 1), h(13, 'R', 1)],
  },
  {
    name: 'Garage skip',
    note: 'Swung and skippy, with notes landing just after the beat. Pairs with the UK garage and speed garage drums.',
    hits: [h(0, 'R', 3), h(5, 'R', 1), h(7, '5', 2), h(10, 'R', 1), h(13, '8', 2)],
  },
  {
    name: 'Long sub',
    note: 'One long note per chord. Deep house and breakdowns: the sub carries the weight and the drums carry the rhythm.',
    hits: [h(0, 'R', 16)],
  },
];

/** How each role is labelled and coloured in the grid. */
export const BASS_ROLES: Record<BassRole, { label: string; mark: string; color: string }> = {
  R: { label: 'root', mark: 'R', color: '#FF8A4C' },
  '5': { label: 'fifth', mark: '5', color: '#F2E55C' },
  '8': { label: 'octave up', mark: '8', color: '#F598B4' },
  A: { label: 'approach the next chord', mark: '→', color: '#7CC4F5' },
};

/**
 * Lowest bass octave: MIDI 28 up to 39, about 41–78 Hz (E0 to D♯1 in Live's numbering, E1 to
 * D♯2 in scientific pitch). Roots C to D♯ go up an octave, so no root sits below E.
 */
export const bassBaseMidi = (rootPc: number): number => 24 + rootPc + (rootPc < 4 ? 12 : 0);

/**
 * The MIDI note for a bass role.
 * - R: the chord root in the bass octave.
 * - 5: the chord's fifth taken from the scale, so a diminished chord gets its in-key ♭5.
 * - 8: the root an octave up.
 * - A: the nearest scale note below the next chord's root.
 */
export function bassNoteFor(
  role: BassRole,
  rootPc: number,
  nextRootPc: number,
  scalePcs: readonly number[],
): number {
  const b = bassBaseMidi(rootPc);
  if (role === '8') return b + 12;
  if (role === '5') {
    const i = scalePcs.indexOf(rootPc);
    // Four scale steps above the root is the chord's fifth. Outside a seven-note scale, a
    // perfect fifth.
    const fifth = scalePcs.length === 7 && i >= 0 ? pc(scalePcs[(i + 4) % 7]! - rootPc) : 7;
    return b + fifth;
  }
  if (role === 'A') {
    let nb = bassBaseMidi(nextRootPc);
    // The next root in the octave nearest this one, then the nearest scale note 1–3 semitones
    // below it.
    if (nb > b + 6) nb -= 12;
    for (let k = 1; k <= 3; k++) if (scalePcs.includes(pc(nb - k))) return nb - k;
    return nb - 1;
  }
  return b;
}

export type BassCell = { kind: 'hit'; role: BassRole } | { kind: 'held' } | { kind: 'rest' };

/** For drawing one bar of a pattern: a hit, a held note, or silence on each of 16 steps. */
export function bassCells(p: BassPattern): BassCell[] {
  const cells: BassCell[] = Array.from({ length: 16 }, () => ({ kind: 'rest' }));
  for (const x of p.hits)
    for (let k = 1; k < x.length && x.step + k < 16; k++) cells[x.step + k] = { kind: 'held' };
  for (const x of p.hits) cells[x.step] = { kind: 'hit', role: x.role };
  return cells;
}
