/**
 * @file src/content/eq.ts
 * @author Asifur Rahman
 * @description Data for the drawings in the "EQ in depth" note: what each frequency band sounds
 * like, where each part of a track sits, six worked EQ settings and a map of EQ Eight's controls.
 *
 * Frequencies are conventions, not laws: every figure here is a range or a starting point to
 * adjust by ear. The band names and edges are the Synths page's (`FREQ_BANDS`), so the site has
 * one frequency map. EQ Eight's control names were checked against the Live 12 manual, "Live
 * Audio Effect Reference", and its pictures of the device.
 */

import type { EqBand, EqType, SpectrumModel } from '@/theory/eq';
import { FREQ_BANDS } from './synths';

/** 55 → "55 Hz", 3500 → "3.5 kHz". */
export function formatHz(hz: number): string {
  return hz >= 1000 ? `${+(hz / 1000).toFixed(2)} kHz` : `${hz} Hz`;
}

/** 3500 → "3.5k", for axes and tight labels. */
export const shortHz = (hz: number): string =>
  hz >= 1000 ? `${+(hz / 1000).toFixed(2)}k` : `${hz}`;

/** "+2.5 dB", "−4 dB", with a real minus sign. */
export function formatDb(db: number): string {
  return `${db > 0 ? '+' : db < 0 ? '−' : ''}${Math.abs(db)} dB`;
}

/** EQ Eight's filter types, as this note names them. EQ Eight calls a bell "Peak". */
export const EQ_TYPE_NAMES: Record<EqType, string> = {
  lowcut48: 'Low cut 48',
  lowcut12: 'Low cut 12',
  lowshelf: 'Low shelf',
  bell: 'Bell',
  notch: 'Notch',
  highshelf: 'High shelf',
  highcut12: 'High cut 12',
  highcut48: 'High cut 48',
};

/** The filter types in the order EQ Eight's chooser lists them, top to bottom, with a use for each. */
export const EQ_TYPE_CHOOSER: readonly { type: EqType; use: string; steep?: boolean }[] = [
  { type: 'lowcut48', use: 'Removes everything below, sharply.', steep: true },
  { type: 'lowcut12', use: 'Removes everything below, gently.' },
  { type: 'lowshelf', use: 'Turns everything below up or down.' },
  { type: 'bell', use: 'Boosts or cuts one area. Q sets the width.' },
  { type: 'notch', use: 'Cuts one narrow spot completely.' },
  { type: 'highshelf', use: 'Turns everything above up or down.' },
  { type: 'highcut12', use: 'Removes everything above, gently.' },
  { type: 'highcut48', use: 'Removes everything above, sharply.', steep: true },
];

/**
 * The bands as a new EQ Eight shows them: four on (a low shelf, two bells, a high shelf) and
 * four waiting, switched off. Seen on the device in Live 12.
 */
export const EQ_EIGHT_DEFAULT: readonly { type: EqType; on: boolean }[] = [
  { type: 'lowshelf', on: true },
  { type: 'bell', on: true },
  { type: 'bell', on: true },
  { type: 'highshelf', on: true },
  { type: 'bell', on: false },
  { type: 'bell', on: false },
  { type: 'bell', on: false },
  { type: 'highcut12', on: false },
];

/* ------------------------------------------------------------------ the seven bands */

export interface BandGuide {
  name: string;
  /** Band edges in hertz, copied from `FREQ_BANDS`. */
  lo: number;
  hi: number;
  color: string;
  /** What lives there. */
  lives: string;
  tooMuch: string;
  tooLittle: string;
}

const BAND_TEXT: Record<string, Pick<BandGuide, 'lives' | 'tooMuch' | 'tooLittle'>> = {
  Sub: {
    lives: 'the bottom of the kick and the lowest bass notes; felt more than heard',
    tooMuch: 'boomy, and it eats headroom',
    tooLittle: 'no weight on a big system',
  },
  Bass: {
    lives: 'the punch of the kick, the bass notes, the body of a snare',
    tooMuch: 'thick and woolly; kick and bass blur',
    tooLittle: 'thin, no punch',
  },
  'Low mids': {
    lives: 'the warmth and body of chords, pads and voices',
    tooMuch: 'muddy and boxy',
    tooLittle: 'hollow and cold',
  },
  Mids: {
    lives: 'the notes of most instruments and voices; what a phone speaker plays',
    tooMuch: 'honky and nasal, like a telephone',
    tooLittle: 'scooped; parts vanish on small speakers',
  },
  'Upper mids': {
    lives: 'bite: the click of a kick, the crack of a snare, consonants',
    tooMuch: 'harsh and tiring',
    tooLittle: 'dull; parts sit behind the mix',
  },
  Presence: {
    lives: 'clarity and edge: how close a vocal, clap or hat sounds',
    tooMuch: 'sharp and edgy',
    tooLittle: 'distant, behind a curtain',
  },
  Air: {
    lives: 'hats, cymbals, breath, S sounds at the bottom, sparkle above 10 kHz',
    tooMuch: 'hissy and brittle; piercing S sounds',
    tooLittle: 'closed in and dull',
  },
};

