/**
 * @file src/content/eq.ts
 * @author Asifur Rahman
 * @description Data for the drawings in the "EQ in depth" note: what each frequency band sounds
 * like, where each part of a track sits, an eight-band display to read, six worked EQ settings
 * (with the reason for every band) and a map of EQ Eight's controls.
 *
 * Frequencies are conventions, not laws: every figure here is a range or a starting point to
 * adjust by ear. The band names and edges are the Synths page's (`FREQ_BANDS`), so the site has
 * one frequency map. EQ Eight's control names were checked against the Live 12 manual, "Live
 * Audio Effect Reference", and its pictures of the device.
 */

import { formatHz, type EqBand, type EqType, type SpectrumModel } from '@/theory/eq';
import { FREQ_BANDS } from './synths';

// The formatters and the type names live with the filter maths, so the drawings that run in the
// browser can use them without loading this file's data. They are re-exported for everyone else.
export { EQ_TYPE_NAMES, formatDb, formatHz, shortHz } from '@/theory/eq';

/**
 * The filter types in the order EQ Eight's chooser lists them, top to bottom: what each does, and
 * when to reach for it.
 */
export const EQ_TYPE_CHOOSER: readonly {
  type: EqType;
  use: string;
  when: string;
  steep?: boolean;
}[] = [
  {
    type: 'lowcut48',
    use: 'Removes everything below, sharply.',
    when: 'A wall: hats and FX with nothing useful below, or a telephone effect.',
    steep: true,
  },
  {
    type: 'lowcut12',
    use: 'Removes everything below, gently.',
    when: 'The everyday high-pass. Clears rumble.',
  },
  {
    type: 'lowshelf',
    use: 'Turns everything below up or down.',
    when: 'Weight, with no peak.',
  },
  {
    type: 'bell',
    use: 'Boosts or cuts one area. Q sets the width.',
    when: 'Wide for tone, narrow for one problem.',
  },
  {
    type: 'notch',
    use: 'Cuts one narrow spot completely.',
    when: 'Mains hum, or one whistle that never moves.',
  },
  {
    type: 'highshelf',
    use: 'Turns everything above up or down.',
    when: 'Air, or a darker sound.',
  },
  {
    type: 'highcut12',
    use: 'Removes everything above, gently.',
    when: 'A gentle low-pass: darkens a sound and pushes it back.',
  },
  {
    type: 'highcut48',
    use: 'Removes everything above, sharply.',
    when: 'An effect more than a mix move.',
    steep: true,
  },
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
    lives:
      'bite: the click of a kick, the crack of a snare, consonants; your ears are most sensitive here',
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
  /** What the band is for, in a few words: the label on its row and beside its dot. */
  job: string;
  /** The reason for the setting, in full. Shown when the band is picked. */
  why: string;
  /** The sentence inside `why` to remember. It is drawn highlighted. */
  hl?: string;
  /** Starts switched off, like the spare bands of a real EQ Eight. */
  off?: boolean;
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
      {
        type: 'lowcut12',
        freq: 30,
        q: Q,
        job: 'rumble under the kick',
        why: 'Removes the rumble under the kick. You cannot hear it, and it eats headroom. Leave this band off if the sample is already clean.',
      },
      {
        type: 'bell',
        freq: 60,
        gain: 2.5,
        q: 1,
        job: 'weight',
        why: 'Weight, right on the thump. Only if the kick feels thin: a better sample beats a boost.',
      },
      {
        type: 'bell',
        freq: 300,
        gain: -4,
        q: 1.4,
        job: 'the boxy part',
        why: 'The boxy, cardboard part. This cut is what makes a kick sound tight.',
        hl: 'This cut is what makes a kick sound tight.',
      },
      {
        type: 'bell',
        freq: 3500,
        gain: 3,
        q: 1,
        job: 'the click',
        why: 'The click, so the kick reads on small speakers.',
      },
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
      {
        type: 'lowcut12',
        freq: 30,
        q: Q,
        job: 'below the lowest note',
        why: 'Everything below the lowest note. Find that note first, and keep the cut under it.',
      },
      {
        type: 'bell',
        freq: 250,
        gain: -3,
        q: 1.2,
        job: 'mud',
        why: 'A little mud, so the bass does not cloud the chords.',
      },
      {
        type: 'bell',
        freq: 800,
        gain: 2,
        q: 0.8,
        job: 'the notes, on a phone',
        why: 'The harmonics that let you hear the notes on a phone. EQ can only turn up what is already in the sound. A pure sub has nothing there: add Saturator before the EQ.',
        hl: 'EQ can only turn up what is already in the sound.',
      },
      {
        type: 'highshelf',
        freq: 6000,
        gain: -4,
        q: Q,
        job: 'fizz',
        why: 'Fizz that the hats need more than the bass does.',
      },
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
      {
        type: 'lowcut12',
        freq: 90,
        q: Q,
        job: 'rumble and pops',
        why: 'Rumble, stand thumps and pops. Raise it until the voice starts to thin, then back off.',
      },
      {
        type: 'bell',
        freq: 300,
        gain: -3,
        q: 1.2,
        job: 'the boxy, close-mic sound',
        why: 'The boxy, close-to-the-mic sound.',
      },
      {
        type: 'bell',
        freq: 2800,
        gain: -4,
        q: 6,
        job: 'one harsh ring',
        why: 'One harsh ring, found with a sweep or with Audition. Yours will be at a different frequency. If nothing rings, leave this band off.',
        hl: 'Yours will be at a different frequency.',
      },
      {
        type: 'bell',
        freq: 4500,
        gain: 2.5,
        q: 0.8,
        job: 'presence: the words',
        why: 'Presence, so the words are clear.',
      },
      {
        type: 'highshelf',
        freq: 11000,
        gain: 3,
        q: Q,
        job: 'air',
        why: 'Air. If the S sounds turn sharp, back this off first.',
      },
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
      {
        type: 'lowcut48',
        freq: 500,
        q: Q,
        job: 'everything under the hat',
        why: 'Everything under the hat: kick spill, hum, room. A steep cut is safe where the sound has nothing to lose.',
        hl: 'A steep cut is safe where the sound has nothing to lose.',
      },
      {
        type: 'bell',
        freq: 4000,
        gain: -2.5,
        q: 1.5,
        job: 'the harsh edge',
        why: 'The harsh edge, if the hats are tiring.',
      },
      {
        type: 'highshelf',
        freq: 10000,
        gain: 2,
        q: Q,
        job: 'sparkle',
        why: 'Sparkle. Keep it small: hats are bright already.',
      },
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
      {
        type: 'lowcut12',
        freq: 180,
        q: Q,
        job: 'the lows the bass needs',
        why: 'Leaves the low end to the kick and bass.',
      },
      {
        type: 'bell',
        freq: 350,
        gain: -3,
        q: 1,
        job: 'mud where notes stack',
        why: 'The mud where the notes of the chord stack.',
      },
      {
        type: 'bell',
        freq: 3000,
        gain: -2.5,
        q: 0.7,
        job: 'room for the vocal or lead',
        why: 'A wide dip where the vocal or lead speaks. A pad is carved to fit around the lead part.',
        hl: 'A pad is carved to fit around the lead part.',
      },
      {
        type: 'highcut12',
        freq: 10000,
        q: Q,
        job: 'darker, so it sits behind',
        why: 'Darker, so it sits behind.',
      },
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
      {
        type: 'lowcut12',
        freq: 25,
        q: Q,
        job: 'what no speaker plays',
        why: 'What no speaker plays. It only uses up headroom.',
      },
      {
        type: 'bell',
        freq: 250,
        gain: -1,
        q: 0.6,
        job: 'a touch less mud',
        why: 'A touch less mud, very wide.',
      },
      {
        type: 'highshelf',
        freq: 10000,
        gain: 1.5,
        q: Q,
        job: 'a little air',
        why: 'A little air. On the Main track, 1 or 2 dB is the limit. If it needs more, fix it in the mix.',
        hl: 'On the Main track, 1 or 2 dB is the limit.',
      },
    ],
    note: 'Gentle polish means 1 or 2 dB with a wide Q. If the Main track needs more than that, go back and fix it in the mix.',
  },
];

