/**
 * @file src/content/synthWords.ts
 * @author Asifur Rahman
 * @description Data for the "Synth words" note: where to start on each part (filter, mono or poly,
 * unison and resonance), and the two small clips drawn as piano rolls.
 *
 * The numbers are conventions for house and techno, not rules. The low-cut ranges are the ones
 * in "EQ in depth" (`eq-in-depth.mdx`, Where to put what), and a test keeps the two in step.
 * Resonance is given in words because its numbers mean something different on every synth.
 */

import type { CutKind, HeldNote, ResonanceWord } from '@/theory/synthWords';

export type VoiceMode = 'Mono' | 'Poly' | 'Mono or poly';

export type FilterStart =
  { kind: CutKind; from: number; to: number; note: string } | { kind: 'none'; note: string };

export interface PartGuide {
  part: string;
  /** The filter move to try first, and the range to start in, in hertz. */
  filter: FilterStart;
  voices: { mode: VoiceMode; why: string };
  /** Unison copies of each note. 1 is unison off. */
  unison: { from: number; to: number; why: string };
  resonance: { from: ResonanceWord; to: ResonanceWord; why: string };
}

export const PART_GUIDE: readonly PartGuide[] = [
  {
    part: 'Sub bass',
    filter: { kind: 'none', note: 'It is nearly a pure sine, so there is nothing to cut.' },
    voices: { mode: 'Mono', why: 'Two low notes at once blur.' },
    unison: { from: 1, to: 1, why: 'Detuned copies make the low end swell and fade.' },
    resonance: { from: 'none', to: 'none', why: 'A peak down here makes single notes boom.' },
  },
  {
    part: 'Bassline',
    filter: {
      kind: 'highcut',
      from: 1000,
      to: 5000,
      note: 'Only if it fizzes. Start high and come down.',
    },
    voices: { mode: 'Mono', why: 'Notes cannot overlap, and glide needs it.' },
    unison: { from: 1, to: 3, why: 'Keep it narrow, and let a clean sub carry the lows.' },
    resonance: {
      from: 'a little',
      to: 'some',
      why: 'It gives the filter a voice. A lot is the acid sound.',
    },
  },
  {
    part: 'Chords and stabs',
    filter: { kind: 'lowcut', from: 150, to: 250, note: 'The bass already has the root.' },
    voices: { mode: 'Poly', why: 'One voice for every note of the chord.' },
    unison: { from: 2, to: 4, why: 'Some width, and the notes stay clear.' },
    resonance: { from: 'none', to: 'a little', why: 'More turns honky on held chords.' },
  },
  {
    part: 'Pad',
    filter: { kind: 'lowcut', from: 120, to: 250, note: 'Go higher in a busy drop.' },
    voices: {
      mode: 'Poly',
      why: 'A fading chord overlaps the next one, so allow twice the notes.',
    },
    unison: { from: 3, to: 8, why: 'Width is the point. Check it in mono.' },
    resonance: { from: 'none', to: 'a little', why: 'A pad should stay smooth.' },
  },
  {
    part: 'Pluck',
    filter: { kind: 'lowcut', from: 150, to: 200, note: 'It is short, so it needs little.' },
    voices: {
      mode: 'Mono or poly',
      why: 'Poly lets the tails ring over each other. Mono cuts each one off.',
    },
    unison: { from: 1, to: 3, why: 'Too many copies blur the attack.' },
    resonance: {
      from: 'some',
      to: 'some',
      why: 'It sharpens the snap as the envelope closes the filter.',
    },
  },
  {
    part: 'Lead',
    filter: { kind: 'lowcut', from: 200, to: 300, note: 'Nothing it needs is below.' },
    voices: {
      mode: 'Mono or poly',
      why: 'Mono with glide for one line. Poly for harmonies.',
    },
    unison: { from: 3, to: 7, why: 'Big and wide. Use fewer if it has to cut through.' },
    resonance: { from: 'a little', to: 'some', why: 'It adds edge. Too much is harsh.' },
  },
  {
    part: 'Arpeggio',
    filter: { kind: 'lowcut', from: 150, to: 200, note: 'Treat it as a pluck.' },
    voices: {
      mode: 'Mono or poly',
      why: 'It plays one note at a time, so mono is enough. Poly lets the tails overlap.',
    },
    unison: { from: 1, to: 3, why: 'Short notes need little.' },
    resonance: { from: 'some', to: 'some', why: 'It makes a filter sweep easy to hear.' },
  },
];

