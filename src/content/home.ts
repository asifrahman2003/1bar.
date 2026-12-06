/**
 * @file src/content/home.ts
 * @author Asifur Rahman
 * @description Copy and data for the Home page, word for word from the prototype
 * (reference/prototype/Main.dc.html).
 */

export const HERO = {
  kicker: 'FROM FIRST LOOP TO FINISHED TRACK',
  headline: ['Everything', 'you need to', 'finish a track.'] as const,
  intro:
    'Chords, drums, arrangement, recording and mixing, plus the notes I keep while learning, laid out in the order you build a track in Ableton Live.',
  primary: { label: 'Start with a key and some chords', href: '/chords' },
  playLabel: 'Play a beat',
  stopLabel: 'Stop the beat',
} as const;

export interface PageCard {
  label: string;
  title: string;
  text: string;
  href: string;
  color: string;
}

/** One card per page, under the hero. */
export const PAGE_CARDS: readonly PageCard[] = [
  {
    label: 'CHORDS',
    title: 'Chords and scales',
    text: 'Pick a key and get the chords that fit, then build a loop with rhythm and melody. Also MIDI effects and a chart of 35 scales.',
    href: '/chords',
    color: '#FFB32C',
  },
  {
    label: 'DRUMS',
    title: 'Drum patterns',
    text: 'Fourteen styles you can play and edit, a working mixer, and the grid and syncopation explained.',
    href: '/drums',
    color: '#F598B4',
  },
  {
    label: 'ARRANGE',
    title: 'Arrangement',
    text: 'How a loop becomes a song: layout, breakdowns, build-ups and drops, automation, and call and response.',
    href: '/arrange',
    color: '#FF8A4C',
  },
  {
    label: 'SAMPLING & VOCALS',
    title: 'Sampling and vocals',
    text: "Simpler's three modes, chopping techniques, acapella sampling, and a vocal chain from first take to finished.",
    href: '/sampling',
    color: '#F2E55C',
  },
  {
    label: 'SYNTHS',
    title: 'Synths and sound',
    text: 'A playable synth with oscillator, filter, envelope and LFO, plus waveform and frequency charts.',
    href: '/synths',
    color: '#B79CF5',
  },
  {
    label: 'MIX',
    title: 'Mix, plugins and gear',
    text: 'A project template with a device chain per track, EQ suggestions, plugins and hardware.',
    href: '/mix',
    color: '#7EE0B0',
  },
  {
    label: 'LIBRARY',
    title: 'Browser and samples',
    text: "A map of Live's browser so you know where everything is, and every sample site in one place.",
    href: '/library',
    color: '#7CC4F5',
  },
  {
    label: 'MY NOTES',
    title: 'My notebooks',
    text: 'What I have written down while learning: my three notebooks and the study guides I added after, with drawings and the shortcuts each one uses.',
    href: '/notes',
    color: '#D8B48A',
  },
];

export const PROCESS_SECTION = {
  tag: 'Process',
  title: 'Producing a track, start to finish',
  intro: 'Nine stages, in the order I work through a track. Pick a stage to see what to do in it.',
} as const;

export const NOTES_SECTION = {
  tag: 'My notes',
  title: 'The short version of my notebooks',
  link: { label: 'Open all notes', href: '/notes' },
} as const;

/**
 * The short version of the notebooks: three cards in the order you make a track
 * (Write, Build, Finish). Each one ends with its key idea and a link to the full note.
 */
export interface DigestCard {
  stage: 'Write' | 'Build' | 'Finish' | 'Basics';
  /** Stage colour, matching the page cards above. */
  color: string;
  source: string;
  title: string;
  /** The key idea, shown highlighted at the bottom of the card. */
  tip: string;
  /** The full note on the My notes page. */
  href: string;
}

/** "Synth building blocks", from Music Production 2. */
export const SYNTH_BLOCKS = {
  stage: 'Write',
  color: 'var(--color-violet)',
  source: 'Music production 2',
  title: 'Synth building blocks',
  blocks: [
    { lead: 'Oscillator.', text: 'The throat. It makes the sound.' },
    { lead: 'Filter.', text: 'The kitchen strainer. It keeps some frequencies.' },
    { lead: 'Envelope.', text: 'Shapes the sound over time (ADSR).' },
    { lead: 'LFO.', text: 'A pendulum that moves another knob.' },
  ],
  tip: 'Learn what each module does and you can get the sound you want from any synth.',
  href: '/notes#synth-basics',
} as const satisfies DigestCard & Record<string, unknown>;

/** "Seven effects for a first build", from Music Production 3. */
export const FIRST_BUILD = {
  stage: 'Build',
  color: 'var(--color-orange)',
  source: 'Music production 3',
  title: 'Seven effects for a first build',
  effects: [
    'EQ Eight',
    'Compressor (sidechain)',
    'Drum Buss',
    'Saturator',
    'Reverb',
    'Delay',
    'Utility',
  ],
  tip: 'Add an effect only when you can hear what is missing without it.',
  href: '/notes#audio-effects-by-job',
} as const satisfies DigestCard & Record<string, unknown>;

