import type { FilterKind, LfoTarget, SynthParams, Wave } from '@/theory/synth';

/** Copy and data for the Synths page, from reference/prototype/Synth.dc.html. */

export interface SynthPreset {
  name: string;
  params: SynthParams;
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
];

/** The note presets and "Hear it" buttons play: MIDI 48, C2 in Live. */
export const PREVIEW_MIDI = 48;

export const WAVE_OPTIONS: readonly { value: Wave; label: string }[] = [
  { value: 'sine', label: 'Sine' },
  { value: 'triangle', label: 'Triangle' },
  { value: 'square', label: 'Square' },
  { value: 'sawtooth', label: 'Saw' },
];

export const OCTAVE_OPTIONS: readonly { value: number; label: string }[] = [
  { value: -1, label: 'Octave down' },
  { value: 0, label: 'Normal' },
  { value: 1, label: 'Octave up' },
];

export const FILTER_OPTIONS: readonly { value: FilterKind; label: string }[] = [
  { value: 'lowpass', label: 'Low-pass' },
  { value: 'highpass', label: 'High-pass' },
  { value: 'bandpass', label: 'Band-pass' },
];

export const LFO_OPTIONS: readonly { value: LfoTarget; label: string }[] = [
  { value: 'off', label: 'Off' },
  { value: 'vol', label: 'Volume' },
  { value: 'pitch', label: 'Pitch' },
  { value: 'filter', label: 'Filter' },
];

/** The LFO's shapes. The oscillator has buttons with the same names, so these say "LFO". */
export const LFO_SHAPE_OPTIONS: readonly { value: Wave; label: string; aria: string }[] = [
  { value: 'sine', label: 'Sine', aria: 'Sine LFO' },
  { value: 'triangle', label: 'Triangle', aria: 'Triangle LFO' },
  { value: 'square', label: 'Square', aria: 'Square LFO' },
  { value: 'sawtooth', label: 'Saw', aria: 'Saw LFO' },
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
} as const;

/** The "Play it" keys: C minor from MIDI 48 to 60 (C2 to C3 in Live), spelled with flats. */
export const PLAY_KEYS: readonly { name: string; midi: number }[] = [
  { name: 'C', midi: 48 },
  { name: 'D', midi: 50 },
  { name: 'E♭', midi: 51 },
  { name: 'F', midi: 53 },
  { name: 'G', midi: 55 },
  { name: 'A♭', midi: 56 },
  { name: 'B♭', midi: 58 },
  { name: 'C', midi: 60 },
];

/** One note of a synth loop: where it starts, which "Play it" key it plays, and its length. */
export interface SynthLoopNote {
  /** 16th step in the bar, 0 to 15. */
  step: number;
  /** Index into PLAY_KEYS. */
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
 * All of them stay on the eight C minor keys.
 */
export const SYNTH_LOOPS: readonly SynthLoop[] = [
  {
    name: 'Arp',
    hint: 'Sixteenth notes up and down a C minor chord. Sweep the cutoff while it runs.',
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
  bassNote: 'A low C between the beats.',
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

export interface SoundRole {
  name: string;
  range: string;
  sound: string;
  where: string;
  live: string;
  /** Settings for "Hear the idea", or null when the synth can't fake it. */
  preset: Partial<SynthParams> | null;
  /** The MIDI note that sounds, after the preset's octave shift. */
  note: number;
}

export const ROLES: readonly SoundRole[] = [
  {
    name: 'Sub bass',
    range: 'BELOW 80 HZ',
    sound: 'A pure, deep tone you feel more than hear.',
    where: 'Under the kick in the drop. One note at a time, kept in mono.',
    live: 'A sine wave in Drift or Operator',
    preset: {
      wave: 'sine',
      ft: 'lowpass',
      cut: 40,
      res: 0,
      a: 1,
      d: 30,
      s: 100,
      r: 14,
      lfo: 'off',
      oct: -1,
    },
    note: 36,
  },
  {
    name: 'Mid bass',
    range: '80 TO 300 HZ',
    sound: 'The part of the bass you can hum. Buzzy or round.',
    where: 'Follows the root of each chord. The groove of a house or tech house track lives here.',
    live: 'Drift, Analog, Wavetable',
    preset: {
      wave: 'square',
      ft: 'lowpass',
      cut: 38,
      res: 4,
      a: 0,
      d: 30,
      s: 65,
      r: 18,
      lfo: 'off',
      oct: -1,
    },
    note: 48,
  },
  {
    name: 'Pluck',
    range: 'MID',
    sound: 'A short note that starts bright and dies quickly.',
    where: 'Arpeggios and melodic hooks that need rhythm.',
    live: 'Drift, Wavetable',
    preset: {
      wave: 'sawtooth',
      ft: 'lowpass',
      cut: 58,
      res: 5,
      a: 0,
      d: 28,
      s: 0,
      r: 26,
      lfo: 'off',
      oct: 0,
    },
    note: 60,
  },
  {
    name: 'Stab',
    range: 'MID',
    sound: 'A short, punchy chord.',
    where: 'Off-beat house chords. See the loop builder on the Chords page.',
    live: 'Analog, Operator, or a sampled chord in Simpler',
    preset: null,
    note: 0,
  },
  {
    name: 'Pad',
    range: 'MID TO HIGH',
    sound: 'A long, soft sound that fades in and out slowly.',
    where: 'Breakdowns and intros, and quietly under a drop to fill space.',
    live: 'Wavetable, Meld, Analog',
    preset: {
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
    },
    note: 55,
  },
  {
    name: 'Lead',
    range: 'MID TO HIGH',
    sound: 'A bright single line that sits on top.',
    where: 'The hook in the drop. Leave it out of the verse so it means something.',
    live: 'Wavetable, Drift',
    preset: {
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
    },
    note: 67,
  },
  {
    name: 'Keys',
    range: 'MID',
    sound: 'Piano or electric piano. Warm, with a clear attack.',
    where: 'Soulful and deep house chords.',
    live: 'Electric, or a piano from Sounds',
    preset: {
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
    },
    note: 60,
  },
  {
    name: 'Vocal chop',
    range: 'MID TO HIGH',
    sound: 'A slice of a voice played like a note.',
    where: 'As a hook, or as the answer in a call and response.',
    live: 'Simpler in Slice mode',
    preset: null,
    note: 0,
  },
  {
    name: 'FX and risers',
    range: 'FULL RANGE',
    sound: 'Noise sweeps, impacts and swells.',
    where: 'Around every section change. See the Arrange page.',
    live: 'Samples, or the noise oscillator in Drift or Operator',
    preset: null,
    note: 0,
  },
];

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
  'Cards marked My notes use the descriptions from my notebooks; I added the others from what I have learned since. Cards marked Suite only come with Live Suite, and each one names what to use in Live Standard instead. Everything else here comes with Live 12 Standard. “Hear the idea” plays a rough version on the synth at the top of this page, not the real instrument.';

export const SYNTH_TYPES: readonly { type: string; how: string; good: string; live: string }[] = [
  {
    type: 'Subtractive',
    how: 'Start with a bright oscillator and filter harmonics away. This is the synth at the top of this page.',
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
  'My notes name two basic approaches: shaping a bright sound down, and building one up. I added this table on top of them. Live Standard covers subtractive and sampling; for FM, additive and wavetable in Standard, use a free synth.';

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
      'A track is built from a handful of roles. For each: what it sounds like, where it goes, and which Live instrument to reach for.',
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
