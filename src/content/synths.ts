/**
 * @file src/content/synths.ts
 * @author Asifur Rahman
 * @description Copy and data for the Synths page, from reference/prototype/Synth.dc.html.
 */

import type { FilterKind, LfoTarget, SynthParams, Wave } from '@/theory/synth';
import { scaleNoteNames } from '@/theory/notes';

export interface SynthPreset {
  name: string;
  params: SynthParams;
  /**
   * The keys its button plays, as MIDI numbers before the preset's octave shift (MIDI 60 is C3,
   * as in Live).
   * Left out, it plays PREVIEW_MIDI.
   */
  preview?: readonly number[];
}

/**
 * Every preset names every control, so choosing one fully defines the sound,
 * whatever was set before.
 */
export const SYNTH_PRESETS: readonly SynthPreset[] = [
  {
    name: 'Pluck',
    // The envelope opens the filter on each note and lets it fall: that is the pluck.
    params: {
      wave: 'sawtooth',
      ft: 'lowpass',
      cut: 40,
      res: 5,
      a: 0,
      d: 28,
      s: 0,
      r: 26,
      lfo: 'off',
      rate: 38,
      depth: 50,
      oct: 0,
      detune: 0,
      sub: 0,
      fenv: 45,
      ktrack: 50,
      shape: 'sine',
      sync: false,
      div: 3,
    },
  },
  {
    name: 'Pad',
    // Two detuned saws for width, and a slow triangle on the filter, one cycle every two bars.
    params: {
      wave: 'sawtooth',
      ft: 'lowpass',
      cut: 46,
      res: 2,
      a: 62,
      d: 50,
      s: 80,
      r: 75,
      lfo: 'filter',
      rate: 4,
      depth: 35,
      oct: 0,
      detune: 16,
      sub: 0,
      fenv: 0,
      ktrack: 30,
      shape: 'triangle',
      sync: false,
      div: 0,
    },
  },
  {
    name: 'Bass',
    // A sine an octave below gives the square its weight.
    params: {
      wave: 'square',
      ft: 'lowpass',
      cut: 38,
      res: 4,
      a: 0,
      d: 30,
      s: 65,
      r: 18,
      lfo: 'off',
      rate: 38,
      depth: 50,
      oct: -1,
      detune: 0,
      sub: 45,
      fenv: 15,
      ktrack: 0,
      shape: 'sine',
      sync: false,
      div: 3,
    },
  },
  {
    name: 'Lead',
    // A little detune to thicken it, and key tracking so the top notes stay bright.
    params: {
      wave: 'sawtooth',
      ft: 'lowpass',
      cut: 74,
      res: 7,
      a: 4,
      d: 30,
      s: 80,
      r: 28,
      lfo: 'pitch',
      rate: 45,
      depth: 22,
      oct: 0,
      detune: 10,
      sub: 0,
      fenv: 0,
      ktrack: 60,
      shape: 'sine',
      sync: false,
      div: 3,
    },
  },
  {
    name: 'Wobble bass',
    // The wobble is locked to the tempo: one sweep every eighth note.
    params: {
      wave: 'sawtooth',
      ft: 'lowpass',
      cut: 36,
      res: 11,
      a: 0,
      d: 30,
      s: 100,
      r: 22,
      lfo: 'filter',
      rate: 30,
      depth: 85,
      oct: -1,
      detune: 0,
      sub: 40,
      fenv: 0,
      ktrack: 0,
      shape: 'sine',
      sync: true,
      div: 3,
    },
  },
  {
    name: 'Soft keys',
    // A touch of filter envelope gives each note a soft edge.
    params: {
      wave: 'triangle',
      ft: 'lowpass',
      cut: 70,
      res: 0,
      a: 2,
      d: 45,
      s: 35,
      r: 40,
      lfo: 'vol',
      rate: 40,
      depth: 25,
      oct: 0,
      detune: 0,
      sub: 0,
      fenv: 20,
      ktrack: 40,
      shape: 'sine',
      sync: false,
      div: 3,
    },
  },
  {
    name: 'Sub bass',
    // Nothing but a sine, an octave down. No harmonics, so the filter has nothing to remove.
    params: {
      wave: 'sine',
      ft: 'lowpass',
      cut: 40,
      res: 0,
      a: 1,
      d: 30,
      s: 100,
      r: 14,
      lfo: 'off',
      rate: 38,
      depth: 50,
      oct: -1,
      detune: 0,
      sub: 0,
      fenv: 0,
      ktrack: 0,
      shape: 'sine',
      sync: false,
      div: 3,
    },
  },
  {
    name: 'Stab',
    // The pluck's envelope on three notes at once: C minor.
    params: {
      wave: 'sawtooth',
      ft: 'lowpass',
      cut: 44,
      res: 3,
      a: 0,
      d: 24,
      s: 0,
      r: 18,
      lfo: 'off',
      rate: 38,
      depth: 50,
      oct: 0,
      detune: 0,
      sub: 0,
      fenv: 40,
      ktrack: 30,
      shape: 'sine',
      sync: false,
      div: 3,
    },
    preview: [60, 63, 67],
  },
  {
    name: 'Riser',
    // The longest attack (about two seconds) on the volume and the filter together, then nothing.
    params: {
      wave: 'sawtooth',
      ft: 'lowpass',
      cut: 22,
      res: 9,
      a: 100,
      d: 4,
      s: 0,
      r: 6,
      lfo: 'off',
      rate: 38,
      depth: 50,
      oct: 0,
      detune: 24,
      sub: 0,
      fenv: 100,
      ktrack: 0,
      shape: 'sine',
      sync: false,
      div: 3,
    },
    preview: [60],
  },
  {
    name: 'Zap',
    // A resonant filter falling four octaves in a few hundredths of a second.
    params: {
      wave: 'sawtooth',
      ft: 'lowpass',
      cut: 18,
      res: 16,
      a: 0,
      d: 16,
      s: 0,
      r: 10,
      lfo: 'off',
      rate: 38,
      depth: 50,
      oct: 0,
      detune: 0,
      sub: 0,
      fenv: 100,
      ktrack: 0,
      shape: 'sine',
      sync: false,
      div: 3,
    },
  },
];