/** "Mixing order", from Music Production 1. */
export const MIXING_ORDER = {
  stage: 'Finish',
  color: 'var(--color-green)',
  source: 'Music production 1',
  title: 'Mixing order',
  steps: [
    { lead: 'Volume.', text: 'Faders first, before any effect.' },
    { lead: 'EQ.', text: 'High-pass what you do not need, shelf up the shimmer.' },
    { lead: 'Compression.', text: 'Threshold down, output up, for wide dynamics.' },
    { lead: 'Delay and reverb.', text: 'Dry/wet sets how much.' },
    { lead: 'Automation.', text: 'Filter sweeps into a drop, fade-outs.' },
  ],
  tip: 'Ask what can come down, not what to boost.',
  href: '/notes#mixing-and-automation',
} as const satisfies DigestCard & Record<string, unknown>;

/** "Audio basics", from the study guide notes. Lines taken from those notes. */
export const AUDIO_BASICS = {
  stage: 'Basics',
  color: 'var(--color-blue)',
  source: 'Audio basics',
  title: 'Audio in five ideas',
  ideas: [
    { lead: 'Frequency.', text: 'How often the wave repeats each second. You hear it as pitch.' },
    { lead: 'Amplitude.', text: 'The height of the wave. You hear it as loudness.' },
    { lead: 'Headroom.', text: 'Keep every track peaking well below 0 dBFS.' },
    { lead: 'Buffer size.', text: 'Small to record, big to mix.' },
    { lead: 'Low end.', text: 'Keep kick and bass in the centre and in mono.' },
  ],
  tip: 'Frequency is pitch. Amplitude is loudness. Everything else builds on those two.',
  href: '/notes#what-sound-is',
} as const satisfies DigestCard & Record<string, unknown>;

export const DIGEST_LINK_LABEL = 'Read the note';

/** The row under the cards that links to every group of notes. */
export const NOTE_GROUPS_LABEL = 'All notes by group';

export const SHORTCUTS_TITLE = 'The Ableton Live keys I use most';

/** Live shortcuts from my notes (macOS). */
export const SHORTCUTS: readonly { label: string; keys: string }[] = [
  { label: 'Session / Arrangement view', keys: 'Tab' },
  { label: 'Draw mode', keys: 'B' },
  { label: 'Loop the selection', keys: 'Cmd L' },
  { label: 'New MIDI track', keys: 'Cmd Shift T' },
  { label: 'New audio track', keys: 'Cmd T' },
  { label: 'Quantize to the grid', keys: 'Cmd Shift U' },
  { label: 'Consolidate into one clip', keys: 'Cmd J' },
  { label: 'Group tracks', keys: 'Cmd G' },
  { label: 'Deactivate clip or notes', keys: '0' },
  { label: 'Automation view', keys: 'A' },
  { label: 'Computer keyboard as MIDI', keys: 'M' },
  { label: 'Export audio', keys: 'Cmd Shift R' },
];

export const LESSONS_SECTION = {
  tag: 'Lessons',
  title: "Go deeper with Ableton's free lessons",
  intro:
    "Ableton's Learning Music site teaches each topic in the browser. Each chapter is matched to the part of this site it backs up.",
} as const;

const LEARNING_MUSIC = 'https://learningmusic.ableton.com';
const LEARNING_SYNTHS = 'https://learningsynths.ableton.com/';

/** Ableton's free lessons, each linked to its own chapter and paired with the part of this site it backs up. */
export const LESSONS: readonly { kicker: string; title: string; pairs: string; url: string }[] = [
  {
    kicker: 'LEARNING MUSIC',
    title: 'Getting started',
    pairs: 'The track process',
    url: `${LEARNING_MUSIC}/index.html`,
  },
  {
    kicker: 'LEARNING MUSIC',
    title: 'Beats',
    pairs: 'Drum patterns',
    url: `${LEARNING_MUSIC}/make-beats/make-beats.html`,
  },
  {
    kicker: 'LEARNING MUSIC',
    title: 'Notes and scales',
    pairs: 'Key picker',
    url: `${LEARNING_MUSIC}/notes-and-scales/notes-and-scales.html`,
  },
  {
    kicker: 'LEARNING MUSIC',
    title: 'Chords',
    pairs: 'Chord finder, Progressions',
    url: `${LEARNING_MUSIC}/chords/chords.html`,
  },
  {
    kicker: 'LEARNING MUSIC',
    title: 'Basslines',
    pairs: 'Process: Bass',
    url: `${LEARNING_MUSIC}/make-basslines/make-basslines.html`,
  },
  {
    kicker: 'LEARNING MUSIC',
    title: 'Melodies',
    pairs: 'Process: Melody',
    url: `${LEARNING_MUSIC}/make-melodies/make-melodies.html`,
  },
  {
    kicker: 'LEARNING MUSIC',
    title: 'Song structure',
    pairs: 'Arrange',
    url: `${LEARNING_MUSIC}/song-structure/song-structure.html`,
  },
  {
    kicker: 'LEARNING MUSIC',
    title: 'Advanced topics',
    pairs: 'Scale chart',
    url: `${LEARNING_MUSIC}/advanced-topics/advanced-topics.html`,
  },
  {
    kicker: 'LEARNING SYNTHS',
    title: 'Oscillators, filters, envelopes, LFOs',
    pairs: 'Synth building blocks',
    url: LEARNING_SYNTHS,
  },
];
