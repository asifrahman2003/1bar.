/**
 * @file src/content/liveSynths.ts
 * @author Asifur Rahman
 * @description Live 12's synthesizers, for the "Live's synths" notes: what kind of synthesis each
 * one is, what it is best at, which edition has it, and how the sound flows through it. The notes'
 * drawings all read this file.
 *
 * Section and control names follow the Live 12 manual's Instrument Reference. Editions follow
 * Ableton's comparison page; a test keeps the Suite-only flags in step with `editions.ts`.
 * Simpler, Sampler, Granulator III and the drum synths have their own notes and are not here.
 */

export const SYNTH_KINDS = [
  'Subtractive',
  'FM',
  'Wavetable',
  'Macro oscillators',
  'Physical modelling',
] as const;
export type SynthKind = (typeof SYNTH_KINDS)[number];

/** What each kind of synthesis does, in one line. */
export const KIND_BLURB: Readonly<Record<SynthKind, string>> = {
  Subtractive: 'Start with a bright wave and filter harmonics away.',
  FM: 'One oscillator bends another to make new harmonics.',
  Wavetable: 'Move through a table of wave shapes as the note plays.',
  'Macro oscillators': 'Pick an oscillator type and steer it with two knobs.',
  'Physical modelling': 'Maths that behaves like a struck, plucked or bowed object.',
};

export const SYNTH_JOBS = [
  'Bass',
  'Pluck and keys',
  'Pad',
  'Lead',
  'Bells and mallets',
  'Strings',
  'Texture and noise',
] as const;
export type SynthJob = (typeof SYNTH_JOBS)[number];

/** The smallest Live 12 edition that includes the device. */
export type Edition = 'Intro' | 'Standard' | 'Suite';

/** One box in a signal-flow drawing: a section of the device and what is in it. */
export interface FlowStage {
  /** The section's name as Live shows it, or a plain word where Live has no label. */
  title: string;
  parts: readonly string[];
}

/** A modulator and what it moves. */
export interface FlowMod {
  name: string;
  moves: string;
}

export interface LiveSynth {
  /** Device name exactly as Live shows it. */
  name: string;
  /** The id of its note. */
  note: string;
  kind: SynthKind;
  edition: Edition;
  /** The sound sources, in a few words. */
  sources: string;
  /** What it is best at, in a few words. */
  best: string;
  jobs: readonly SynthJob[];
  /** Where it comes in the learning order, 1 first. */
  learn: number;
  /** The sections the sound passes through, in order. */
  flow: readonly FlowStage[];
  /** What moves the sound, and what each one can move. */
  mods: readonly FlowMod[];
}

