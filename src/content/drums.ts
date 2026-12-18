/**
 * @file src/content/drums.ts
 * @author Asifur Rahman
 * @description Copy and data for the Drums page, ported word for word from
 * reference/prototype/Drums.dc.html.
 */

import { DRUM_ROWS, DRUM_ROW_IDS, type DrumRow } from './drumPatterns';

/** Mixer strips: the drum rows, the chords and the main output. */
type StripId = DrumRow | 'ch' | 'm';

export interface TipCard {
  /** "notes" = from the owner's notes; "added" = added by the site. */
  source: 'notes' | 'added';
  title: string;
  body: string;
}

export const TIP_SOURCE_LABEL: Record<TipCard['source'], { label: string; color: string }> = {
  notes: { label: 'Notes', color: 'var(--color-amber)' },
  added: { label: 'Added', color: 'var(--color-blue)' },
};

export const BUILD_WAYS_TITLE = 'Six ways to build the drums';

export const BUILD_WAYS: readonly TipCard[] = [
  {
    source: 'notes',
    title: 'Draw it in a Drum Rack',
    body: 'Insert a 4-bar MIDI clip, press B for draw mode, set the grid to 1/16. Kick first, then clap, then hats.',
  },
  {
    source: 'notes',
    title: 'Layer an audio loop on top',
    body: 'Drag a top loop from Packs or Splice over your MIDI drums for texture and movement.',
  },
  {
    source: 'notes',
    title: 'Chop a loop',
    body: 'Select the beats you do not want and press 0 to mute them, or load the loop in Simpler and slice it by beat.',
  },
  {
    source: 'notes',
    title: 'Rebuild from a reference',
    body: 'Low-pass the reference at about 150 Hz to hear only kick and bass. Match the kick first, then the off-beat hat, then the clap.',
  },
  {
    source: 'notes',
    title: 'Accent with velocity',
    body: 'Hit the downbeats harder and the notes between softer. The pattern stays the same and the groove appears.',
  },
  {
    source: 'notes',
    title: 'Swap one sound at a time',
    body: 'Search the browser for a new snare and drop it on the pad. Change one cell, listen, repeat.',
  },
];

export const ROW_TIPS_TITLE = 'Claps, shakers and percs';

/** How to use the three rows the prototype did not have. Added by the site, not from the notes. */
export const ROW_TIPS: readonly TipCard[] = [
  {
    source: 'added',
    title: 'Clap: on 2 and 4',
    body: 'Put the clap on beats 2 and 4. Use it in place of the snare for house and tech house, or layer it on the snare for a bigger hit and turn one of them down.',
  },
  {
    source: 'added',
    title: 'Shaker: 16ths for drive',
    body: 'Run a shaker on every 16th to push the beat along. Keep it quiet. In Live, lower the velocity of the 16ths that fall between the 8th notes, so the off-beats stand out.',
  },
  {
    source: 'added',
    title: 'Perc: fill the gaps',
    body: 'Place perc hits where the kick and clap are silent, between the beats. Two or three a bar is enough. Keep the same pattern going and it becomes part of the groove.',
  },
];

// ---------------------------------------------------------------------------
// Beats, bars and the grid
// ---------------------------------------------------------------------------

export const GRID_BASICS = {
  tag: 'Rhythm basics',
  title: 'Beats, bars and the grid',
  intro:
    'What 1/4, 1/8 and 1/16 mean, how to count them, and what syncopation is. The drum sequencer is built from this, and so are the chord rhythms, basslines and melodies on the other pages.',
};

export const RHYTHM_TERMS: readonly { term: string; body: string }[] = [
  { term: 'Beat', body: 'The pulse you tap your foot to. In house the kick plays every beat.' },
  {
    term: 'Bar',
    body: 'Four beats. Count 1, 2, 3, 4, then start again. Positions are written like Live writes them: 1.1 is bar 1, beat 1, and 2.3 is bar 2, beat 3.',
  },
  {
    term: 'Tempo',
    body: 'How fast the beats go, in beats per minute. House sits around 120 to 128.',
  },
  {
    term: 'Grid',
    body: 'How finely each bar is sliced. A finer grid gives you more places to put a note.',
  },
];

export interface GridOption {
  label: string;
  /** Steps in one bar. */
  steps: number;
  what: string;
  use: string;
}