export const BAND_GUIDE: readonly BandGuide[] = FREQ_BANDS.map((b) => ({
  name: b.name,
  lo: b.lo,
  hi: b.hi,
  color: b.color,
  ...BAND_TEXT[b.name]!,
}));

/* ------------------------------------------------------------------ where each part sits */

export type Range = readonly [lo: number, hi: number];

export const PART_GROUPS = ['Drums', 'Bass', 'Music', 'Voice', 'FX and space'] as const;
export type PartGroup = (typeof PART_GROUPS)[number];

export const PART_GROUP_COLORS: Record<PartGroup, string> = {
  Drums: 'var(--color-amber)',
  Bass: 'var(--color-orange)',
  Music: 'var(--color-violet)',
  Voice: 'var(--color-pink)',
  'FX and space': 'var(--color-blue)',
};

export interface PartRange {
  name: string;
  group: PartGroup;
  /** Everything the part reaches, faintly. */
  span: Range;
  /** Its fundamental: the note itself, or the main body of a sound with no clear note. */
  fundamental: Range;
  /** The range that carries its character. */
  character: Range;
  /** What the character range sounds like. */
  characterIs: string;
}

const part = (
  name: string,
  group: PartGroup,
  span: Range,
  fundamental: Range,
  character: Range,
  characterIs: string,
): PartRange => ({ name, group, span, fundamental, character, characterIs });

export const PART_RANGES: readonly PartRange[] = [
  part('Kick', 'Drums', [30, 8000], [45, 70], [2000, 5000], 'the click'),
  part('Snare', 'Drums', [120, 10000], [150, 250], [2000, 5000], 'the crack'),
  part('Clap', 'Drums', [300, 12000], [800, 1500], [2000, 6000], 'the snap'),
  part('Closed hat', 'Drums', [3000, 18000], [6000, 10000], [10000, 16000], 'the sizzle'),
  part('Open hat', 'Drums', [2500, 18000], [5000, 9000], [9000, 15000], 'the wash'),
  part(
    'Shaker, percussion',
    'Drums',
    [200, 15000],
    [200, 1000],
    [3000, 9000],
    'the slap and the grain',
  ),
  part('Sub bass', 'Bass', [30, 200], [35, 80], [80, 160], 'its first overtone'),
  part('Mid bass', 'Bass', [60, 5000], [80, 250], [700, 2500], 'the growl'),
  part('Pad', 'Music', [100, 12000], [130, 520], [1500, 6000], 'the brightness'),
  part('Chords, stabs', 'Music', [150, 10000], [200, 800], [1000, 4000], 'the bite'),
  part('Lead', 'Music', [250, 12000], [250, 1000], [2000, 5000], 'the edge'),
  part('Pluck', 'Music', [200, 14000], [200, 1000], [2000, 8000], 'the attack'),
  part('Vocal', 'Voice', [80, 16000], [100, 500], [2000, 5000], 'the words'),
  part('Speech sample', 'Voice', [80, 12000], [85, 255], [1000, 4000], 'the consonants'),
  part('FX, risers', 'FX and space', [150, 18000], [500, 4000], [4000, 15000], 'the hiss'),
  part('Reverb return', 'FX and space', [300, 8000], [400, 2000], [2000, 7000], 'the shimmer'),
];

export interface Collision {
  tag: string;
  range: Range;
  who: string;
  fix: string;
}