/** A preset by name. Throws on a name that does not exist, so a typo fails the tests. */
export function synthPreset(name: string): SynthPreset {
  const preset = SYNTH_PRESETS.find((p) => p.name === name);
  if (!preset) throw new Error(`No synth preset called "${name}"`);
  return preset;
}

/** The note presets and "Hear it" buttons play: MIDI 48, C2 in Live. */
export const PREVIEW_MIDI = 48;

/** `short` is what a narrow device panel shows; `label` stays the accessible name. */
export const WAVE_OPTIONS: readonly { value: Wave; label: string; short: string }[] = [
  { value: 'sine', label: 'Sine', short: 'Sine' },
  { value: 'triangle', label: 'Triangle', short: 'Tri' },
  { value: 'square', label: 'Square', short: 'Square' },
  { value: 'sawtooth', label: 'Saw', short: 'Saw' },
];

/** `label` is the accessible name; `short` is what the narrow switch shows beside "Octave". */
export const OCTAVE_OPTIONS: readonly { value: number; label: string; short: string }[] = [
  { value: -1, label: 'Octave down', short: '−1' },
  { value: 0, label: 'Normal', short: '0' },
  { value: 1, label: 'Octave up', short: '+1' },
];

/** `short` is Live's own abbreviation, for a narrow panel; `label` stays the accessible name. */
export const FILTER_OPTIONS: readonly { value: FilterKind; label: string; short: string }[] = [
  { value: 'lowpass', label: 'Low-pass', short: 'LP' },
  { value: 'highpass', label: 'High-pass', short: 'HP' },
  { value: 'bandpass', label: 'Band-pass', short: 'BP' },
];

export const LFO_OPTIONS: readonly { value: LfoTarget; label: string; short: string }[] = [
  { value: 'off', label: 'Off', short: 'Off' },
  { value: 'vol', label: 'Volume', short: 'Vol' },
  { value: 'pitch', label: 'Pitch', short: 'Pitch' },
  { value: 'filter', label: 'Filter', short: 'Filter' },
];

/** The LFO's shapes. The oscillator has buttons with the same names, so these say "LFO". */
export const LFO_SHAPE_OPTIONS: readonly {
  value: Wave;
  label: string;
  short: string;
  aria: string;
}[] = [
  { value: 'sine', label: 'Sine', short: 'Sine', aria: 'Sine LFO' },
  { value: 'triangle', label: 'Triangle', short: 'Tri', aria: 'Triangle LFO' },
  { value: 'square', label: 'Square', short: 'Square', aria: 'Square LFO' },
  { value: 'sawtooth', label: 'Saw', short: 'Saw', aria: 'Saw LFO' },
];

export const LFO_NOTES: Readonly<Record<LfoTarget, string>> = {
  off: 'Off. Pick a target to hear the LFO.',
  vol: 'LFO to volume is tremolo.',
  pitch: 'LFO to pitch is vibrato.',
  filter: 'LFO to filter cutoff is the wobble.',
};

