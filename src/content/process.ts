/**
 * @file src/content/process.ts
 * @author Asifur Rahman
 * @description The nine production stages of a track, from idea to finished master, shown as the
 * stages strip on the landing page (each stage opens its first tool link). Each has one tip and the links for that stage: the tool pages, the notes, and Ableton's
 * free lesson where there is one.
 */

/** What a stage link opens: a page of this site, one of the notes, or a lesson on Ableton's site. */
export type StageLinkKind = 'tool' | 'note' | 'lesson';

export interface StageLink {
  kind: StageLinkKind;
  label: string;
  /** An internal path, or a full URL for a lesson. */
  href: string;
}

/** One production stage of a track. */
export interface ProcessStage {
  /** Stage number, 1 to 9. */
  n: number;
  /** Short name on the stage button, e.g. "Drums". */
  name: string;
  /** Colour of the stage button when it is picked. */
  color: string;
  /** Heading shown when the stage is picked, e.g. "Build the drums". */
  title: string;
  /** The highlighted tip line. */
  tip: string;
  links: readonly StageLink[];
}

/** The small tag in front of each link, and its colour. */
export const STAGE_LINK_KINDS: Readonly<Record<StageLinkKind, { label: string; color: string }>> = {
  tool: { label: 'Tool', color: 'var(--color-amber)' },
  note: { label: 'Note', color: 'var(--color-violet)' },
  lesson: { label: 'Lesson', color: 'var(--color-blue)' },
};

const LEARNING_MUSIC = 'https://learningmusic.ableton.com';

const tool = (label: string, href: string): StageLink => ({ kind: 'tool', label, href });
const note = (label: string, id: string): StageLink => ({
  kind: 'note',
  label,
  href: `/notes/${id}`,
});
/** A chapter of Ableton's Learning Music. */
const lesson = (label: string, path: string): StageLink => ({
  kind: 'lesson',
  label,
  href: `${LEARNING_MUSIC}/${path}`,
});

/** The nine production stages, in the order the owner's notes use. */
export const PROCESS: readonly ProcessStage[] = [
  {
    n: 1,
    name: 'Idea',
    color: '#FFB32C',
    title: 'Start from a reference',
    tip: 'Settle the tempo and the key first. Everything after depends on them.',
    links: [
      tool('Reference analyser', '/reference'),
      tool('Pick a key', '/chords'),
      note('Rebuilding a reference drop', 'rebuilding-a-reference-drop'),
      lesson('Getting started', 'index.html'),
    ],
  },
  {
    n: 2,
    name: 'Drums',
    color: '#FF8A4C',
    title: 'Build the drums',
    tip: 'Program just the kick until it sits exactly on the reference, then add one sound at a time.',
    links: [
      tool('Drum patterns', '/drums'),
      note('Make your first beat', 'make-your-first-beat'),
      lesson('Beats', 'make-beats/make-beats.html'),
    ],
  },
  {
    n: 3,
    name: 'Bass',
    color: '#F598B4',
    title: 'Write the bassline',
    tip: 'When in doubt, play the bottom note of whatever chord is sounding.',
    links: [
      tool('Basslines', '/bass'),
      note('Bassline', 'bassline'),
      lesson('Basslines', 'make-basslines/make-basslines.html'),
    ],
  },
  {
    n: 4,
    name: 'Chords',
    color: '#F2E55C',
    title: 'Add the chords',
    tip: 'Add the root again an octave up for a fuller chord that cuts through a house mix.',
    links: [
      tool('Chords and loops', '/chords'),
      note('House chords on the 1/16 grid', 'house-chords'),
      lesson('Chords', 'chords/chords.html'),
    ],
  },
  {
    n: 5,
    name: 'Melody',
    color: '#B9E86A',
    title: 'Find a melody or a sample',
    tip: 'Repetition legitimizes. Repeat a choice and it sounds intentional.',
    links: [
      tool('Sketch a melody', '/chords?view=melody'),
      tool('Sampling', '/sampling'),
      note('Sampling with Simpler', 'sampling-with-simpler'),
      lesson('Melodies', 'make-melodies/make-melodies.html'),
    ],
  },
  {
    n: 6,
    name: 'Arrange',
    color: '#7EE0B0',
    title: 'Arrange it into a song',
    tip: 'Make one small change every 8 bars.',
    links: [
      tool('Arrangement', '/arrange'),
      note('Arranging loops into a track', 'arranging-loops'),
      lesson('Song structure', 'song-structure/song-structure.html'),
    ],
  },
  {
    n: 7,
    name: 'Vocals',
    color: '#7CC4F5',
    title: 'Record vocals (optional)',
    tip: 'Record over a finished structure. It is much easier than singing over a loop.',
    links: [
      tool('Vocal techniques', '/sampling?view=vocals'),
      note('Vocals with effects', 'vocals-with-effects'),
      note('Robot vocals', 'robot-vocals'),
    ],
  },
  {
    n: 8,
    name: 'Mix',
    color: '#B79CF5',
    title: 'Mix for clarity',
    tip: 'Ask what can come down before you ask what to boost.',
    links: [
      tool('Mix template', '/mix'),
      note('Mixing and automation', 'mixing-and-automation'),
      note('EQ in depth', 'eq-in-depth'),
    ],
  },
  {
    n: 9,
    name: 'Finish',
    color: '#EDEDED',
    title: 'Finish and export',
    tip: 'Collect All and Save before you send the project to anyone.',
    links: [
      tool('Finishing and mastering', '/master'),
      note('Saving, exporting, playing live', 'saving-exporting-playing-live'),
      note('Gain staging, headroom and loudness', 'levels-and-loudness'),
    ],
  },
];

/** Index of the stage selected when the page opens: 1 Idea, where a track starts. */
export const DEFAULT_STAGE = 0;