/** Where parts stack up, and the usual way out. */
export const COLLISIONS: readonly Collision[] = [
  {
    tag: 'A',
    range: [40, 100],
    who: 'Kick and sub bass',
    fix: 'one of them owns it; sidechain the other',
  },
  {
    tag: 'B',
    range: [200, 500],
    who: 'Bass, chords, pad, snare and vocal body',
    fix: 'the mud zone: high-pass and trim all but one',
  },
  {
    tag: 'C',
    range: [2000, 5000],
    who: 'Vocal, lead, chords, snare crack and kick click',
    fix: 'dip the backing parts where the lead part speaks',
  },
  {
    tag: 'D',
    range: [7000, 12000],
    who: 'Hats, shaker, S sounds and risers',
    fix: 'one bright part at a time; shelve the others down',
  },
];

/* ------------------------------------------------------------------ worked examples */

export interface ExampleBand extends EqBand {
  /** What the band is for, in a few words. */
  job: string;
}

export interface EqExample {
  id: 'kick' | 'bass' | 'vocal' | 'hats' | 'pad' | 'main';
  name: string;
  color: string;
  /** What the faint spectrum behind the curve shows. */
  spectrumIs: string;
  spectrum: SpectrumModel;
  bands: readonly ExampleBand[];
  /** The line under the figure. */
  note: string;
}

const Q = 0.71;