/**
 * The settings in the "Reading the display" drawing: all eight bands of an EQ Eight, with every
 * kind of move in one curve. Two bands are switched off, as spare bands usually are, and band 6
 * sits inside band 5 so the drawing can show that bands add.
 */
export const DISPLAY_EXAMPLE: {
  spectrumIs: string;
  spectrum: SpectrumModel;
  bands: readonly ExampleBand[];
  /** The wide band and the narrow band inside it, as positions in `bands`. */
  overlap: { wide: number; narrow: number };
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
    {
      type: 'lowcut12',
      freq: 80,
      q: Q,
      job: 'a filter: no gain, only a slope',
      why: 'Clears the rumble under the lowest note. A low cut has no gain: it only removes.',
    },
    {
      type: 'lowshelf',
      freq: 160,
      gain: -2,
      q: Q,
      off: true,
      job: 'a shelf, waiting',
      why: 'A little less weight, for when the bass needs more room. Off, it changes nothing: switch it on and compare.',
    },
    {
      type: 'bell',
      freq: 280,
      gain: -4,
      q: 1.2,
      job: 'a medium cut',
      why: 'Mud, where the three notes of the chord stack up.',
    },
    {
      type: 'bell',
      freq: 700,
      gain: -2,
      q: 1.4,
      job: 'a small cut',
      why: 'A touch of honk in the mids.',
    },
    {
      type: 'bell',
      freq: 2200,
      gain: 4,
      q: 0.6,
      job: 'a wide boost',
      why: 'Bite, so the chord reads on small speakers. Wide, so it still sounds like the same synth.',
    },
    {
      type: 'bell',
      freq: 3200,
      gain: -6,
      q: 8,
      job: 'a narrow cut inside it',
      why: 'One harsh ring. It sits inside the wide boost, so the two add: the curve here is not this band\u2019s own gain.',
    },
    {
      type: 'highshelf',
      freq: 9000,
      gain: 3,
      q: Q,
      job: 'a shelf',
      why: 'Air: everything above it gets the same lift.',
    },
    {
      type: 'highcut12',
      freq: 14000,
      q: Q,
      off: true,
      job: 'a filter, waiting',
      why: 'Would roll off the very top. Off, so the shelf keeps its air: switch it on and watch the top fall away.',
    },
  ],
  overlap: { wide: 4, narrow: 5 },
};