/** Labels and one-line explanations for the synth's controls. */
export const SYNTH_CONTROL_COPY = {
  detune: 'DETUNE',
  sub: 'SUB',
  fenv: 'ENV AMOUNT',
  ktrack: 'KEY TRACK',
  shapeGroup: 'LFO shape',
  rateGroup: 'LFO rate',
  free: 'Free',
  freeLabel: 'Free rate, in hertz',
  sync: 'Sync',
  syncLabel: 'Sync rate to the tempo',
  oscNote:
    'Detune adds a second copy, slightly out of tune, for a thicker sound. Sub adds a sine one octave below.',
  filterNote:
    'Env amount opens the cutoff on each note: the pluck. Key track opens the filter as you play higher.',
  envNote:
    'This shapes the volume of each note. Turn up Env amount in the Filter and it shapes the cutoff too. Hold a key to hear the sustain.',
  syncOn: 'Sync is on: the rate is a note value at the tempo.',
  syncOff: 'Sync locks the rate to the tempo, as a note value.',
  tempoDown: 'Tempo down',
  tempoUp: 'Tempo up',
  wave: 'Wave',
  octave: 'Octave',
  filterType: 'Filter type',
  lfoTarget: 'LFO target',
  harmonics: 'Harmonics after the filter',
} as const;

/** One of the "Play it" keys: its note name, spelled for the key, and MIDI number. */
export interface PlayKey {
  name: string;
  midi: number;
}

/** How many "Play it" keys there are: a seven-note scale and the root an octave up. */
export const PLAY_KEY_COUNT = 8;
/** The lowest C the keys start from: C2 in Live. The root sits in the octave above it. */
const PLAY_KEYS_FROM = 48;

/**
 * The "Play it" keys for a key and scale: the scale's notes up from the root, then on into the
 * next octave until there are eight. A seven-note scale gives its seven notes and the root an
 * octave up; a pentatonic scale runs on to its 2nd, 3rd and 4th notes. The loops store which
 * key (0 to 7) each note plays, so they follow the key too.
 */
export function playKeys(root: number, intervals: readonly number[]): PlayKey[] {
  const names = scaleNoteNames(root, intervals);
  const from = PLAY_KEYS_FROM + (((root % 12) + 12) % 12);
  return Array.from({ length: PLAY_KEY_COUNT }, (_, i) => {
    const degree = i % intervals.length;
    const octave = Math.floor(i / intervals.length);
    return { name: names[degree]!, midi: from + intervals[degree]! + 12 * octave };
  });
}

/** One note of a synth loop: where it starts, which "Play it" key it plays, and its length. */
export interface SynthLoopNote {
  /** 16th step in the bar, 0 to 15. */
  step: number;
  /** Which "Play it" key, 0 to 7: a step of the scale, so the note follows the key. */
  key: number;
  /** Length in 16ths. */
  len: number;
}

export interface SynthLoop {
  name: string;
  /** What to listen for while it plays. */
  hint: string;
  notes: readonly SynthLoopNote[];
}

const ARP_KEYS = [0, 2, 4, 7, 4, 2, 0, 2, 4, 7, 4, 2, 0, 4, 7, 4];

/**
 * One-bar patterns for the "Play it" keys, so you can turn the knobs while the synth plays.
 * They are written in steps of the scale, so they play in whatever key the transport is in.
 */
export const SYNTH_LOOPS: readonly SynthLoop[] = [
  {
    name: 'Arp',
    hint: 'Sixteenth notes up and down the home chord of your key. Sweep the cutoff while it runs.',
    notes: ARP_KEYS.map((key, step) => ({ step, key, len: 1 })),
  },
  {
    name: 'Offbeat bass',
    hint: 'A note between every beat, like a house bass. Try it with the Bass preset.',
    notes: [2, 6, 10, 14].map((step) => ({ step, key: 0, len: 2 })),
  },
  {
    name: 'Melody',
    hint: 'A short hook with gaps. Listen to how the decay and release fill them.',
    notes: [
      { step: 0, key: 4, len: 3 },
      { step: 3, key: 7, len: 3 },
      { step: 6, key: 6, len: 2 },
      { step: 8, key: 4, len: 2 },
      { step: 10, key: 2, len: 2 },
      { step: 12, key: 3, len: 2 },
      { step: 14, key: 4, len: 2 },
    ],
  },
  {
    name: 'Long note',
    hint: 'One note held for most of the bar. The clearest way to hear the LFO and the attack.',
    notes: [{ step: 0, key: 0, len: 14 }],
  },
];

export const SYNTH_LOOP_COPY = {
  label: 'Loop',
  play: 'Play loop',
  stop: 'Stop',
  tip: 'Let it loop and change one control at a time.',
  /** The chip that shows once the notes are your own. */
  custom: 'Custom',
  customHint: 'Your own loop. Pick a pattern to start again from it.',
  edit: 'Click or tap a square to add a note, or a note to remove it. Note length sets how long every note is held.',
  noteLength: 'Note length',
  lengths: { 1: '1/16', 2: '1/8', 4: '1/4' },
  clear: 'Clear',
  empty: 'no notes yet',
  /** Ends the name of a cell inside a longer note. */
  held: (from: string) => `held from ${from}`,
  along: 'Play along',
  drums: 'Drums',
  /** Beside the Drums button: which Drums page pattern plays. */
  drumsNote: (pattern: string) => `${pattern}, from the Drums page.`,
  bass: 'Bass',
  bassNote: 'The root of your key, low, between the beats.',
} as const;