export const GRID_OPTIONS: readonly GridOption[] = [
  {
    label: '1/4',
    steps: 4,
    what: 'Quarter notes. One step per beat, four in a bar. Count them 1 2 3 4.',
    use: 'The kick in house and techno. Also where the clap sits, on beats 2 and 4.',
  },
  {
    label: '1/8',
    steps: 8,
    what: 'Eighth notes. Two steps per beat, eight in a bar. Count them 1 and 2 and.',
    use: 'Hi-hats in a basic beat, simple basslines, and the off-beat: the "and" between two kicks.',
  },
  {
    label: '1/16',
    steps: 16,
    what: 'Sixteenth notes. Four steps per beat, sixteen in a bar. Count them 1 e and a.',
    use: 'I use this grid for chords and hat variations. Most house and tech house rhythm lives here.',
  },
  {
    label: '1/32',
    steps: 32,
    what: 'Thirty-second notes. Eight steps per beat. Too fast to count.',
    use: 'Snare rolls at the end of a build, and fast hat flickers.',
  },
  {
    label: '1/8 triplet',
    steps: 12,
    what: 'Three even steps per beat where there would normally be two. Count them 1 trip let.',
    use: 'A rolling, galloping feel. Shuffle and swing come from this.',
  },
  {
    label: '1/16 triplet',
    steps: 24,
    what: 'Six even steps per beat where there would normally be four.',
    use: 'Trap hat rolls, and quick fills that tumble into the next bar.',
  },
];

/** The grid the demo opens on (1/16): an index into `GRID_OPTIONS`. */
export const DEFAULT_GRID = 2;

export const GRID_PANEL = { title: 'The grid', play: 'Hear two bars' };

/** How to count the 16ths in a bar. */
export const SIXTEENTH_COUNT: readonly string[] = [
  '1',
  'e',
  '&',
  'a',
  '2',
  'e',
  '&',
  'a',
  '3',
  'e',
  '&',
  'a',
  '4',
  'e',
  '&',
  'a',
];

export interface SyncopationOption {
  label: string;
  /** 16th steps (0–15) with a note. */
  hits: readonly number[];
  what: string;
}

export const SYNCOPATION = {
  title: 'Syncopation',
  meta: 'Counted on the 1/16 grid',
  lead: 'Syncopation means putting notes where the beat is not.',
  body: 'The kick marks beats 1, 2, 3 and 4. A syncopated part lands in between and makes you want to move.',
  play: 'Hear it over a kick',
  toClap: 'Put it on the clap row',
  toClapDone:
    'Added to the clap row of the sequencer. Press Play beat there to hear it in a full beat.',
  countExplainer: 'Drummers count 16ths as 1 e & a (one-ee-and-uh).',
  countPrefix: 'Count it out loud:',
  legend: {
    onBeat: 'Note on a beat',
    between: 'Note between beats (syncopated)',
    kick: 'Where the kick is',
  },
  link: 'Hear the same idea with chords on the Chords page',
};

export const SYNCOPATION_OPTIONS: readonly SyncopationOption[] = [
  {
    label: 'On the beat',
    hits: [0, 4, 8, 12],
    what: 'Every note lands with the kick. Solid and square, with no syncopation at all.',
  },
  {
    label: 'Off-beat',
    hits: [2, 6, 10, 14],
    what: 'Every note lands on the "and", exactly halfway between two kicks. The simplest syncopation, and the house hi-hat and stab.',
  },
  {
    label: 'Pushed',
    hits: [3, 7, 11, 15],
    what: 'Every note lands one 16th early, on the "a" just before the beat. It feels like the part is leaning forward.',
  },
  {
    label: '3-3-2',
    hits: [0, 3, 6, 8, 11, 14],
    what: 'Groups of three, three and two 16ths. It starts with the kick, then drifts away from it and snaps back. Used all over house, tech house and Afro house.',
  },
  {
    label: 'Skip the one',
    hits: [2, 5, 8, 11, 14],
    what: 'Nothing on beat 1. Leaving the strongest beat empty makes everything after it feel like an answer.',
  },
  {
    label: 'Late',
    hits: [1, 5, 9, 13],
    what: 'Every note lands one 16th after the beat, on the "e". It drags behind the kick for a lazy feel.',
  },
];

/** The syncopation demo opens on 3-3-2. */
export const DEFAULT_SYNCOPATION = 3;

