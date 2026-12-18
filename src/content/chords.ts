/**
 * @file src/content/chords.ts
 * @author Asifur Rahman
 * @description Copy for the Chords page sections that are plain content: tips cards, the melody
 * tests and Live's MIDI effects. Taken word for word from reference/prototype/Chords.dc.html.
 */

import type { ChordType, Unavailable } from '@/theory/chords';

/** Where a tip comes from: the owner's own notes, or added while building the site. */
export type TipSource = 'added' | 'notes';

export interface Tip {
  source: TipSource;
  title: string;
  body: string;
}

/** "How long should a chord last?" cards under the loop builder. */
export const CHORD_LENGTH_TIPS: readonly Tip[] = [
  {
    source: 'added',
    title: 'Start with one chord per bar',
    body: 'It is the easiest to follow and to write a bassline under. Change it only when you have a reason.',
  },
  {
    source: 'added',
    title: 'Keep the loop to 4 or 8 bars',
    body: 'Four chords at one bar each is a 4-bar loop. Two chords at two bars each is the same length with half the movement.',
  },
  {
    source: 'notes',
    title: 'Two chords can be enough',
    body: 'Your example loop is F major 7 to C major 7. Fewer chords leaves more room for bass and vocals.',
  },
  {
    source: 'notes',
    title: 'Chop the chords, do not hold them',
    body: 'Stagger them on the 1/16 grid so they bounce with the open and closed hats.',
  },
  {
    source: 'added',
    title: 'Short notes make room',
    body: 'Stabs leave gaps for the bass and kick. Long pads fill the space, so sidechain them to the kick.',
  },
  {
    source: 'added',
    title: 'Push a chord early',
    body: 'Move a chord change one 8th note before the bar line. The loop leans forward without changing a single note.',
  },
  {
    source: 'added',
    title: 'Speed up at the end of a phrase',
    body: 'Stay on one chord per bar, then use two per bar in the last bar before a new section.',
  },
  {
    source: 'notes',
    title: 'Line it up with the phrase',
    body: 'Phrases in house are 8 or 16 bars. Make the loop length divide into that so sections change cleanly.',
  },
  {
    source: 'added',
    title: 'Vary the length, keep the notes',
    body: 'Play the same progression held in the breakdown and as stabs in the drop.',
  },
];

/** "Writing one" cards under the melody sketcher. */
export const MELODY_TIPS: readonly Tip[] = [
  {
    source: 'added',
    title: 'Land on chord notes',
    body: 'On the strong beats, use a note from the chord playing underneath. Anything from the scale works in between.',
  },
  {
    source: 'notes',
    title: 'Find the rhythm first',
    body: 'Your bassline note says to get a rhythm you like on one note, then change the notes. It works for melodies too.',
  },
  {
    source: 'added',
    title: 'Use fewer notes',
    body: 'Three to five notes is plenty. Try the minor pentatonic from the Scales view.',
  },
  {
    source: 'added',
    title: 'Move mostly by step',
    body: 'Step between neighbouring notes, with one bigger leap as the moment people remember.',
  },
  {
    source: 'added',
    title: 'Call, then response',
    body: 'Play a short phrase, leave a gap, then answer it with the same phrase ending on a different note.',
  },
  {
    source: 'notes',
    title: 'Repeat it',
    body: 'Repetition legitimizes. A short idea played four times sounds more intentional than four different ideas.',
  },
  {
    source: 'notes',
    title: 'Stay in key automatically',
    body: 'Turn on scale mode in the clip so every note you draw is in the scale.',
  },
  {
    source: 'added',
    title: 'Leave space',
    body: 'A melody that rests for half the bar leaves room for a vocal and for the chords to be heard.',
  },
  {
    source: 'added',
    title: 'Keep it above the chords',
    body: 'Put the melody an octave over the chords so the two do not blur together.',
  },
];

export interface Principle {
  title: string;
  /** Takes what this principle follows: the key, the progression, or nothing. */
  body: (fill: string) => string;
}