export const WAVES: readonly {
  wave: Wave;
  name: string;
  sound: string;
  use: string;
  /** Screen-reader description of the harmonic bars. */
  harmonicsLabel: string;
}[] = [
  {
    wave: 'sine',
    name: 'Sine',
    sound: 'Pure and round. One harmonic only.',
    use: 'Sub basses, soft tones, and as the LFO shape.',
    harmonicsLabel: 'Only the first harmonic',
  },
  {
    wave: 'triangle',
    name: 'Triangle',
    sound: 'Soft, with a few quiet odd harmonics.',
    use: 'Flutes, gentle leads, mellow keys.',
    harmonicsLabel: 'Odd harmonics only, fading fast',
  },
  {
    wave: 'square',
    name: 'Square',
    sound: 'Hollow and woody. Odd harmonics only.',
    use: 'Basses, chiptune leads, clarinet-like tones.',
    harmonicsLabel: 'Odd harmonics only, fading slowly',
  },
  {
    wave: 'sawtooth',
    name: 'Sawtooth',
    sound: 'Bright and buzzy. Every harmonic.',
    use: 'Pads, leads, strings, supersaws. The most common starting point.',
    harmonicsLabel: 'Every harmonic, fading slowly',
  },
];

/** One "Hear the idea" button: a preset on the page's synth, and what it plays. */
export interface RoleHear {
  /** Names the button when a role has more than one. */
  label?: string;
  /** A name from SYNTH_PRESETS. */
  preset: string;
  /** The MIDI notes that sound, after the preset's octave shift. More than one is a chord. */
  notes: readonly number[];
  /** Index into SYNTH_LOOPS. The button then starts and stops that loop, and plays no notes. */
  loop?: number;
}

export interface SoundRole {
  name: string;
  range: string;
  /** What it does in a song. The eight synth roles have one; the wording is the owner's list. */
  does?: string;
  sound: string;
  where: string;
  /** How to make it, in the controls of the synth at the top of the page. */
  make?: string;
  live: string;
  /** "Hear the idea" buttons. Empty when the synth can't play the role at all. */
  hear: readonly RoleHear[];
  /** Said on the card when the synth can only do part of the job, or none of it. */
  limit?: string;
  /** "prototype" for the cards the page started with, "added" for the ones written since. */
  source: 'prototype' | 'added';
}

/**
 * The eight ways to use a synth in a track, in the order of the owner's list. Sub bass and
 * mid bass were two cards and are now the two layers of Bass.
 */