/** "Count it out loud" line: the counts you hit, dots for the ones you skip. */
export const syncopationCount = (hits: readonly number[]): string =>
  SIXTEENTH_COUNT.map((c, i) => (hits.includes(i) ? c : '·')).join(' ');

export const LIVE_GRID_TITLE = 'Using the grid in Live';

export const LIVE_GRID_TIPS: readonly TipCard[] = [
  {
    source: 'notes',
    title: 'Set the grid to 1/16',
    body: 'Kick, clap and hats go in on the default grid. Switch to 1/16 when you want hat variations and chopped chords.',
  },
  {
    source: 'notes',
    title: 'Quantize pulls notes onto the grid',
    body: 'Select the notes and press Cmd Shift U to fix timing. It snaps to whatever grid you have set.',
  },
  {
    source: 'notes',
    title: 'Make the downbeats stronger',
    body: 'Raise the velocity on the beats and lower it between them. The pattern stays the same and the groove appears.',
  },
  {
    source: 'added',
    title: 'Syncopate one part at a time',
    body: 'Keep the kick straight and syncopate the hats, the bass or the chords. If everything is off the beat, nothing is.',
  },
  {
    source: 'added',
    title: 'Swing',
    body: 'Swing moves every second 16th note a little late. Drag a groove from the Grooves label in the browser onto a clip.',
  },
  {
    source: 'added',
    title: 'Ghost notes',
    body: 'Very quiet extra hits between the main ones. They add movement without adding volume.',
  },
];

export const GRID_SHORTCUTS: readonly { action: string; keys: string }[] = [
  { action: 'Make the grid finer', keys: 'Cmd 1' },
  { action: 'Make the grid coarser', keys: 'Cmd 2' },
  { action: 'Triplet grid on or off', keys: 'Cmd 3' },
  { action: 'Snap to grid on or off', keys: 'Cmd 4' },
];

export const GRID_SHORTCUTS_NOTE =
  'The four grid shortcuts are from memory, so check them in your version of Live.';

/** Swing control on the sequencer. Not in the prototype; wording follows the Swing tip above. */
export const SWING_CONTROL = {
  label: 'Swing',
  hint: 'Moves every second 16th a little late. 0% is straight.',
};

// ---------------------------------------------------------------------------
// Sequencer mixer
// ---------------------------------------------------------------------------

/**
 * The mixer strips under the sequencer, left to right: the seven drum rows (kick first), then
 * Chords and Main. The prototype had six; clap, shaker and perc were added with their rows.
 */
export const MIXER_STRIPS: readonly { id: StripId; name: string; color: string }[] = [
  ...DRUM_ROW_IDS.map((id) => {
    const row = DRUM_ROWS.find((r) => r.id === id)!;
    return { id, name: row.name, color: row.color };
  }),
  { id: 'ch', name: 'Chords', color: '#FF8A4C' },
  { id: 'm', name: 'Main', color: '#EDEDED' },
];

export const MIXER_COPY = {
  label: 'Mixer',
  note: "Faders set each sound's level. M mutes it, S solos it. The Chords strip controls the chord finder and progressions.",
};

// ---------------------------------------------------------------------------
// v3 views
// ---------------------------------------------------------------------------

/**
 * Panel titles and short lines for the Drums page's views (Patterns, Grid basics, Build methods,
 * Percussion). The tips themselves are the lists above.
 */
export const DRUMS_VIEW_COPY = {
  patterns: {
    stylesTitle: 'Styles',
    sequencerTitle: 'Sequencer',
    styleLabel: 'Drum style',
    clear: 'Clear',
    play: 'Play beat',
    guide: 'Guide',
    guideTabs: { percussion: 'Percussion', build: 'Build', grid: 'Grid' },
  },
  gridBasics: {
    shortcutsTitle: 'Grid shortcuts',
    toSequencer: 'Go to the sequencer',
  },
  percussion: {
    intro: 'Play a style and listen to the top three rows. Click their steps to try each tip.',
  },
} as const;

/**
 * Anchors from the one-page layout, and the view each one now lives in. Old links such as
 * /drums#gridbasics open that view.
 */
export const DRUMS_OLD_ANCHORS: Readonly<Record<string, string>> = {
  gridbasics: 'grid-basics',
  'grid-in-live': 'grid-basics',
  'build-ways': 'build-methods',
  'row-tips': 'percussion',
};