/** The owner's "Remember these 3 principles", with the key and progression filled in. */
export const MELODY_PRINCIPLES = {
  kicker: 'Notes',
  title: 'Remember these 3 principles',
  /** Shown when the scale has no seven-note chords, so there is no progression. */
  noProgression: 'the chords of your loop (pick a seven-note scale to see them)',
  items: [
    {
      title: 'Same key',
      body: (key: string) => `Keep your melodic instruments mainly within ${key} for now.`,
    },
    {
      title: 'Same chord progression',
      body: (progression: string) => `Your bass and harmonic layers should support ${progression}.`,
    },
    {
      title: 'Different sounds and rhythms',
      body: () => "Your melody, chords, and bass don't need to play identical notes or rhythms.",
    },
  ] satisfies readonly Principle[],
} as const;

export interface LayerRow {
  part: string;
  sound: string;
  role: string;
}

/** The owner's "notes vs sounds" layering table. */
export const LAYERING = {
  kicker: 'Notes',
  title: 'Notes vs sounds',
  intro:
    "The key is to distinguish between the notes you're playing and the sounds playing those notes. Example: our melodic house track.",
  head: ['PART', 'SOUND', 'MUSICAL ROLE'] as const,
  /** Takes the progression, the first chord, its notes and the key. */
  example: (progression: string, chord: string, notes: string, key: string) =>
    `Suppose our chord progression is ${progression}. When the ${chord} chord is playing, our melody could play ${notes}, or other notes from ${key}, depending on the musical effect we want.`,
  outro: "This is called layering, and it's a fundamental part of electronic music production.",
} as const;

export const LAYER_ROWS: readonly LayerRow[] = [
  { part: 'Chords', sound: 'Warm Pad', role: 'Creates emotion and atmosphere' },
  { part: 'Melody', sound: 'Synth Lead or Pluck', role: 'Creates a memorable hook' },
  { part: 'Bass', sound: 'Deep Synth Bass', role: 'Creates groove and energy' },
  { part: 'Extra harmony', sound: 'Electric Piano', role: 'Adds rhythmic movement' },
  { part: 'Drums', sound: 'Drum Rack', role: 'Provides the beat' },
];

export interface MelodyTest {
  name: string;
  body: string;
}

export const MELODY_TESTS_TITLE = 'Seven ways to test a melody';
export const MELODY_TESTS_NOTE =
  'If it fails a test, change one note or one rhythm and test again.';

export const MELODY_TESTS: readonly MelodyTest[] = [
  {
    name: 'The hum test.',
    body: 'Stop the track and hum it back. If you cannot, it is too complicated.',
  },
  {
    name: 'The loop test.',
    body: 'Loop it for two minutes. If it annoys you, simplify the rhythm.',
  },
  {
    name: 'The mute test.',
    body: 'Mute the chords. A good melody still suggests them on its own.',
  },
  {
    name: 'The sound test.',
    body: 'Play it on three different instruments. If it only works on one, the sound is doing the work.',
  },
  {
    name: 'The octave test.',
    body: 'Move it up and down an octave and keep the one that sits clear of the vocal and chords.',
  },
  {
    name: 'The reference test.',
    body: 'Play it straight after a track you love, at the same volume.',
  },
  { name: 'The next-day test.', body: 'Listen tomorrow with fresh ears before deciding.' },
];

/** Melody sketcher copy that is not tied to a generator. */
export const MELODY_COPY = {
  idle: 'Pick an idea above to write one over your chords, or click cells to write your own.',
  /** Takes the key title, e.g. "A Minor". */
  gridNote: (keyTitle: string) =>
    `Each bar is the same 16 steps as the chord rhythm, and the grid loops over the length you pick. Rows are the notes of ${keyTitle}, so every cell fits the key. Click cells to write, one note per step.`,
  ideasLabel: 'Write a new idea',
  ideasPlaceholder: 'Pick an idea',
  /** Buttons that change the idea you have. */
  again: {
    label: 'Try again',
    another: 'Another one',
    anotherHint: 'The same idea again, with new choices.',
    newNotes: 'New notes, same rhythm',
    newNotesHint: 'Keeps when each note plays and writes new notes that follow the chords.',
    newRhythm: 'New rhythm, same notes',
    newRhythmHint:
      'Keeps the notes in order and plays them on a new rhythm. A note that would clash on beat 1 or 3 moves to the nearest chord note.',
  },
  /** The "Match the loop" toggle. Takes the number of bars it writes. */
  match: (bars: number) => `Match the loop · ${bars} ${bars === 1 ? 'bar' : 'bars'}`,
  matchHint:
    'New ideas are as long as the chord loop, so they follow every chord. Loops longer than 4 bars get their first 4.',
  slots: {
    label: 'Keep ideas',
    keep: 'Keep',
    keepName: (slot: string) => `Keep as ${slot}`,
    loadName: (slot: string) => `Load idea ${slot}`,
    emptyName: (slot: string) => `Idea ${slot}, empty`,
    hint: 'Keep up to three ideas, then click A, B or C to hear each one with the loop.',
  },
} as const;

