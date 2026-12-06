/**
 * @file src/theory/synthWords.ts
 * @author Asifur Rahman
 * @description The maths behind the drawings in the "Synth words" note: a low cut or high cut with
 * resonance (the same textbook biquad the EQ drawings use), the copies a unison makes, and how many
 * notes a clip asks a synth to play at once. No Web Audio here, so all of it runs in tests.
 */

import { EQ_SAMPLE_RATE, FLAT_Q, biquad, biquadDb } from './eq';

/* ------------------------------------------------------------------ low cut and high cut */

/** A low cut is a high-pass; a high cut is a low-pass. */
export type CutKind = 'lowcut' | 'highcut';

export interface CutFilter {
  kind: CutKind;
  /** Cutoff, in hertz. */
  hz: number;
  /** Resonance, 0–100: 0 is none (Q 0.71, a smooth corner) and 100 is a lot (Q 8). */
  resonance: number;
}

export const CUT_NAMES: Record<
  CutKind,
  { name: string; alias: string; shape: 'highpass' | 'lowpass' }
> = {
  lowcut: { name: 'Low cut', alias: 'high-pass', shape: 'highpass' },
  highcut: { name: 'High cut', alias: 'low-pass', shape: 'lowpass' },
};

const clamp = (v: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, v));

/** Positions on the cutoff slider. Each one is about 3.5 % higher than the one before. */
export const CUTOFF_STEPS = 200;

/**
 * Cutoff slider (0…CUTOFF_STEPS) to hertz: 20 Hz to 20 kHz on a log scale, so every octave gets
 * the same travel. Rounded the way a device shows it: whole hertz, then tens, then hundreds.
 */
export function sliderToCutoff(v: number): number {
  const hz = 20 * Math.pow(1000, clamp(v, 0, CUTOFF_STEPS) / CUTOFF_STEPS);
  const unit = hz < 1000 ? 1 : hz < 10000 ? 10 : 100;
  return Math.round(hz / unit) * unit;
}

/** The slider position nearest a cutoff in hertz. */
export const cutoffToSlider = (hz: number): number =>
  Math.round(clamp(Math.log(hz / 20) / Math.log(1000), 0, 1) * CUTOFF_STEPS);

/** The Q at the top of the resonance slider: a peak of about 18 dB. */
export const RESONANCE_MAX_Q = 8;

/** Resonance (0–100) to the filter's Q: from 0.71, which has no peak, up to RESONANCE_MAX_Q. */
export const resonanceQ = (amount: number): number =>
  FLAT_Q * Math.pow(RESONANCE_MAX_Q / FLAT_Q, clamp(amount, 0, 100) / 100);

/** The same resonance as Web Audio wants it for a low-pass or high-pass: Q in decibels. */
export const resonanceQDb = (amount: number): number => 20 * Math.log10(resonanceQ(amount));

export type ResonanceWord = 'none' | 'a little' | 'some' | 'a lot';

/** Resonance in words, because the numbers mean something different on every synth. */
export function resonanceWord(amount: number): ResonanceWord {
  if (amount <= 0) return 'none';
  if (amount <= 30) return 'a little';
  if (amount <= 65) return 'some';
  return 'a lot';
}

/** The filter's gain in dB at `f`: 0 where it passes, negative where it cuts, positive at a peak. */
export function cutFilterDb(filter: CutFilter, f: number): number {
  const c = biquad(
    CUT_NAMES[filter.kind].shape,
    filter.hz,
    EQ_SAMPLE_RATE,
    resonanceQ(filter.resonance),
  );
  return biquadDb(c, f, EQ_SAMPLE_RATE);
}

/** The height of the resonant peak in dB, or 0 when the curve never rises above the line. */
export function cutFilterPeakDb(filter: CutFilter): number {
  let peak = 0;
  for (let i = 0; i <= 600; i++) {
    peak = Math.max(peak, cutFilterDb(filter, 20 * Math.pow(1000, i / 600)));
  }
  return peak;
}

/** "963 Hz" or "1.04 kHz". */
export const hzText = (hz: number): string =>
  hz >= 1000 ? `${+(hz / 1000).toFixed(2)} kHz` : `${Math.round(hz)} Hz`;

/** Like hzText, with the units in words for screen readers. */
const hzSpoken = (hz: number): string =>
  hz >= 1000 ? `${+(hz / 1000).toFixed(2)} kilohertz` : `${Math.round(hz)} hertz`;

/** What each setting sounds like: the first entry whose limit is above the cutoff. */
const EFFECTS: Record<CutKind, readonly (readonly [below: number, text: string])[]> = {
  highcut: [
    [120, 'only the sub is left, more felt than heard'],
    [400, 'only the bass and the low thump are left'],
    [1500, 'dark and muffled, like music through a wall'],
    [4000, 'darker: the bite and the edge are turned down'],
    [12000, 'a little softer: the air and the sizzle are turned down'],
    [Infinity, 'almost nothing changes: only the very top is turned down'],
  ],
  lowcut: [
    [35, 'almost nothing changes: only rumble under the music is turned down'],
    [80, 'the deepest sub is turned down, so there is less weight'],
    [250, 'the low end is cleared, which leaves room for the kick and bass'],
    [800, 'thinner: the body and the warmth are turned down'],
    [3000, 'small and tinny, like a phone speaker'],
    [Infinity, 'only the fizz and the air are left'],
  ],
};