export const ROLES: readonly SoundRole[] = [
  {
    name: 'Bass',
    range: 'BELOW 300 HZ',
    does: 'Creates the low-end groove and energy.',
    sound:
      'Two layers. Sub bass, below 80 Hz: a pure, deep tone you feel more than hear. Mid bass, 80 to 300 Hz: the part of the bass you can hum, buzzy or round.',
    where:
      'The sub sits under the kick in the drop: one note at a time, kept in mono. The mid bass follows the root of each chord. The groove of a house or tech house track lives here.',
    make: 'Sub: a sine, Octave down, nothing else. Mid: a square, Octave down, a low cutoff, some Sub and a little Env amount.',
    live: 'Drift, Analog, Wavetable. For the sub, a sine wave in Drift or Operator',
    hear: [
      { label: 'Sub bass', preset: 'Sub bass', notes: [36] },
      { label: 'Mid bass', preset: 'Bass', notes: [48] },
    ],
    source: 'prototype',
  },
  {
    name: 'Lead',
    range: 'MID TO HIGH',
    does: 'Plays the main melody or recognizable hook.',
    sound: 'A bright single line that sits on top.',
    where: 'The hook in the drop. Leave it out of the verse so it means something.',
    make: 'A saw with the filter mostly open, a little Detune to thicken it, Key track up so the top notes stay bright, and the LFO on pitch for vibrato.',
    live: 'Wavetable, Drift, Analog',
    hear: [{ preset: 'Lead', notes: [67] }],
    source: 'prototype',
  },
  {
    name: 'Pad',
    range: 'MID TO HIGH',
    does: 'Creates atmosphere, emotion and background harmony.',
    sound: 'A long, soft sound that fades in and out slowly.',
    where: 'Breakdowns and intros, and quietly under a drop to fill space.',
    make: 'A saw with Detune for width, a slow attack, a long release, and a slow LFO on the filter.',
    live: 'Wavetable, Meld, Analog',
    hear: [{ preset: 'Pad', notes: [55] }],
    source: 'prototype',
  },
  {
    name: 'Pluck',
    range: 'MID',
    does: 'Produces short, punchy melodic notes.',
    sound: 'A short note that starts bright and dies quickly.',
    where: 'Arpeggios and melodic hooks that need rhythm.',
    make: 'A saw with no attack, a short decay and no sustain. Env amount opens the filter on each note and lets it fall.',
    live: 'Drift, Wavetable, Operator',
    hear: [{ preset: 'Pluck', notes: [60] }],
    source: 'prototype',
  },
  {
    name: 'Chords and stabs',
    range: 'MID',
    does: 'Adds rhythmic harmony and groove.',
    sound: 'A short, punchy chord.',
    where: 'Off-beat house chords. See the loop builder on the Chords page.',
    make: 'The pluck recipe on three notes at once: no sustain, a short decay, and Env amount for the bite.',
    live: 'Analog, Operator, or a sampled chord in Simpler',
    hear: [{ preset: 'Stab', notes: [60, 63, 67] }],
    source: 'prototype',
  },
  {
    name: 'Arpeggio',
    range: 'MID TO HIGH',
    does: 'Plays repeating note patterns that create movement.',
    sound: 'The notes of a chord, one at a time, in a pattern that repeats.',
    where: 'Over a held chord, when a part needs motion but not new notes.',
    make: 'Any short sound works: the pattern does the job, not the patch. This one is the Pluck preset on the Arp loop at the top of the page.',
    live: 'Arpeggiator, a MIDI effect, in front of any synth',
    hear: [{ preset: 'Pluck', notes: [], loop: 0 }],
    source: 'added',
  },
  {
    name: 'FX and risers',
    range: 'FULL RANGE',
    does: 'Builds tension before a drop or transition.',
    sound: 'Noise sweeps, impacts and swells.',
    where: 'Around every section change. See the Arrange page.',
    make: 'The longest attack, no sustain, and Env amount at full, so the filter opens as the note swells. Detune widens it.',
    live: 'Samples, or the noise oscillator in Drift or Operator',
    hear: [{ preset: 'Riser', notes: [60] }],
    limit:
      'A two-second swell is as far as this synth goes. It has no noise, and a real riser lasts for bars.',
    source: 'prototype',
  },
  {
    name: 'Percussion',
    range: 'FULL RANGE',
    does: 'Creates synthetic kicks, claps, hi-hats and unusual rhythmic sounds.',
    sound: 'Short hits made by a synth, not played from a sample.',
    where: 'In place of a drum sample, or as an extra layer on top of the kit.',
    make: 'A very short decay, no sustain, high resonance and Env amount at full: the filter snaps shut and you hear a zap.',
    live: 'The Drum Synths (DS Kick, DS Clap, DS HH), or Operator',
    hear: [{ preset: 'Zap', notes: [48] }],
    limit:
      'Only the unusual kind. This synth has no noise for claps and hats, and no pitch envelope for a kick.',
    source: 'added',
  },
];

/** Two roles from the same tracks that a synth patch does not usually cover. */
export const MORE_ROLES: readonly SoundRole[] = [
  {
    name: 'Keys',
    range: 'MID',
    sound: 'Piano or electric piano. Warm, with a clear attack.',
    where: 'Soulful and deep house chords.',
    live: 'Electric, or a piano from Sounds',
    hear: [{ preset: 'Soft keys', notes: [60] }],
    source: 'prototype',
  },
  {
    name: 'Vocal chop',
    range: 'MID TO HIGH',
    sound: 'A slice of a voice played like a note.',
    where: 'As a hook, or as the answer in a call and response.',
    live: 'Simpler in Slice mode',
    hear: [],
    limit: 'A sample, not a synth sound, so there is nothing to hear on this page.',
    source: 'prototype',
  },
];

export const ROLES_COPY = {
  listLabel: 'Eight ways to use a synth',
  moreTitle: 'Two more, not usually a synth',
  moreLabel: 'Keys and vocal chops',
  does: 'In a song',
  sound: 'Sounds like',
  where: 'Where',
  make: 'Make it',
  live: 'In Live',
  limit: 'On this page',
  hear: 'Hear the idea',
  stop: 'Stop the loop',
  added: 'ADDED',
  note: 'The eight roles and the first line on each card are my list of ways to use a synth. Cards marked Added are new, and so is every “Make it” line. “Make it” names the controls of the Playground synth; “Hear the idea” sets them for you and plays a rough version, not the real instrument.',
} as const;

export type InstrumentGroup = 'synths' | 'sampling' | 'drums' | 'containers';

/** The small headings the instrument cards sit under, in page order. */
export const INSTRUMENT_GROUPS: readonly { id: InstrumentGroup; title: string }[] = [
  { id: 'synths', title: 'Synths' },
  { id: 'sampling', title: 'Sampling' },
  { id: 'drums', title: 'Drums and percussion' },
  { id: 'containers', title: 'Containers and hardware' },
];