/** "Take it into your track": from the sketch to a clip in Live. */
export const MELODY_TO_TRACK = {
  title: 'Take it into your track',
  exportTitle: 'Export it',
  /** Takes the key title, e.g. "A Minor". */
  exportBody: (keyTitle: string) =>
    `Drag the file onto a new MIDI track in Live. Set the clip's scale to ${keyTitle} so any notes you add stay in key.`,
  soundTitle: 'Pick a sound',
  sounds: [
    { role: 'Lead', text: 'Drift with a saw wave and some Reverb. In Suite, Wavetable.' },
    {
      role: 'Pluck',
      text: 'Drift with a short amp envelope (fast decay, no sustain) and Delay. In Suite, Operator.',
    },
    {
      role: 'Stab',
      text: 'Simpler with a one-shot piano or organ chord sample: every note plays the whole chord, the classic house trick.',
    },
  ],
  placeTitle: 'Place it',
  placeBody:
    'Busy hooks go in the drop. Arps and long lines suit the intro and the breakdown. A counter-melody answers the lead in the second half of a section.',
  placeLinks: [
    { href: '/arrange?view=tension-and-drops', label: 'Breakdown, build-up and drop' },
    { href: '/arrange?view=call-and-response', label: 'Call and response' },
  ],
  variationTitle: 'Make bars 5 to 8',
  variationBody:
    'Write one 4-bar idea and keep it as A. Press New notes, same rhythm and keep the best as B. In Live, play A then B: an 8-bar phrase that answers itself.',
} as const;

/** Loop builder copy for the rhythm section. */
/** "Scale or chord?": the short explainer above the chord grid. It reads the current key. */
export const SCALE_VS_CHORD = {
  title: 'Scale or chord?',
  scaleLead: 'A scale is the set of notes you can use.',
  scaleBody: (key: string, count: number) =>
    `${key} has ${count}. You do not play them all at once: they are the palette.`,
  chordLead: 'A chord is a few of them played together.',
  chordBody: 'Start on any note of the scale and take every other one.',
  example: (start: string, notes: string, chord: string) =>
    `Start on ${start}: ${notes}. That is ${chord}.`,
  /** add9: the triad, then the extra note. Added, not from my notebooks. */
  exampleAdd: (start: string, notes: string, extra: string, chord: string) =>
    `Start on ${start}: ${notes}, plus ${extra}. That is ${chord}.`,
  /** sus2 and sus4: the triad, then the swap. Added, not from my notebooks. */
  exampleSus: (
    start: string,
    notes: string,
    out: string,
    into: string,
    sus: string,
    chord: string,
  ) => `Start on ${start}: ${notes}. Swap ${out} for ${into}: ${sus}. That is ${chord}.`,
  seven:
    'One scale gives you seven chords, one starting on each note. Pick one of the chord cards and the stacked notes light up here.',
  noChords:
    'This scale does not have seven notes, so stacking every other note does not give the usual chords. Use it for melodies.',
  bassNote: 'For a bass note, try the bottom note of the chord.',
  liveLabel: 'In Live',
  liveLead: 'In Live 12,',
  live: 'setting a clip to this scale highlights these notes in the piano roll, and devices with a scale switch follow it. It does not change notes you have already drawn.',
} as const;