export const EQ_EXAMPLES: readonly EqExample[] = [
  {
    id: 'kick',
    name: 'Kick',
    color: 'var(--color-amber)',
    spectrumIs:
      'a house kick: a thump at about 55 Hz, a boxy shoulder near 300 Hz, a click near 3.5 kHz',
    spectrum: {
      humps: [
        { f: 24, width: 0.9, db: -40 },
        { f: 55, width: 0.8, db: -8 },
        { f: 130, width: 1.4, db: -26 },
        { f: 300, width: 1.1, db: -27 },
        { f: 3500, width: 1.9, db: -36 },
      ],
      floor: -80,
    },
    bands: [
      { type: 'lowcut12', freq: 30, q: Q, job: 'rumble under the kick' },
      { type: 'bell', freq: 60, gain: 2.5, q: 1, job: 'weight' },
      { type: 'bell', freq: 300, gain: -4, q: 1.4, job: 'the boxy part' },
      { type: 'bell', freq: 3500, gain: 3, q: 1, job: 'the click' },
    ],
    note: 'The cut at 300 Hz does more than either boost: it leaves the thump and the click standing on their own.',
  },
  {
    id: 'bass',
    name: 'Bass',
    color: 'var(--color-green)',
    spectrumIs:
      'a bass note at 55 Hz with its harmonics above it, thick around 250 Hz and fizzy at the top',
    spectrum: {
      notes: [{ f0: 55, db: -10, tilt: 4.5, upTo: 9000 }],
      humps: [
        { f: 23, width: 0.8, db: -42 },
        { f: 250, width: 1.2, db: -24 },
        { f: 7000, width: 1.6, db: -44 },
      ],
      floor: -82,
    },
    bands: [
      { type: 'lowcut12', freq: 30, q: Q, job: 'below the lowest note' },
      { type: 'bell', freq: 250, gain: -3, q: 1.2, job: 'mud' },
      { type: 'bell', freq: 800, gain: 2, q: 0.8, job: 'the notes, on a phone' },
      { type: 'highshelf', freq: 6000, gain: -4, q: Q, job: 'fizz' },
    ],
    note: 'Nothing here touches 40 to 100 Hz. Kick against bass is settled by the notes you pick and by sidechain, before EQ.',
  },
  {
    id: 'vocal',
    name: 'Vocal',
    color: 'var(--color-pink)',
    spectrumIs:
      'a sung note at 220 Hz with its harmonics, mic rumble below it, a boxy build-up near 300 Hz and one harsh ring near 2.8 kHz',
    spectrum: {
      notes: [{ f0: 220, db: -14, tilt: 5, upTo: 12000 }],
      humps: [
        { f: 50, width: 1.6, db: -38 },
        { f: 300, width: 0.9, db: -20 },
        { f: 2800, width: 0.22, db: -22 },
        { f: 7000, width: 1.4, db: -40 },
      ],
      floor: -80,
    },
    bands: [
      { type: 'lowcut12', freq: 90, q: Q, job: 'rumble and pops' },
      { type: 'bell', freq: 300, gain: -3, q: 1.2, job: 'the boxy, close-mic sound' },
      { type: 'bell', freq: 2800, gain: -4, q: 6, job: 'one harsh ring' },
      { type: 'bell', freq: 4500, gain: 2.5, q: 0.8, job: 'presence: the words' },
      { type: 'highshelf', freq: 11000, gain: 3, q: Q, job: 'air' },
    ],
    note: 'Band 3 is the one you find by sweeping. Yours will be at a different frequency, or not there at all.',
  },
  {
    id: 'hats',
    name: 'Hats',
    color: 'var(--color-yellow)',
    spectrumIs:
      'closed hats: noise that starts with a hard edge near 4 kHz and is loudest around 9 kHz, plus a little low spill that does nothing useful',
    spectrum: {
      humps: [
        { f: 350, width: 2.4, db: -48 },
        { f: 4000, width: 0.35, db: -16 },
        { f: 9000, width: 1, db: -14 },
        { f: 13000, width: 1.1, db: -18 },
      ],
      floor: -84,
      rough: 2.4,
    },
    bands: [
      { type: 'lowcut48', freq: 500, q: Q, job: 'everything under the hat' },
      { type: 'bell', freq: 4000, gain: -2.5, q: 1.5, job: 'the harsh edge' },
      { type: 'highshelf', freq: 10000, gain: 2, q: Q, job: 'sparkle' },
    ],
    note: 'A 48 dB cut is fine here: a hat has nothing down there to protect, so the steep slope costs nothing you can hear.',
  },
  {
    id: 'pad',
    name: 'Pad',
    color: 'var(--color-violet)',
    spectrumIs:
      'a held four-note chord: a forest of harmonics from 130 Hz up, thickest where the notes stack around 350 Hz',
    spectrum: {
      notes: [
        { f0: 130.8, db: -20, tilt: 6, upTo: 14000 },
        { f0: 164.8, db: -21, tilt: 6, upTo: 14000 },
        { f0: 196, db: -20, tilt: 6, upTo: 14000 },
        { f0: 246.9, db: -22, tilt: 6, upTo: 14000 },
      ],
      humps: [
        { f: 70, width: 1.4, db: -44 },
        { f: 350, width: 1.2, db: -24 },
      ],
      floor: -82,
    },
    bands: [
      { type: 'lowcut12', freq: 180, q: Q, job: 'the lows the bass needs' },
      { type: 'bell', freq: 350, gain: -3, q: 1, job: 'mud where notes stack' },
      { type: 'bell', freq: 3000, gain: -2.5, q: 0.7, job: 'room for the vocal or lead' },
      { type: 'highcut12', freq: 10000, q: Q, job: 'darker, so it sits behind' },
    ],
    note: 'A pad is a supporting part, so every band here takes something away. It gets quieter and the mix gets clearer.',
  },
  {
    id: 'main',
    name: 'Main track',
    color: 'var(--color-ink)',
    spectrumIs:
      'a whole mix: loudest in the lows and sloping gently down towards the highs, with no single peak',
    spectrum: {
      humps: [
        { f: 22, width: 0.9, db: -34 },
        { f: 55, width: 1, db: -10 },
        { f: 120, width: 1.6, db: -14 },
        { f: 300, width: 2, db: -18 },
        { f: 1000, width: 2.6, db: -22 },
        { f: 3500, width: 2.6, db: -27 },
        { f: 9000, width: 2.2, db: -33 },
        { f: 16000, width: 1, db: -44 },
      ],
      floor: -82,
      rough: 2.6,
    },
    bands: [
      { type: 'lowcut12', freq: 25, q: Q, job: 'what no speaker plays' },
      { type: 'bell', freq: 250, gain: -1, q: 0.6, job: 'a touch less mud' },
      { type: 'highshelf', freq: 10000, gain: 1.5, q: Q, job: 'a little air' },
    ],
    note: 'Gentle polish means 1 or 2 dB with a wide Q. If the Main track needs more than that, go back and fix it in the mix.',
  },
];