export interface Instrument {
  /** Device name as Live shows it. Two devices that share a card are joined with " / ". */
  name: string;
  group: InstrumentGroup;
  color: string;
  what: string;
  use: string;
  /** "notes" when the description comes from the owner's notes (Music production 3). */
  source: 'notes' | 'added';
}

export const INSTRUMENTS: readonly Instrument[] = [
  // Synths
  {
    name: 'Drift',
    group: 'synths',
    color: 'var(--color-amber)',
    what: 'Modern, easy-to-use analog-style synth.',
    use: 'House chords, bass, melodies.',
    source: 'notes',
  },
  {
    name: 'Analog',
    group: 'synths',
    color: 'var(--color-amber)',
    what: 'Simulates classic analog synthesizers.',
    use: 'Warm bass, pads, leads.',
    source: 'notes',
  },
  {
    name: 'Operator',
    group: 'synths',
    color: 'var(--color-green)',
    what: 'An FM synth with four oscillators that can also do simple additive and subtractive sounds.',
    use: 'Sub basses, bells, electric-piano tones, sharp house basses.',
    source: 'added',
  },
  {
    name: 'Wavetable',
    group: 'synths',
    color: 'var(--color-blue)',
    what: 'Two oscillators that move through stored wave shapes.',
    use: 'Modern basses, evolving pads, wide leads.',
    source: 'added',
  },
  {
    name: 'Meld',
    group: 'synths',
    color: 'var(--color-blue)',
    what: 'Two engines blended together, built for textures.',
    use: 'Atmospheres, drones and unusual tones.',
    source: 'added',
  },
  {
    name: 'Electric',
    group: 'synths',
    color: 'var(--color-violet)',
    what: 'Models electric pianos.',
    use: 'Rhodes-style house chords.',
    source: 'notes',
  },
  {
    name: 'Collision',
    group: 'synths',
    color: 'var(--color-violet)',
    what: 'Models vibrating and resonating objects.',
    use: 'Bells, mallets, metallic sounds.',
    source: 'notes',
  },
  {
    name: 'Tension',
    group: 'synths',
    color: 'var(--color-violet)',
    what: 'Models vibrating strings.',
    use: 'Plucked strings, unusual textures.',
    source: 'notes',
  },
  // Sampling: these play audio recordings instead of synthesizing from scratch.
  {
    name: 'Simpler',
    group: 'sampling',
    color: 'var(--color-yellow)',
    what: 'Turns an audio sample into something you can play melodically or rhythmically.',
    use: 'Chopping loops, playing a vocal or string sample as an instrument.',
    source: 'notes',
  },
  {
    name: 'Sampler',
    group: 'sampling',
    color: 'var(--color-yellow)',
    what: "Simpler's bigger sibling, with many samples layered across the keys.",
    use: 'Realistic instruments and detailed sample design. Skip it at first.',
    source: 'added',
  },
  {
    name: 'Drum Sampler',
    group: 'sampling',
    color: 'var(--color-yellow)',
    what: 'Plays and shapes individual drum samples.',
    use: 'One drum hit per Drum Rack pad, with its own pitch, envelope and effects.',
    source: 'notes',
  },
  {
    name: 'Impulse',
    group: 'sampling',
    color: 'var(--color-pink)',
    what: 'Plays drum and percussion samples across 8 slots.',
    use: 'Quick kits. Drum Rack does more.',
    source: 'notes',
  },
  // Containers and hardware
  {
    name: 'Drum Rack',
    group: 'containers',
    color: 'var(--color-pink)',
    what: 'Holds multiple drum sounds on different MIDI pads.',
    use: 'Every drum part. Also vocal chops and one-shots you want on separate pads.',
    source: 'notes',
  },
  {
    name: 'Instrument Rack',
    group: 'containers',
    color: 'var(--color-lime)',
    what: 'Combines multiple instruments, allowing layering, splits, and effects.',
    use: 'Layering two synths into one sound, or a bass and a lead split across the keyboard.',
    source: 'notes',
  },
  {
    name: 'External Instrument',
    group: 'containers',
    color: 'var(--color-orange)',
    what: 'Connects Ableton Live to external hardware instruments.',
    use: 'Playing a hardware synth from a MIDI clip and hearing it back in Live.',
    source: 'notes',
  },
  {
    name: 'CV Instrument / CV Triggers',
    group: 'containers',
    color: 'var(--color-orange)',
    what: 'Controls compatible modular synthesizer hardware through control voltage.',
    use: 'Modular gear, through an audio interface that can send control voltage. Skip it until you have some.',
    source: 'notes',
  },
];

/** The id of an instrument's card, so other blocks can link to it. */
export const instrumentAnchor = (name: string): string =>
  `instrument-${name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')}`;

/**
 * Five of Live's synths in the order to learn them. `best` is the owner's list; the order and
 * `why` are added. Which ones need Suite comes from editions.ts, not from here.
 */