/** What each chord type adds, for the line under the picker. Added, not from my notebooks. */
const CHORD_TYPES_COPY = {
  triad: {
    label: 'Triad',
    what: 'Triad: root, 3rd and 5th, every other note of the scale. The plain chord.',
  },
  seventh: {
    label: '7th',
    what: '7th: the triad plus the 7th. Smoother and richer, the classic house and soul sound.',
  },
  add9: {
    label: 'add9',
    what: 'add9: the triad plus the 9th. Open and airy, without a 7th.',
  },
  sus2: {
    label: 'sus2',
    what: 'sus2: the 2nd replaces the 3rd. Neither major nor minor, so it sounds open and floating.',
  },
  sus4: {
    label: 'sus4',
    what: 'sus4: the 4th replaces the 3rd. It leans back toward the plain chord, so try it just before one.',
  },
  ninth: {
    label: '9th',
    what: '9th: the 7th chord plus the 9th. Lush and full, like deep house keys and pads. It already has five notes, so the House stack adds no extra root.',
  },
} as const satisfies Record<ChordType, { label: string; what: string }>;

/**
 * The chord type picker above the chord grid. Added while building the site, not from my
 * notebooks (the House stack switch beside it is from my notebooks).
 */
export const CHORD_TYPE_COPY = {
  label: 'Chord type',
  source: 'Added',
  houseStack: 'House stack: octave on top',
  types: CHORD_TYPES_COPY,
  fallbackNote:
    'Where it would clash, a chord keeps its plain version and the line under the cards says why.',
  /** The small line on a card whose chord fell back, e.g. "No add9: F is a half step above E, too harsh." */
  why: (type: ChordType, root: string, w: Unavailable): string => {
    const label = CHORD_TYPES_COPY[type].label;
    const reason = (() => {
      switch (w.interval) {
        case 'fifth':
          return `the 5th, ${w.note}, is ${w.semis < 7 ? 'flat' : 'sharp'}`;
        case 'ninth':
        case 'second':
          return w.semis === 1
            ? `${w.note} is a half step above ${root}, too harsh`
            : `${w.note} is not a whole step above ${root}`;
        case 'fourth':
          return w.semis === 6
            ? `${w.note} is a tritone above ${root}, too tense`
            : `${w.note} is not a perfect 4th above ${root}`;
        case 'third':
          return `the 3rd, ${w.note}, is neither major nor minor`;
        case 'seventh':
          return `the 7th, ${w.note}, is not a usual 7th`;
      }
    })();
    return `No ${label}: ${reason}.`;
  },
} as const;

export const RHYTHM_COPY = {
  loadHint:
    'Pick a starting loop in the Loops view to load it here. The lit chord is the one playing.',
  gridLink: 'New to the grid? Read Rhythm basics on the Drums page.',
  gridHref: '/drums?view=grid-basics',
  chordsLabel: '1 · Chords: what the loop plays',
  rhythmLabel: '2 · Rhythm: when the chord hits inside each bar',
  stripNote:
    'One bar of the clip, as Live’s note editor shows it: 16 steps, four per beat. Each chord is three stacked notes, as long as it rings.',
  changeLabel: '3 · Length: how many bars each chord lasts',
  exportLabel: '4 · Take it to Live',
  barMapNote:
    'The next eight bars as Live’s Arrangement View shows them: one clip per chord, as long as the chord lasts.',
} as const;

export interface MidiEffect {
  name: string;
  color: string;
  what: string;
  use: string;
  /** Extra line that depends on the current key or chord. */
  live?: 'chord' | 'scale';
}

/** Live's MIDI effects, in the prototype's order. */
export const MIDI_EFFECTS: readonly MidiEffect[] = [
  {
    name: 'Chord',
    color: 'var(--color-amber)',
    what: 'Adds up to six extra notes to every note you play, so one key plays a whole chord.',
    use: 'Each Shift knob is one added note, set in semitones above the key you press.',
    live: 'chord',
  },
  {
    name: 'Scale',
    color: 'var(--color-green)',
    what: 'Moves any note that is outside the scale onto a note that is in it. You cannot play a wrong note.',
    use: 'Put it after Chord so the added notes are corrected too.',
    live: 'scale',
  },
  {
    name: 'Arpeggiator',
    color: 'var(--color-blue)',
    what: 'Takes the notes of a held chord and plays them one after another as a rhythmic pattern.',
    use: 'Hold a chord from the Finder view and try the Up, Down and Random styles. Rate sets the note speed.',
  },
  {
    name: 'Note Length',
    color: 'var(--color-pink)',
    what: 'Changes how long each note lasts, whatever you played.',
    use: 'Set it short to turn held chords into stabs, like the off-beat rhythm in the loop builder.',
  },
  {
    name: 'Velocity',
    color: 'var(--color-violet)',
    what: 'Changes how hard each note hits. It can add small random differences.',
    use: 'A little randomness on hats or stabs makes a programmed part feel played.',
  },
  {
    name: 'Pitch',
    color: 'var(--color-yellow)',
    what: 'Moves every note up or down by a set amount.',
    use: 'Use it to shift a part by an octave, or to try a loop in a new key without redrawing it.',
  },
  {
    name: 'Random',
    color: 'var(--color-orange)',
    what: 'Moves notes to other pitches by chance.',
    use: 'Follow it with Scale so the random notes stay in key. Good for happy accidents.',
  },
  {
    name: 'CC Control',
    color: '#D8B48A',
    what: 'Sends controller messages to outside hardware.',
    use: 'You can ignore it unless you connect a hardware synth.',
  },
];