const hz = (n: number): string => (n >= 1000 ? `${+(n / 1000).toFixed(2)} kHz` : `${n} Hz`);
const capital = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

/** "Low cut, 120 to 250 Hz", "High cut, 1 to 5 kHz" or "None". */
export function filterStartText(f: FilterStart): string {
  if (f.kind === 'none') return 'None';
  const name = f.kind === 'lowcut' ? 'Low cut' : 'High cut';
  const range =
    f.from >= 1000 && f.to >= 1000 ? `${f.from / 1000} to ${hz(f.to)}` : `${f.from} to ${hz(f.to)}`;
  return `${name}, ${range}`;
}

/** "1 (off)", or "3 to 8". */
export const unisonText = (u: PartGuide['unison']): string =>
  u.from === u.to ? (u.from === 1 ? '1 (off)' : `${u.from}`) : `${u.from} to ${u.to}`;

/** "None", "Some" or "A little to some". */
export const resonanceText = (r: PartGuide['resonance']): string =>
  capital(r.from === r.to ? r.from : `${r.from} to ${r.to}`);

/** The parts with a filter range the explorer can jump to, one per different range. */
export const FILTER_STARTS: readonly { part: string; kind: CutKind; hz: number }[] =
  PART_GUIDE.flatMap((p, i) => {
    const f = p.filter;
    if (f.kind === 'none') return [];
    const seen = PART_GUIDE.slice(0, i).some(
      ({ filter: o }) =>
        o.kind !== 'none' && o.kind === f.kind && o.from === f.from && o.to === f.to,
    );
    // The middle of the range on a log axis.
    return seen ? [] : [{ part: p.part, kind: f.kind, hz: Math.sqrt(f.from * f.to) }];
  });

/* ------------------------------------------------------------------ the two piano rolls */

/**
 * One bar of melody in A minor, one note at a time: A3, C4, B3, E4, D4, C4 (MIDI 60 is C3).
 * In both piano rolls, `start` and `length` are in 16th steps, so a bar is 16.
 */
export const MONO_LINE: readonly HeldNote[] = [
  { midi: 69, start: 0, length: 4 },
  { midi: 72, start: 4, length: 2 },
  { midi: 71, start: 6, length: 2 },
  { midi: 76, start: 8, length: 4 },
  { midi: 74, start: 12, length: 2 },
  { midi: 72, start: 14, length: 2 },
];

/** The same bar as chords: A minor (A3, C4, E4), then F major (F3, A3, C4). */
export const POLY_CHORDS: readonly HeldNote[] = [
  { midi: 69, start: 0, length: 8 },
  { midi: 72, start: 0, length: 8 },
  { midi: 76, start: 0, length: 8 },
  { midi: 65, start: 8, length: 8 },
  { midi: 69, start: 8, length: 8 },
  { midi: 72, start: 8, length: 8 },
];

/* ------------------------------------------------------------------ unison */

export const UNISON_DEMO = {
  /** The three stacks the drawing compares. */
  voices: [1, 3, 7],
  /** Cycles of the note each drawing shows. */
  cycles: 4,
  /** Cents from the lowest copy to the highest, as drawn: far wider than you would set it. */
  drawnSpread: 200,
  /** A real setting, for the caption: cents between two neighbouring copies. */
  realCents: 10,
} as const;