export const LEARN_FIRST: readonly { name: string; best: string; why: string }[] = [
  {
    name: 'Drift',
    best: 'Warm, slightly imperfect synth textures.',
    why: 'Start here. It has the four modules from the Playground, oscillators, a filter, envelopes and an LFO, all on one screen.',
  },
  {
    name: 'Analog',
    best: 'Warm chords, classic house bass, vintage leads.',
    why: 'The same modules, two of each. Everything you learned on Drift carries over.',
  },
  {
    name: 'Operator',
    best: 'Basslines, plucks, bells, percussion.',
    why: 'Your first new idea: FM, where one oscillator shapes the tone of another. Its filter, envelopes and LFO work the way you already know.',
  },
  {
    name: 'Wavetable',
    best: 'Modern bass, leads, evolving pads.',
    why: 'Its oscillators move through wave shapes, and envelopes and LFOs do the moving. Learn it once those feel easy.',
  },
  {
    name: 'Meld',
    best: 'Experimental and evolving electronic sounds.',
    why: 'Leave it for last. It is built for textures, and it makes more sense once the other four do.',
  },
];

export const LEARN_FIRST_COPY = {
  title: 'Which synths to learn first',
  added: 'ADDED',
  intro:
    'You do not need every synth in Live at once. What each one is best for is from my list; the order is a suggestion that builds on the Playground synth. Each name links to its card.',
  listLabel: 'Five synths, in the order to learn them',
  best: 'Best for',
  why: 'Why now',
  standard: 'In Live Standard',
  note: 'On Live Standard you have two of these five, Drift and Analog, and they are the right two to start with.',
} as const;

/** Live 12's Drum Synths: one synthesized drum sound each. Listed in the owner's notes. */
export const DRUM_SYNTHS: readonly { name: string; sound: string }[] = [
  { name: 'DS Kick', sound: 'Kick drum' },
  { name: 'DS Clap', sound: 'Handclap' },
  { name: 'DS Snare', sound: 'Snare drum' },
  { name: 'DS HH', sound: 'Hi-hats' },
  { name: 'DS Cymbal', sound: 'Cymbals' },
  { name: 'DS Tom', sound: 'Tom drums' },
  { name: 'DS FM', sound: 'FM-synthesized percussion' },
  { name: 'DS Clang', sound: 'Metallic percussion' },
];

export const DRUM_SYNTHS_COPY = {
  title: 'Drum Synths',
  intro: 'The DS instruments are individual synthesized percussion sounds.',
  listLabel: 'Drum Synths in Live 12',
  note: 'Each one makes a single drum sound from scratch, with no samples. Drop one on a Drum Rack pad to shape that hit on its own. Live 12 Standard includes all eight.',
} as const;

export const INSTRUMENTS_NOTE =
  'Cards marked Notes use the descriptions from my notebooks; I added the others from what I have learned since. Cards marked Suite only come with Live Suite, and each one names what to use in Live Standard instead. Everything else here comes with Live 12 Standard. “Hear the idea” plays a rough version on the Playground synth, not the real instrument.';

export const SYNTH_TYPES: readonly { type: string; how: string; good: string; live: string }[] = [
  {
    type: 'Subtractive',
    how: 'Start with a bright oscillator and filter harmonics away. This is the Playground synth.',
    good: 'Basses, leads, pads, plucks. Most classic synth sounds.',
    live: 'Analog, Drift',
  },
  {
    type: 'Additive',
    how: 'Build the sound up by stacking simple waves, one harmonic at a time.',
    good: 'Organs, bells, evolving textures.',
    live: 'Operator (additive mode), or a free synth such as Surge XT',
  },
  {
    type: 'FM',
    how: 'One oscillator changes the pitch of another very fast, which creates new harmonics.',
    good: 'Metallic bells, electric pianos, sharp basses.',
    live: 'Operator, or a free synth such as Surge XT',
  },
  {
    type: 'Wavetable',
    how: 'An oscillator that moves through a set of stored wave shapes, so the tone changes as it plays.',
    good: 'Modern basses, moving pads, anything that morphs.',
    live: 'Wavetable, or the free Vital',
  },
  {
    type: 'Sampling',
    how: 'Plays back recorded audio and treats it like an oscillator, with a filter and envelope after it.',
    good: 'Drums, vocal chops, real instruments.',
    live: 'Simpler, Sampler',
  },
];

export const SYNTH_TYPES_NOTE =
  'My notebooks name two basic approaches: shaping a bright sound down, and building one up. I added this table on top of them. Live Standard covers subtractive and sampling; for FM, additive and wavetable in Standard, use a free synth.';