export const MIDI_FX_COPY = {
  /** Takes the chord name and the shifts, e.g. "Am", "+3, +7, +12". */
  chord: (chordName: string, shifts: string) =>
    `For ${chordName}: set the Shift knobs to ${shifts} semitones.`,
  chordNone: 'Pick a seven-note scale above to see Shift values for a chord.',
  /** Takes the key title, e.g. "A Minor". */
  scale: (keyTitle: string) =>
    `For this page: set Scale to ${keyTitle}. In Live 12 you can also switch on the device’s scale button so it follows the clip’s scale.`,
  chainLabel: 'A chain to try',
  chainNote: 'MIDI effects go before the instrument. They change the notes, not the sound.',
  /** Title of the two comparisons when they get their own panel under the chain. */
  comparedTitle: 'Two comparisons',
} as const;

/** One of Live's other MIDI effects, as a single plain-English line. */
export interface MidiEffectBrief {
  /** Device name exactly as Live shows it. */
  name: string;
  source: TipSource;
  meaning: string;
}

/**
 * The rest of Live's MIDI effects, the ones without a card above. All of them come with
 * Live 12 Standard (several are built-in Max for Live devices), so none is tagged SUITE.
 */
export const MIDI_FX_REST_COPY = {
  title: "The rest of Live's MIDI effects",
  /** The owner's line, highlighted. */
  useful:
    'For your song, the useful ones are Note Length, Scale, Chord, Velocity and Arpeggiator. The rest can wait.',
  mpeTitle: 'For MPE controllers',
  mpe: 'MPE (MIDI Polyphonic Expression) instruments let you independently bend pitch, slide, and modulate pressure or timbre for each note in a chord, rather than applying changes globally across all notes. Unlike standard MIDI controllers that mostly capture initial velocity and global controls, MPE maps continuous finger movements across multiple axes per note.',
} as const;

export const MIDI_FX_REST: readonly MidiEffectBrief[] = [
  {
    name: 'Envelope MIDI',
    source: 'added',
    meaning:
      'A modulator. Each note you play starts an envelope that moves any control you map it to, such as a filter cutoff.',
  },
  {
    name: 'Expression Control',
    source: 'added',
    meaning:
      'A modulator. Turns velocity, the mod wheel, pitch bend or pressure into movement on any control you map.',
  },
  {
    name: 'MIDI Effect Rack',
    source: 'added',
    meaning:
      'A container that holds several MIDI effects together, so you can save a chain as one device.',
  },
  {
    name: 'MIDI Monitor',
    source: 'added',
    meaning:
      'Shows the MIDI coming in. Use it to check what a controller or clip is actually sending.',
  },
  {
    name: 'Note Echo',
    source: 'added',
    meaning: 'An echo for notes: it repeats each note you play in time, each repeat quieter.',
  },
  {
    name: 'Rotating Rhythm Generator',
    source: 'notes',
    meaning:
      'Makes rhythmic patterns by rotating a circular set of steps. A creative tool for drum and percussion ideas.',
  },
  {
    name: 'Shaper MIDI',
    source: 'added',
    meaning:
      'A modulator. Draw a shape with breakpoints and it moves any control you map, over and over.',
  },
];

