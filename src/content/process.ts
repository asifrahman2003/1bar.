/**
 * @file src/content/process.ts
 * @author Asifur Rahman
 * @description The nine production stages shown in the Home page's Process section, from idea to
 * finished master, each with its chips, a tip, the steps and a link to the page that covers it.
 */

/** One production stage in the Home page's Process section. */
export interface ProcessStage {
  /** Stage number shown on the column, 1 to 9. */
  n: number;
  /** Short name on the stage column, e.g. "Drums". */
  name: string;
  /** Header colour of the column and the detail tag. */
  color: string;
  /** The three chips under the column header. */
  chips: readonly string[];
  /** Heading of the detail panel, e.g. "Build the drums". */
  title: string;
  intro: string;
  /** The highlighted tip line. */
  tip: string;
  steps: readonly string[];
  href: string;
  linkLabel: string;
}

/** The nine production stages on the Home page, in the order the owner's notes use. */
export const PROCESS: readonly ProcessStage[] = [
  {
    n: 1,
    name: 'Idea',
    color: '#FFB32C',
    chips: ['Pick a reference', 'Set tempo and key', 'Loop one section'],
    title: 'Start from a reference',
    intro:
      'Drop a track you love onto an audio track and decide what you are aiming for before you make a sound.',
    tip: 'Settle the tempo and the key first. Everything after depends on them.',
    steps: [
      'Drag the reference onto an audio track and match the project tempo to it.',
      'Loop a few bars of the part you like with Cmd L.',
      'Separate the parts: use stem separation if you have Live 12.3 Suite, or EQ Eight in any edition. Low-pass at about 150 Hz to hear kick and bass, low-cut at about 200 Hz to hear hats, vocals and chords.',
      'Pick the key in the chord finder on the Chords page so every later choice fits.',
    ],
    href: '/reference',
    linkLabel: 'Open the reference analyser',
  },
  {
    n: 2,
    name: 'Drums',
    color: '#FF8A4C',
    chips: ['Kick', 'Clap or snare', 'Hats and percussion'],
    title: 'Build the drums',
    intro:
      'Kick, clap, hi-hats, percussion. The drum pattern sets the genre before any note is played.',
    tip: 'Program just the kick until it sits exactly on the reference, then add one sound at a time.',
    steps: [
      'Load a Drum Rack on a MIDI track and insert an empty 4-bar clip.',
      'Press B and draw the kick, then the clap, then the hats on a 1/16 grid.',
      'Swap any sound by dragging a new sample onto its pad.',
      'Layer an audio loop on top for texture.',
    ],
    href: '/drums',
    linkLabel: 'Open the drum page',
  },
  {
    n: 3,
    name: 'Bass',
    color: '#F598B4',
    chips: ['Root notes', 'Rhythm first', 'Velocity accents'],
    title: 'Write the bassline',
    intro: 'Rhythm, notes and groove. The bass ties the drums to the harmony.',
    tip: 'When in doubt, play the bottom note of whatever chord is sounding.',
    steps: [
      'Find a rhythm on one note first. Change the notes after the rhythm feels right.',
      'Move each note to the root of the chord above it.',
      'Quantize anything that lands late.',
      'Raise the velocity on the downbeats and lower it between them.',
    ],
    href: '/bass',
    linkLabel: 'Open the bass page',
  },
  {
    n: 4,
    name: 'Chords',
    color: '#F2E55C',
    chips: ['Pick the scale', 'Stack thirds', 'Chop the rhythm'],
    title: 'Add the chords',
    intro:
      'Harmony and progressions. Use the chord finder and the starting loops on the Chords page.',
    tip: 'Add the root again an octave up for a fuller chord that cuts through a house mix.',
    steps: [
      'Stick to one scale so every note fits.',
      'Build triads by stacking every other note of the scale.',
      'Chop or stagger the chords on the 1/16 grid so they bounce with the hats.',
      'Select all with Cmd A and quantize.',
    ],
    href: '/chords',
    linkLabel: 'Open the chord finder',
  },
  {
    n: 5,
    name: 'Melody',
    color: '#B9E86A',
    chips: ['Lead or pluck', 'Sample chops', 'Repeat the hook'],
    title: 'Find a melody or a sample',
    intro: 'Leads, plucks and hooks, played in or chopped from a sample.',
    tip: 'Repetition legitimizes. Repeat a choice and it sounds intentional.',
    steps: [
      'Turn on scale mode so every note you draw stays in key.',
      'Or drop a sample into Simpler: Classic to play it as chords, 1-Shot for one note at a time, Slice to chop it.',
      'In Slice mode, chop by beat and play the slices as a rhythm.',
      'Press M to play from the computer keyboard if you have no controller.',
    ],
    href: '/sampling',
    linkLabel: 'Open sampling',
  },
  {
    n: 6,
    name: 'Arrange',
    color: '#7EE0B0',
    chips: ['Duplicate the loop', 'Name sections', 'Add and remove'],
    title: 'Arrange it into a song',
    intro: 'Breakdowns, build-ups and drops. Lay the loop out in time and decide what plays where.',
    tip: 'Make one small change every 8 bars.',
    steps: [
      'Consolidate the chops with Cmd J so each layer is one clip.',
      'Duplicate the loop along the timeline and add locators for each section.',
      'Deactivate layers with 0 where a section should feel smaller.',
      'Strip the breakdown to chords only and rebuild from there.',
    ],
    href: '/arrange',
    linkLabel: 'Open the arrangement page',
  },
  {
    n: 7,
    name: 'Vocals',
    color: '#7CC4F5',
    chips: ['Record a top line', 'Harmony take', 'Pitch correction'],
    title: 'Record vocals (optional)',
    intro: 'A top line over the finished structure. Skip this stage for an instrumental.',
    tip: 'Record over a finished structure. It is much easier than singing over a loop.',
    steps: [
      'Create an audio track with Cmd T, arm it and set monitoring to Auto.',
      'Add a little reverb while you sing. If you hear a delay, turn on reduced latency when monitoring.',
      'Duplicate the track and record a harmony.',
      'Put Auto Shift first in the chain and set it to the key of the song.',
    ],
    href: '/sampling',
    linkLabel: 'Open vocals',
  },
  {
    n: 8,
    name: 'Mix',
    color: '#B79CF5',
    chips: ['Volume', 'EQ and compression', 'Space and automation'],
    title: 'Mix for clarity',
    intro: 'Make the sounds work together, then add your own stamp with effects.',
    tip: 'Ask what can come down before you ask what to boost.',
    steps: [
      'Balance the faders first. Turning down the tops and chords brings out the low end.',
      'EQ next: high-pass what a sound does not need.',
      'Compress anything with a wide dynamic range, such as vocals. Sidechain the bass to the kick for the pumping feel.',
      'Add delay and reverb, and set how much with dry/wet.',
    ],
    href: '/mix',
    linkLabel: 'Open the mix template',
  },
  {
    n: 9,
    name: 'Finish',
    color: '#EDEDED',
    chips: ['Limiter last', 'Collect and save', 'Export'],
    title: 'Finish and export',
    intro: 'Polish, save everything in one place and bounce it.',
    tip: 'Collect All and Save before you send the project to anyone.',
    steps: [
      'Put a Limiter last on the main track so nothing gets too loud.',
      'Use Collect All and Save so every sample lives in the project folder.',
      'Export with Cmd Shift R.',
      'For stems, select the tracks first and choose Selected Tracks Only.',
    ],
    href: '/master',
    linkLabel: 'Open finishing and mastering',
  },
];

/** Index of the stage selected when the page opens: 1 Idea, where a track starts. */
export const DEFAULT_STAGE = 0;