/** The middle of a log axis from 20 Hz to 20 kHz, rounded the way the note says it. */
export const AXIS_MIDDLE_HZ = Math.round(Math.sqrt(20 * 20000) / 10) * 10;

/**
 * The lettered marks on the "Reading the display" drawing: how to read each part of an EQ
 * display. Letters, because the numbers belong to the bands.
 */
export const DISPLAY_MARKS: readonly { tag: string; name: string; text: string }[] = [
  {
    tag: 'A',
    name: 'Across is frequency,',
    text: `on a log scale: every octave gets the same width. 100 to 200 Hz takes as much room as 5 to 10 kHz, so the middle is about ${formatHz(AXIS_MIDDLE_HZ)}, not 10 kHz.`,
  },
  {
    tag: 'B',
    name: 'Up is gain.',
    text: 'The middle line is 0 dB: no change. Above it is a boost, below it a cut.',
  },
  {
    tag: 'C',
    name: 'Each dot is one band.',
    text: 'It sits on its own band’s curve. In EQ Eight you drag it: sideways for frequency, up or down for gain.',
  },
  {
    tag: 'D',
    name: 'The strong line is what you hear:',
    text: 'every band that is on, added together. A dashed line is one band alone.',
  },
  {
    tag: 'E',
    name: 'The shape behind is the spectrum:',
    text: 'how loud the sound is at each frequency. Grey is the sound going in; the thin line is the sound coming out.',
  },
];

/* ------------------------------------------------------------------ Q and slope */

export const Q_DEMO = {
  freq: 1000,
  gain: 9,
  qs: [
    { q: 0.7, color: 'var(--color-green)' },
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