/** Shown under the MPE paragraph. */
export const MIDI_FX_MPE: readonly MidiEffectBrief[] = [
  {
    name: 'MPE Control',
    source: 'added',
    meaning:
      'Reshapes the per-note pressure, slide and pitch bend from an MPE controller before it reaches the instrument.',
  },
  {
    name: 'Expressive Chords',
    source: 'notes',
    meaning:
      'A chord tool built for MPE instruments, where each note in a chord can be bent or shaped separately. A free Pack for Live 12.2 or later. Skip it for now.',
  },
];

export interface FxComparison {
  title: string;
  items: readonly { name: string; body: string; example?: string }[];
  /** The owner's one-line summary, highlighted. */
  summary?: string;
}

/** The owner's two little comparison tables. The Chord example uses Live's octave numbering. */
export const FX_COMPARISONS: readonly FxComparison[] = [
  {
    title: 'Scale vs Chord',
    items: [
      {
        name: 'Scale',
        body: 'Keeps incoming MIDI notes within a selected musical scale. Notes outside the scale are mapped to notes within it. Useful when experimenting with melodies.',
        example: 'Set it to A Minor.',
      },
      {
        name: 'Chord',
        body: 'Automatically adds extra notes to the ones you play.',
        example:
          "Play A2 with shifts of +3 and +7 semitones. Result: A2 + C3 + E3, an A minor chord (Live's numbering).",
      },
    ],
    summary: 'Scale controls which notes are played; Chord adds notes to create harmony.',
  },
  {
    title: 'Piano Roll Scale vs the Scale effect',
    items: [
      {
        name: 'Piano Roll Scale',
        body: 'Highlights or shows the notes belonging to your chosen scale.',
      },
      {
        name: 'Scale MIDI Effect',
        body: 'Actually changes incoming MIDI notes to fit the configured scale.',
      },
    ],
  },
];

export interface ChainStep {
  name: string;
  body: string;
  color: string;
}

export const MIDI_FX_CHAIN: readonly ChainStep[] = [
  { name: 'Chord', body: 'One key becomes a chord', color: 'var(--color-amber)' },
  { name: 'Scale', body: 'Every note pulled into key', color: 'var(--color-green)' },
  { name: 'Arpeggiator', body: 'The chord becomes a pattern', color: 'var(--color-blue)' },
  { name: 'Instrument', body: 'Only now is there sound', color: 'var(--color-ink)' },
];

/** The hero at the top of the page. */
export const CHORDS_HERO = {
  tag: 'Chord finder',
  title: 'Pick a key.',
  highlight: 'Get chords that work.',
  intro:
    'Every chord below already belongs to the key you choose, so anything you try will fit. Click a chord to hear it and see which notes to draw in the piano roll.',
} as const;

/** Panel titles and tab labels of the v3 views (?view=) that are not section headings. */
export const CHORDS_GUIDE = {
  key: 'Key',
  root: 'Root',
  mode: 'Mode',
  notes: 'Notes',
  /** The last cell of the mode row: opens the Scales view. */
  allScales: 'All scales',
  keyboard: 'Keyboard',
  fallbacks: 'Kept plain',
  builder: 'Rhythm guide',
  rhythmsTab: 'Four rhythms',
  lengthTab: 'Chord length',
  melody: 'Melody guide',
  notesTab: 'Notes',
  tipsTab: 'Tips',
  /** The melody tips as their own panel under the sketch, where "Writing one" would be unclear. */
  melodyTipsPanel: 'Writing a melody',
  testsTab: 'Tests',
  liveTab: 'In Live',
  midiFx: 'More MIDI effects',
  restTab: 'The rest',
  compareTab: 'Compared',
  loopNow: 'In the loop',
  loopNowNone: 'Your own loop',
  loopNowEdited:
    'You have edited this loop in the builder, so it matches no starting loop. Pick a row to load one.',
  openBuilder: 'Edit it in the builder',
  loopTips: 'Tips',
  startFrom: 'Start from',
  scalesInUse: 'In use',
} as const;

/**
 * The old one-page anchors (/chords#melody) and the view that now holds each section, so old
 * links and bookmarks still land in the right place.
 */
export const CHORDS_OLD_ANCHORS: Readonly<Record<string, string>> = {
  finder: 'finder',
  loops: 'loops',
  rhythm: 'builder',
  chordgrid: 'builder',
  circle: 'circle',
  melody: 'melody',
  midifx: 'midi-effects',
  scales: 'scales',
};