/** What a low cut or high cut at `hz` does to a full sound, in a few words. */
export function cutEffect(kind: CutKind, hz: number): string {
  const list = EFFECTS[kind];
  return (list.find(([below]) => hz < below) ?? list[list.length - 1]!)[1];
}

const RESONANCE_EFFECT: Record<ResonanceWord, string> = {
  none: '',
  'a little': 'A little resonance adds a soft edge there.',
  some: 'Some resonance: a nasal peak there.',
  'a lot': 'A lot of resonance: the filter rings and whistles there.',
};

/** The line under the explorer: "High cut at 963 Hz: dark and muffled, like music through a wall." */
export function cutFilterSummary(filter: CutFilter): string {
  const res = RESONANCE_EFFECT[resonanceWord(filter.resonance)];
  return `${CUT_NAMES[filter.kind].name} at ${hzText(filter.hz)}: ${cutEffect(filter.kind, filter.hz)}.${res ? ` ${res}` : ''}`;
}

/** The whole graph in words, for screen readers. Every number comes from the filter maths. */
export function cutFilterSpoken(filter: CutFilter): string {
  const { name, alias } = CUT_NAMES[filter.kind];
  const high = filter.kind === 'highcut';
  const word = resonanceWord(filter.resonance);
  const at = hzSpoken(filter.hz);
  const octave = high ? filter.hz * 2 : filter.hz / 2;
  const parts = [
    `Graph of a ${name.toLowerCase()}, also called a ${alias} filter, at ${at} with ${word === 'none' ? 'no' : word} resonance, on a frequency axis from 20 hertz to 20 kilohertz.`,
    `Everything ${high ? 'below' : 'above'} ${at} passes at full level, and everything ${high ? 'above' : 'below'} it is turned down, further for every octave.`,
  ];
  if (octave >= 20 && octave <= 20000) {
    const db = Math.round(-cutFilterDb(filter, octave));
    parts.push(
      `One octave ${high ? 'above' : 'below'}, at ${hzSpoken(octave)}, it is ${db} dB quieter.`,
    );
  }
  const peak = cutFilterPeakDb(filter);
  parts.push(
    peak >= 0.5
      ? `At the cutoff the curve rises to a peak of about ${Math.round(peak)} dB before it falls.`
      : 'The corner at the cutoff is smooth, with no peak.',
  );
  const effect = cutEffect(filter.kind, filter.hz);
  parts.push(`${effect.charAt(0).toUpperCase()}${effect.slice(1)}.`);
  return parts.join(' ');
}

/* ------------------------------------------------------------------ unison */

/**
 * The tuning of each unison copy, in cents from the note: spaced evenly across `spread` cents and
 * centred, so the pitch you hear stays on the note. One voice is the note itself.
 */
export function unisonDetunes(voices: number, spread: number): number[] {
  const n = Math.max(1, Math.floor(voices));
  if (n === 1) return [0];
  return Array.from({ length: n }, (_, i) => (i / (n - 1) - 0.5) * spread);
}

/**
 * Where each copy sits between the speakers: -1 is hard left, 0 the centre, 1 hard right. The
 * copies are spaced evenly across `width` (0…1) of the stereo field.
 */
export function unisonPans(voices: number, width = 1): number[] {
  const n = Math.max(1, Math.floor(voices));
  if (n === 1) return [0];
  const w = clamp(width, 0, 1);
  return Array.from({ length: n }, (_, i) => ((i / (n - 1)) * 2 - 1) * w);
}

/** How many times faster a copy tuned `cents` away vibrates. */
export const centsRatio = (cents: number): number => Math.pow(2, cents / 1200);

/**
 * One copy's wave, -1…1, at `t` (0…1 across a drawing that shows `cycles` cycles of the note).
 * Every copy starts in step at t = 0; a detuned one then creeps ahead or falls behind.
 */
export const detunedSine = (t: number, cycles: number, cents: number): number =>
  Math.sin(2 * Math.PI * cycles * centsRatio(cents) * t);

/**
 * How many times a second two copies `cents` apart drift a whole cycle apart and line up again
 * on a note at `hz`. That slow pulse is the movement you hear in a detuned sound.
 */
export const beatsPerSecond = (hz: number, cents: number): number =>
  hz * Math.abs(centsRatio(cents) - 1);

/* ------------------------------------------------------------------ mono and poly */

/** One note in a clip, in sixteenth steps. */
export interface HeldNote {
  midi: number;
  start: number;
  length: number;
}

/** How many notes are sounding at a step. A note has ended on the step where it stops. */
export const soundingAt = (notes: readonly HeldNote[], step: number): number =>
  notes.filter((n) => n.start <= step && step < n.start + n.length).length;

/**
 * The most notes that sound together in a clip: the voices it needs before any release tails.
 * A note that starts on the step another one ends does not overlap it.
 */
export const mostNotesAtOnce = (notes: readonly HeldNote[]): number =>
  Math.max(0, ...notes.map((n) => soundingAt(notes, n.start)));

/**
 * Voices a held part needs when each chord is still fading as the next one starts: the notes of
 * both chords at once.
 */
export const voicesWithTails = (notesPerChord: number): number => Math.max(0, notesPerChord) * 2;