export const LIVE_SYNTHS: readonly LiveSynth[] = [
  {
    name: 'Drift',
    note: 'drift',
    kind: 'Subtractive',
    edition: 'Intro',
    sources: '2 oscillators and noise',
    best: 'The first synth to learn: quick basses, plucks, pads and leads.',
    jobs: ['Bass', 'Pluck and keys', 'Pad', 'Lead'],
    learn: 1,
    flow: [
      { title: 'Oscillators', parts: ['Osc 1', 'Osc 2', 'Noise'] },
      { title: 'Mixer', parts: ['A level each', 'Through the filter, or past it'] },
      { title: 'Filter', parts: ['Low-pass, Type I or II', 'High-pass (HP)'] },
      { title: 'Env 1', parts: ['Shapes the volume'] },
      { title: 'Global', parts: ['Voice mode', 'Volume'] },
    ],
    mods: [
      { name: 'Env 2 / Cyc', moves: 'anything you choose in a source menu' },
      { name: 'LFO', moves: 'pitch, shape, filter, and the Mod slots' },
      { name: 'Mod', moves: 'three slots: any source to any of 11 destinations' },
    ],
  },
  {
    name: 'Analog',
    note: 'analog',
    kind: 'Subtractive',
    edition: 'Standard',
    sources: '2 oscillators and noise, into 2 filters and 2 amps',
    best: 'Classic analogue sounds: house basses, warm chords, brass and leads.',
    jobs: ['Bass', 'Pluck and keys', 'Pad', 'Lead'],
    learn: 2,
    flow: [
      { title: 'Oscillators', parts: ['Osc1', 'Osc2', 'Noise'] },
      { title: 'Filters', parts: ['Fil1', 'Fil2', 'In series or in parallel'] },
      { title: 'Amplifiers', parts: ['Amp1', 'Amp2', 'Level and Pan'] },
      { title: 'Global', parts: ['Vib, Uni, Gli', 'Volume'] },
    ],
    mods: [
      { name: 'Envelopes', moves: 'one each for Fil1, Fil2, Amp1 and Amp2' },
      { name: 'LFO1 and LFO2', moves: 'pitch, pulse width, filters and amps' },
    ],
  },
  {
    name: 'Operator',
    note: 'operator',
    kind: 'FM',
    edition: 'Suite',
    sources: '4 oscillators (A to D), joined by one of 11 algorithms',
    best: 'Bells, electric pianos, hard basses and glassy plucks. Also plain subtractive.',
    jobs: ['Bass', 'Pluck and keys', 'Bells and mallets', 'Lead'],
    learn: 3,
    flow: [
      { title: 'Oscillators', parts: ['A, B, C, D', 'Joined by the algorithm'] },
      { title: 'Filter', parts: ['Type and circuit', 'Shaper'] },
      { title: 'Global', parts: ['Tone', 'Pan', 'Volume'] },
    ],
    mods: [
      { name: 'Envelopes', moves: 'one per oscillator, plus filter, pitch and LFO' },
      { name: 'LFO', moves: 'oscillators A to D, the filter, and one more target' },
      { name: 'Pitch envelope', moves: 'the pitch of the oscillators you pick' },
    ],
  },
  {
    name: 'Wavetable',
    note: 'wavetable',
    kind: 'Wavetable',
    edition: 'Suite',
    sources: '2 wavetable oscillators and a sub',
    best: 'Sounds that move: modern basses, evolving pads and bright leads.',
    jobs: ['Bass', 'Pad', 'Lead', 'Texture and noise'],
    learn: 4,
    flow: [
      { title: 'Oscillators', parts: ['Osc 1', 'Osc 2', 'Sub'] },
      { title: 'Filters', parts: ['Filter 1', 'Filter 2', 'Serial, Parallel or Split'] },
      { title: 'Amp', parts: ['The Amp envelope'] },
      { title: 'Global', parts: ['Unison', 'Volume'] },
    ],
    mods: [
      { name: 'Env 2 and Env 3', moves: 'anything, set in the Matrix tab' },
      { name: 'LFO 1 and LFO 2', moves: 'anything, set in the Matrix tab' },
      { name: 'MIDI tab', moves: 'velocity, note, wheel and more to anything' },
    ],
  },
  {
    name: 'Meld',
    note: 'meld',
    kind: 'Macro oscillators',
    edition: 'Suite',
    sources: '2 engines (A and B), each with one macro oscillator',
    best: 'Layers, textures and odd tones: two different sounds in one device.',
    jobs: ['Bass', 'Pad', 'Lead', 'Texture and noise'],
    learn: 5,
    flow: [
      { title: 'Engines', parts: ['Oscillator A', 'Oscillator B'] },
      { title: 'Filters', parts: ['Filter A', 'Filter B'] },
      { title: 'Mix', parts: ['Level, Pan and Tone for each'] },
      { title: 'Global', parts: ['Drive', 'Limit', 'Volume'] },
    ],
    mods: [
      { name: 'Modulation envelope', moves: 'anything, set in the Matrix tab' },
      { name: 'LFO 1, LFO 1 FX, LFO 2', moves: 'anything, set in the Matrix tab' },
      { name: 'MIDI and MPE', moves: 'velocity, pitch, press, slide to anything' },
    ],
  },
  {
    name: 'Collision',
    note: 'collision',
    kind: 'Physical modelling',
    edition: 'Standard',
    sources: 'A mallet and noise, hitting 2 resonators',
    best: 'Mallets, bells, glass and metal, and percussion that never was.',
    jobs: ['Bells and mallets', 'Pluck and keys', 'Texture and noise'],
    learn: 7,
    flow: [
      { title: 'Exciters', parts: ['Mallet', 'Noise'] },
      { title: 'Resonators', parts: ['Resonator 1', 'Resonator 2', '1 > 2 or 1 + 2'] },
      { title: 'Mixer', parts: ['Gain, Pan and Bleed for each'] },
      { title: 'Global', parts: ['Volume'] },
    ],
    mods: [
      { name: 'LFO 1 and LFO 2', moves: 'two destinations each' },
      { name: 'MIDI/MPE tab', moves: 'pitch bend, wheel, pressure and slide' },
      { name: 'Key and Vel', moves: 'sliders next to most controls' },
    ],
  },
  {
    name: 'Tension',
    note: 'tension-strings',
    kind: 'Physical modelling',
    edition: 'Standard',
    sources: 'A string set moving by a bow, hammer or plectrum',
    best: 'Plucked, struck and bowed strings, real or impossible.',
    jobs: ['Strings', 'Pluck and keys', 'Bass'],
    learn: 8,
    flow: [
      { title: 'Exciter', parts: ['Bow, Hammer or Plectrum'] },
      { title: 'String', parts: ['Damper', 'Termination', 'Pickup'] },
      { title: 'Filter', parts: ['With its envelope and LFO'] },
      { title: 'Body', parts: ['Type and size', 'Volume'] },
    ],
    mods: [
      { name: 'Vibrato', moves: 'the pitch of the string' },
      { name: 'Filter envelope and LFO', moves: 'the filter' },
      { name: 'Key and Vel', moves: 'sliders next to most controls' },
    ],
  },
  {
    name: 'Electric',
    note: 'electric',
    kind: 'Physical modelling',
    edition: 'Standard',
    sources: 'A hammer hitting a metal fork, heard through a pickup',
    best: 'Electric pianos: soft and bell-like, or driven and barking.',
    jobs: ['Pluck and keys'],
    learn: 6,
    flow: [
      { title: 'Hammer', parts: ['Stiffness', 'Force', 'Noise'] },
      { title: 'Fork', parts: ['Tine', 'Tone'] },
      { title: 'Damper', parts: ['Mutes on release'] },
      { title: 'Pickup', parts: ['R or W', 'Input and Output'] },
      { title: 'Global', parts: ['Volume'] },
    ],
    mods: [
      { name: 'Vel', moves: 'how hard and how stiff the hammer hits' },
      { name: 'Key', moves: 'levels and tone across the keyboard' },
    ],
  },
];