/** Section headings and intros, in page order. Titles ending in "in"/"from" take the key or root. */
export const CHORDS_SECTIONS = {
  loops: {
    tag: 'Progressions',
    title: 'Starting loops in',
    intro: 'Select a row to hear it and load it into the loop builder. The chords follow your key.',
  },
  rhythm: {
    tag: 'Rhythm',
    title: 'Give the chords a rhythm',
    intro:
      'Choose when each chord hits and how long it lasts. Try the four rhythm examples below the builder.',
    tipsTitle: 'How long should a chord last?',
  },
  melody: {
    tag: 'Melody',
    title: 'Sketch a melody over the loop',
    intro:
      'A short idea of one to four bars. Try a method, listen with the chords, then change one note at a time.',
    tipsTitle: 'Writing one',
  },
  midiFx: {
    tag: 'MIDI effects',
    title: "Live's MIDI effects, explained",
    intro:
      'These change the notes before they reach the instrument. Chord and Scale do in Live what this page does in the browser.',
  },
  scales: {
    tag: 'Charts',
    title: 'Every scale in Live, from',
    intro:
      'Each row lays the scale across all 12 semitones. Filled cells are in the scale and the outlined cell is the root. Press Use this to load a scale into the whole page.',
  },
} as const;

// Chords on the grid (moved here from the Drums page's rhythm basics)

export interface ChordRhythmRow {
  name: string;
  grid: string;
  /** 16th steps where the chord is struck. */
  hits: readonly number[];
  /** How many 16ths each chord lasts. */
  len: number;
  note: string;
}

export const CHORDS_ON_GRID = {
  title: 'Hear it first: one chord, four rhythms',
  meta: 'Each strip is one bar',
  body: 'Each strip is one bar of a MIDI clip, as Live’s note editor shows it: 16 steps, four per beat, with the beat numbers on top. The chord is three stacked notes, as long as it rings, and the lane under it is the kick on every beat. The same chord plays in all four strips.',
  highlight: 'The notes never change. Only where they land does.',
  play: 'Hear it',
  legend: { chord: 'Chord notes, as long as they ring', kick: 'Kick, on every beat' },
  use: 'Use this rhythm',
  inUse: 'In the loop',
  basics: 'New to the grid? Start with',
  basicsLink: 'Rhythm basics on the Drums page',
};

export const CHORD_RHYTHM_ROWS: readonly ChordRhythmRow[] = [
  {
    name: 'Held',
    grid: '1 hit a bar',
    hits: [0],
    len: 15,
    note: 'One long chord for the whole bar. No rhythm of its own, so the drums do all the moving. Good for breakdowns and pads.',
  },
  {
    name: 'On every beat',
    grid: '4 hits · on the beats (1/4 grid)',
    hits: [0, 4, 8, 12],
    len: 3,
    note: 'A chord on each beat, right with the kick. Strong and simple, but it competes with the kick for space.',
  },
  {
    name: 'Off-beat stabs',
    grid: '4 hits · between the beats (1/8 grid)',
    hits: [2, 6, 10, 14],
    len: 1,
    note: 'A short chord on each "and", in the gaps between kicks. Kick and chord take turns. This is the classic house stab.',
  },
  {
    name: '3-3-2 push',
    grid: '6 hits · off the beats (1/16 grid)',
    hits: [0, 3, 6, 8, 11, 14],
    len: 2,
    note: 'Only the 1/16 grid can do this one. The hits fall three, three and two steps apart, so they slide against the kick.',
  },
];

// The owner's notes on the scales, for the scale chart.

/** What the owner's notes say about one of Live's scales. */
export interface ScaleNote {
  /** Replaces the chart's vibe line: the owner's character or meaning first. */
  vibe?: string;
  /** The owner's "Useful for" column. */
  usefulFor?: string;
  /** The owner's meaning for a family of specialised scales, shown under the existing vibe line. */
  family?: string;
}

export const SCALE_NOTES_COPY = {
  kicker: 'Notes',
  caveat:
    'The character lines, the “Useful for” lines and the meanings of the specialised scales come from my notebooks. These are associations, not guarantees.',
  usefulFor: 'Useful for:',
} as const;