/** EQ bands, in hertz. */
export const FREQ_BANDS: readonly {
  name: string;
  lo: number;
  hi: number;
  range: string;
  color: string;
}[] = [
  { name: 'Sub', lo: 20, hi: 60, range: '20–60', color: 'var(--color-amber)' },
  { name: 'Bass', lo: 60, hi: 250, range: '60–250', color: 'var(--color-orange)' },
  { name: 'Low mids', lo: 250, hi: 500, range: '250–500', color: 'var(--color-pink)' },
  { name: 'Mids', lo: 500, hi: 2000, range: '500–2k', color: 'var(--color-violet)' },
  { name: 'Upper mids', lo: 2000, hi: 4000, range: '2k–4k', color: 'var(--color-blue)' },
  { name: 'Presence', lo: 4000, hi: 6000, range: '4k–6k', color: 'var(--color-green)' },
  { name: 'Air', lo: 6000, hi: 20000, range: '6k–20k', color: 'var(--color-yellow)' },
];

/** Where each part of a track has most of its energy, in hertz. A rough guide. */
export const FREQ_LANES: readonly { name: string; lo: number; hi: number; color: string }[] = [
  { name: 'Kick', lo: 40, hi: 120, color: 'var(--color-amber)' },
  { name: 'Bass', lo: 40, hi: 300, color: 'var(--color-orange)' },
  { name: 'Chords', lo: 200, hi: 3000, color: 'var(--color-violet)' },
  { name: 'Vocal', lo: 150, hi: 8000, color: 'var(--color-pink)' },
  { name: 'Clap', lo: 800, hi: 6000, color: 'var(--color-blue)' },
  { name: 'Hats', lo: 5000, hi: 16000, color: 'var(--color-yellow)' },
];

export const FREQ_LANES_LABEL =
  'Rough frequency ranges: kick and bass sit lowest, chords and vocals in the middle, claps higher, hats at the top';

/** Axis ticks under the lanes. */
export const FREQ_TICKS: readonly { hz: number; label: string }[] = [
  { hz: 20, label: '20' },
  { hz: 50, label: '50' },
  { hz: 100, label: '100' },
  { hz: 200, label: '200' },
  { hz: 500, label: '500' },
  { hz: 1000, label: '1k' },
  { hz: 2000, label: '2k' },
  { hz: 5000, label: '5k' },
  { hz: 10000, label: '10k' },
  { hz: 20000, label: '20k' },
];

export const FREQ_TIPS: readonly { source: 'notes' | 'added'; title: string; body: string }[] = [
  {
    source: 'notes',
    title: 'Hear only the low end',
    body: 'Low-pass at about 150 Hz and only the kick and bass are left.',
  },
  {
    source: 'notes',
    title: 'Hear everything else',
    body: 'Low-cut at about 200 Hz and you hear only hats, vocals and chords.',
  },
  {
    source: 'added',
    title: 'Two sounds, one range',
    body: 'Where two lanes overlap, the sounds compete. Cut a little from one of them there, or sidechain it.',
  },
];

/** Section copy. */
export const SYNTH_COPY = {
  modules: {
    tag: 'Synths',
    title: 'One synth, four modules',
    intro:
      'Every synth is built from these parts. Change a control, watch the graph move, then press a key to hear it.',
  },
  waves: {
    tag: 'Oscillators',
    title: 'The four basic waveforms',
    intro:
      'The shape decides which harmonics are in the sound, and the harmonics decide how bright it is. Each bar is one harmonic above the note you play.',
  },
  roles: {
    tag: 'Instruments',
    title: 'Sounds by role: what each one is for',
    intro:
      'A track is built from a handful of roles. These are eight ways to use a synth. For each: what it does in a song, what it sounds like, where it goes, how to make it on the Playground synth, and which Live instrument to reach for.',
  },
  types: {
    tag: 'Synthesis',
    title: 'Five kinds of synth',
    intro:
      'Different ways of getting to a sound. The last column names instruments in Live that work this way. Which ones you have depends on your edition.',
  },
  freq: {
    tag: 'Frequency map',
    title: 'Where sounds live, from 20 Hz to 20 kHz',
    intro:
      'Use this when you reach for EQ Eight. Band ranges are in hertz. The lanes are a rough guide to where each part of a track has most of its energy.',
  },
} as const;

/** Panel titles and short lines for the page's views (`?view=`). */
export const SYNTH_VIEW_COPY = {
  playground: {
    presets: 'Presets',
    playIt: 'Play it',
  },
  waves: {
    keysTitle: 'Play the wave',
    keysNote:
      'Press Hear it on a wave, then play it on these keys. They follow the key and scale in the transport and use the Playground synth, so its filter and envelope shape the wave too.',
  },
  roles: {
    moreTitle: 'Two more, not usually a synth',
    suite:
      'Devices marked SUITE come with Live Suite only. Hover the tag for a Live Standard alternative, or open Live instruments, which names one for each Suite instrument.',
  },
  instruments: {
    title: 'Live’s instruments',
    meta: (n: number) => `${n} instruments`,
  },
  freq: {
    tipsTitle: 'Using the map',
  },
} as const;