/** The settings in the "Reading the display" drawing: every kind of move in one curve. */
export const DISPLAY_EXAMPLE: {
  spectrumIs: string;
  spectrum: SpectrumModel;
  bands: readonly ExampleBand[];
} = {
  spectrumIs: 'a synth chord: three notes and their harmonics',
  spectrum: {
    notes: [
      { f0: 110, db: -16, tilt: 5, upTo: 15000 },
      { f0: 164.8, db: -18, tilt: 5, upTo: 15000 },
      { f0: 220, db: -17, tilt: 5, upTo: 15000 },
    ],
    humps: [
      { f: 45, width: 1.4, db: -42 },
      { f: 280, width: 1.2, db: -24 },
    ],
    floor: -82,
  },
  bands: [
    { type: 'lowcut12', freq: 100, q: Q, job: 'a filter: no gain, only a slope' },
    { type: 'bell', freq: 280, gain: -4, q: 1.2, job: 'a medium cut' },
    { type: 'bell', freq: 2200, gain: 4, q: 0.6, job: 'a wide boost' },
    { type: 'bell', freq: 3200, gain: -6, q: 8, job: 'a narrow cut inside it' },
    { type: 'highshelf', freq: 9000, gain: 3, q: Q, job: 'a shelf' },
  ],
};

/* ------------------------------------------------------------------ Q and slope */

export const Q_DEMO = {
  freq: 1000,
  gain: 9,
  qs: [
    { q: 0.5, color: 'var(--color-green)' },
    { q: 1.4, color: 'var(--color-amber)' },
    { q: 8, color: 'var(--color-pink)' },
  ],
} as const;

export const SLOPE_DEMO = {
  freq: 200,
  slopes: [
    { type: 'lowcut12', name: '12 dB per octave', color: 'var(--color-blue)' },
    { type: 'lowcut48', name: '48 dB per octave', color: 'var(--color-orange)' },
  ],
} as const;

export const RESONANCE_DEMO = {
  freq: 200,
  qs: [
    { q: 0.71, color: 'var(--color-blue)' },
    { q: 2, color: 'var(--color-amber)' },
    { q: 5, color: 'var(--color-pink)' },
  ],
} as const;

/* ------------------------------------------------------------------ EQ Eight's parts */

export interface EqEightPart {
  /** The number on the map, and the step in the note's list. */
  n: number;
  /** The name on the device, or what the part is where the device shows only an icon. */
  name: string;
  does: string;
  when: string;
}

export const EQ_EIGHT_PARTS: readonly EqEightPart[] = [
  {
    n: 1,
    name: 'Bands 1 to 8',
    does: 'Eight filters, each with its own on and off switch.',
    when: 'Switch one on for each job. Switch off the ones you are not using.',
  },
  {
    n: 2,
    name: 'Filter type',
    does: 'The chooser above each switch sets the band’s shape.',
    when: 'Pick the shape first, before you touch a dial.',
  },
  {
    n: 3,
    name: 'Freq, Gain, Q',
    does: 'The three dials for the band you last clicked.',
    when: 'For exact values. Type a number under a dial.',
  },
  {
    n: 4,
    name: 'Filter dots',
    does: 'One numbered dot per band, on the display. Drag it.',
    when: 'For fast moves by ear: across is frequency, up is gain.',
  },
  {
    n: 5,
    name: 'Analyze',
    does: 'Shows the spectrum of the sound leaving EQ Eight, behind the curve.',
    when: 'On to find a peak. Off to trust your ears.',
  },
  {
    n: 6,
    name: 'Audition',
    does: 'The headphone switch. Hold a dot to hear only that band.',
    when: 'To check what a band is working on before you cut or boost.',
  },
  {
    n: 7,
    name: 'Mode',
    does: 'Stereo, L/R or M/S: one curve, or two separate ones.',
    when: 'Stay on Stereo until you need the sides or one channel alone.',
  },
  {
    n: 8,
    name: 'Edit',
    does: 'In L/R and M/S, picks which of the two curves you are changing.',
    when: 'Check it before each move in those modes.',
  },
  {
    n: 9,
    name: 'Adapt. Q',
    does: 'Raises the Q as a boost or cut gets bigger.',
    when: 'On for a smoother level as you move a band.',
  },
  {
    n: 10,
    name: 'Scale',
    does: 'Turns every boost and cut up or down together.',
    when: 'To ask whether half the EQ would do.',
  },
  {
    n: 11,
    name: 'Gain',
    does: 'The level leaving EQ Eight.',
    when: 'To match the level with the device off, so you compare tone and not loudness.',
  },
  {
    n: 12,
    name: 'Title bar',
    does: 'A button moves the display to Live’s main window. The context menu has Oversampling.',
    when: 'Big display for fine work. Oversampling for moves near the top of the range.',
  },
];