const DIMINISHED = 'Symmetrical scales used for tension and unusual harmonies';
const LYDIAN_ALTERED = 'Bright or jazzy scales with altered notes';
const JAPANESE = 'Pentatonic scales associated with Japanese musical traditions';
const BALINESE = 'Scales adapted from Balinese musical traditions';
const MESSIAEN = 'Symmetrical scales used in experimental and 20th-century composition';

/**
 * Keyed by Live's scale names exactly as in src/theory/scales.ts. The notes say
 * "Hirojoshi" and "Natural Minor"; Live calls them Hirajoshi and Minor.
 */
export const SCALE_NOTES: Readonly<Record<string, ScaleNote>> = {
  Major: {
    vibe: 'Bright, happy, uplifting. Also called Ionian',
    usefulFor: 'Uplifting house, pop',
  },
  Minor: {
    vibe: 'Emotional, melancholic, dark. Also called Aeolian',
    usefulFor: 'Melodic house, techno',
  },
  Dorian: {
    vibe: 'Minor but warmer, funky. A house favourite',
    usefulFor: 'Groovy, soulful house',
  },
  Mixolydian: {
    vibe: 'Bright, playful, bluesy. Major with a flat 7th',
    usefulFor: 'Funky, disco house',
  },
  Lydian: {
    vibe: 'Dreamy, floating, magical. Major with a raised 4th',
    usefulFor: 'Atmospheric melodies',
  },
  Phrygian: { vibe: 'Dark, mysterious, tense, with a flat 2nd', usefulFor: 'Dark techno' },
  Locrian: {
    vibe: 'Unstable, dissonant. Rarely used as a home key',
    usefulFor: 'Experimental music',
  },
  'Minor Pentatonic': {
    vibe: 'Simple, soulful, expressive. Five safe notes of minor',
    usefulFor: 'Catchy melodies',
  },
  'Major Pentatonic': {
    vibe: 'Bright, open, simple. Five safe notes of major',
    usefulFor: 'Playful melodies',
  },
  'Minor Blues': {
    vibe: 'Bluesy, gritty, expressive. Minor pentatonic plus one passing note',
    usefulFor: 'Funk, blues-inspired house',
  },
  'Harmonic Minor': {
    vibe: 'Dramatic, tense. Minor with a raised 7th',
    usefulFor: 'Cinematic electronic music',
  },
  'Melodic Minor': {
    vibe: 'Sophisticated minor sound. Minor with a raised 6th and 7th',
    usefulFor: 'Jazz-influenced house',
  },

  'Whole Tone': { vibe: 'Evenly spaced notes creating a floating, unresolved sound' },
  'Half-whole Dim.': { family: DIMINISHED },
  'Whole-half Dim.': { family: DIMINISHED },
  'Harmonic Major': { vibe: 'Major scale with a darker harmonic twist: a flat 6th' },
  'Dorian #4': { vibe: 'Dorian with a raised fourth, adding tension' },
  'Phrygian Dominant': {
    vibe: 'Dramatic, with a distinctive Middle Eastern-influenced character. Flat 2nd against a major 3rd',
  },
  'Lydian Augmented': { family: LYDIAN_ALTERED },
  'Lydian Dominant': { family: LYDIAN_ALTERED },
  'Super Locrian': { vibe: 'Highly tense altered scale often used in jazz' },
  '8-Tone Spanish': { vibe: 'An eight-note scale with distinctive chromatic colours' },
  Bhairav: { family: 'Associated with Indian classical musical traditions' },
  'Hungarian Minor': { family: 'Associated with Eastern European musical traditions' },
  Hirajoshi: { family: JAPANESE },
  'In-Sen': { family: JAPANESE },
  Iwato: { family: JAPANESE },
  Kumoi: { family: JAPANESE },
  'Pelog Selisir': { family: BALINESE },
  'Pelog Tembung': { family: BALINESE },
  'Messiaen 3': { family: MESSIAEN },
  'Messiaen 4': { family: MESSIAEN },
  'Messiaen 5': { family: MESSIAEN },
  'Messiaen 6': { family: MESSIAEN },
  'Messiaen 7': { family: MESSIAEN },
};