const BY_NAME = new Map(LIVE_SYNTHS.map((s) => [s.name, s]));

export function liveSynth(name: string): LiveSynth {
  const s = BY_NAME.get(name);
  if (!s) throw new Error(`No Live synth called ${name}`);
  return s;
}

/** The synths in the order to learn them. */
export const LEARNING_ORDER: readonly LiveSynth[] = [...LIVE_SYNTHS].sort(
  (a, b) => a.learn - b.learn,
);

/** Collision's seven resonator types and what each one behaves like. */
export const RESONATOR_TYPES: readonly { name: string; like: string }[] = [
  { name: 'Beam', like: 'A bar of metal or wood: glockenspiel, chime.' },
  { name: 'Marimba', like: 'A beam tuned like a marimba bar: warmer, more in tune.' },
  { name: 'String', like: 'A struck string: piano, dulcimer.' },
  { name: 'Membrane', like: 'A drum skin: toms, hand drums.' },
  { name: 'Plate', like: 'A flat sheet: gongs, metal plates.' },
  { name: 'Pipe', like: 'A tube open at one end; Opening sets the other end.' },
  { name: 'Tube', like: 'A tube closed at both ends.' },
];

/** Tension's four ways to set the string moving. */
export const EXCITER_TYPES: readonly { name: string; does: string; controls: string }[] = [
  { name: 'Bow', does: 'Rubs the string, so the note sustains.', controls: 'Force, Friction' },
  {
    name: 'Hammer',
    does: 'Hits once from below and falls away, like a piano.',
    controls: 'Mass, Stiffness',
  },
  {
    name: 'Hammer (bouncing)',
    does: 'Drops from above and can bounce on the string.',
    controls: 'Mass, Stiffness',
  },
  {
    name: 'Plectrum',
    does: 'A pick that snaps the string, like a guitar.',
    controls: 'Protrusion, Stiffness',
  },
];
