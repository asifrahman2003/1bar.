/**
 * Copy for the Chords page sections that are plain content: tips cards, the melody
 * tests and Live's MIDI effects. Taken word for word from reference/prototype/Chords.dc.html.
 */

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
    body: 'Three to five notes is plenty. Try the minor pentatonic from the scale chart below.',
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
  idle: 'Pick a method above to write an idea, or click cells to write your own.',
  /** Takes the key title, e.g. "A Minor". */
  gridNote: (keyTitle: string) =>
    `Each bar is the same 16 steps as the chord rhythm, and the grid loops over the length you pick. Rows are the notes of ${keyTitle}, so every cell fits the key. Click cells to write, one note per step.`,
} as const;

/** Loop builder copy for the rhythm section. */
export const RHYTHM_COPY = {
  loadHint:
    'Press the play button on any starting loop above to load it here. The lit chord is the one sounding.',
  gridLink: 'New to the grid? Read Rhythm basics on the Drums page.',
  gridHref: '/drums#gridbasics',
  rhythmLabel: 'Chord rhythm · where the chord hits inside one bar',
  stripNote: 'This strip is one bar: 16 steps, four per beat. It repeats every bar.',
  changeLabel: 'Change chord every · how many bars each chord lasts',
  barMapNote: 'The row above shows the next eight bars and which chord is in each.',
  legend: {
    hit: 'Chord is struck',
    held: 'Still ringing',
    rest: 'Silence',
    playhead: 'Playhead',
  },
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
    use: 'Hold a chord from the finder above and try the Up, Down and Random styles. Rate sets the note speed.',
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
} as const;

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

/** Section headings and intros, in page order. Titles ending in "in"/"from" take the key or root. */
export const CHORDS_SECTIONS = {
  loops: {
    tag: 'Progressions',
    title: 'Starting loops in',
    intro:
      'Each row is a pattern of scale steps, spelled out in your key. Change the key above and they all follow.',
  },
  rhythm: {
    tag: 'Rhythm',
    title: 'Give the chords a rhythm',
    intro:
      'The same chords feel different depending on when they hit and how long each one lasts. Pick both, then play the loop.',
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
  title: 'Chords on the grid',
  meta: 'Same chord, four rhythms',
  body: 'The grid is not only for drums. Here is one chord placed four ways, from the coarsest grid to the finest.',
  highlight: 'The notes never change. Only where they land does.',
  play: 'Hear it',
  legend: { struck: 'Chord is struck', ringing: 'Still ringing', kick: 'Where the kick is' },
  use: 'Use this rhythm',
  inUse: 'In the loop',
  basics: 'New to the grid? Start with',
  basicsLink: 'Rhythm basics on the Drums page',
};

export const CHORD_RHYTHM_ROWS: readonly ChordRhythmRow[] = [
  {
    name: 'Held',
    grid: 'One note per bar',
    hits: [0],
    len: 15,
    note: 'One long chord for the whole bar. No rhythm of its own, so the drums do all the moving. Good for breakdowns and pads.',
  },
  {
    name: 'On every beat',
    grid: '1/4 grid',
    hits: [0, 4, 8, 12],
    len: 3,
    note: 'A chord on each beat, right with the kick. Strong and simple, but it competes with the kick for space.',
  },
  {
    name: 'Off-beat stabs',
    grid: '1/8 grid',
    hits: [2, 6, 10, 14],
    len: 1,
    note: 'A short chord on each "and", in the gaps between kicks. Kick and chord take turns. This is the classic house stab.',
  },
  {
    name: '3-3-2 push',
    grid: '1/16 grid',
    hits: [0, 3, 6, 8, 11, 14],
    len: 2,
    note: 'Only the 1/16 grid can do this one. The hits fall three, three and two steps apart, so they slide against the kick.',
  },
];

/** Per-cell state of a chord row: struck, still ringing, or empty. */
export function chordRowCells(
  row: Pick<ChordRhythmRow, 'hits' | 'len'>,
): ('hit' | 'held' | null)[] {
  return Array.from({ length: 16 }, (_, q) => {
    if (row.hits.includes(q)) return 'hit';
    return row.hits.some((h) => q > h && q < h + row.len) ? 'held' : null;
  });
}
