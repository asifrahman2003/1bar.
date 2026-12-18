/**
 * @file src/content/notesShelves.ts
 * @author Asifur Rahman
 * @description How Notes are organised: seven shelves of three kinds, and a kind tag on every
 * note. The single source for which shelf a note is on and where it sits in the reading order.
 * Safe to import from client components.
 *
 * Three kinds of shelf:
 *   Path      read in order, one track from start to finish
 *   Guide     read what you need, by topic
 *   Reference come back to it, look things up
 *
 * And five kinds of note: Steps · Explainer · Device · Reference · Glossary.
 *
 * `notes` lists note ids (the .mdx file names) in reading order. notes.test.ts checks that every
 * note is on exactly one shelf.
 */

export type ShelfKind = 'Path' | 'Guide' | 'Reference';
export type NoteKind = 'Steps' | 'Explainer' | 'Device' | 'Reference' | 'Glossary';

export interface Shelf {
  id: string;
  kind: ShelfKind;
  title: string;
  color: string;
  description: string;
  notes: readonly { slug: string; kind: NoteKind }[];
}

export const NOTE_KINDS: readonly { kind: NoteKind; color: string; meaning: string }[] = [
  {
    kind: 'Steps',
    color: 'var(--color-green)',
    meaning: 'Do it in Live, one step at a time',
  },
  { kind: 'Explainer', color: 'var(--color-blue)', meaning: 'Understand one idea, with examples' },
  { kind: 'Device', color: 'var(--color-amber-text)', meaning: 'One device, part by part' },
  { kind: 'Reference', color: 'var(--color-violet)', meaning: 'Tables to look things up in' },
  { kind: 'Glossary', color: 'var(--color-dim)', meaning: 'Words, explained once' },
];

export const SHELF_KIND_LINE: Record<ShelfKind, string> = {
  Path: 'Path · read in order',
  Guide: 'Guide · read what you need',
  Reference: 'Reference · come back to it',
};

const n = (slug: string, kind: NoteKind) => ({ slug, kind });

export const SHELVES: readonly Shelf[] = [
  {
    id: 'make-a-track',
    kind: 'Path',
    title: 'Make a track',
    color: 'var(--color-amber)',
    description:
      'Your first track from an empty set to an exported file. Read these in order: each step builds on the last.',
    notes: [
      n('make-your-first-beat', 'Steps'),
      n('house-chords', 'Steps'),
      n('bassline', 'Steps'),
      n('sampling-with-simpler', 'Steps'),
      n('arranging-loops', 'Steps'),
      n('vocals-with-effects', 'Steps'),
      n('mixing-and-automation', 'Steps'),
      n('saving-exporting-playing-live', 'Steps'),
    ],
  },
  {
    id: 'sound-design',
    kind: 'Guide',
    title: 'Sound design',
    color: 'var(--color-blue)',
    description:
      'How sounds are made and shaped: synth modules, effects by job, your own drums, layering, pads, and what Suite adds.',
    notes: [
      n('synth-basics', 'Explainer'),
      n('audio-effects-by-job', 'Reference'),
      n('make-your-own-drums', 'Steps'),
      n('sound-layering', 'Steps'),
      n('when-you-get-suite', 'Reference'),
      n('suite-packs', 'Reference'),
      n('live-13', 'Explainer'),
      n('pads-and-atmosphere', 'Steps'),
    ],
  },
  {
    id: 'live-synths',
    kind: 'Guide',
    title: 'Live’s synths',
    color: 'var(--color-violet)',
    description:
      'One note per synth in Live 12: what it is good at, where to start, and its modes and menus.',
    notes: [
      n('choosing-a-live-synth', 'Explainer'),
      n('drift', 'Device'),
      n('analog', 'Device'),
      n('operator', 'Device'),
      n('wavetable', 'Device'),
      n('meld', 'Device'),
      n('collision', 'Device'),
      n('tension-strings', 'Device'),
      n('electric', 'Device'),
      n('synth-words', 'Glossary'),
    ],
  },
  {
    id: 'house-and-genres',
    kind: 'Guide',
    title: 'House and genres',
    color: 'var(--color-pink)',
    description:
      'Song form and style: phrasing, genres by tempo and groove, and how drops really work.',
    notes: [
      n('phrasing-and-production-order', 'Explainer'),
      n('rebuilding-a-reference-drop', 'Steps'),
      n('edm-genres', 'Reference'),
      n('tension-and-drops', 'Steps'),
    ],
  },
  {
    id: 'vocals',
    kind: 'Guide',
    title: 'Vocals',
    color: 'var(--color-lime)',
    description: 'Voices as an instrument: robot vocals, speech, clips and found sound.',
    notes: [n('robot-vocals', 'Steps'), n('speech-and-found-sound', 'Steps')],
  },
  {
    id: 'audio-basics',
    kind: 'Reference',
    title: 'Audio basics',
    color: 'var(--color-green)',
    description: 'What sound and digital audio are. Short explainers to come back to.',
    notes: [
      n('what-sound-is', 'Explainer'),
      n('harmonics-and-timbre', 'Explainer'),
      n('decibels-and-headroom', 'Explainer'),
      n('sample-rate-and-bit-depth', 'Explainer'),
      n('audio-vs-midi', 'Explainer'),
      n('mono-stereo-and-phase', 'Explainer'),
      n('latency-and-buffer-size', 'Explainer'),
      n('audio-file-formats', 'Explainer'),
      n('listening-and-monitoring', 'Explainer'),
      n('masterbar-meters', 'Reference'),
    ],
  },
  {
    id: 'audio-engineering',
    kind: 'Reference',
    title: 'Audio engineering',
    color: 'var(--color-orange)',
    description: 'Mix and recording technique in depth, from signal flow to gain staging.',
    notes: [
      n('signal-flow', 'Explainer'),
      n('eq-in-depth', 'Explainer'),
      n('compression', 'Explainer'),
      n('reverb-and-delay', 'Explainer'),
      n('saturation-and-distortion', 'Explainer'),
      n('masking-and-space', 'Explainer'),
      n('recording-basics', 'Steps'),
      n('levels-and-loudness', 'Explainer'),
      n('phase-mics-and-stereo', 'Explainer'),
      n('recording-sessions', 'Explainer'),
      n('studio-terms', 'Glossary'),
    ],
  },
];

/** Suggested order through the shelves, shown on the notes home. */
export const SUGGESTED_ORDER: readonly { shelf: string; why: string }[] = [
  { shelf: 'make-a-track', why: 'The whole process once, end to end' },
  { shelf: 'audio-basics', why: 'When a word in the path is new' },
  { shelf: 'sound-design', why: 'Then make your own sounds' },
  { shelf: 'live-synths', why: 'One synth at a time, Drift first' },
  { shelf: 'audio-engineering', why: 'When you start mixing seriously' },
];

/** Every note id in reading order: shelf by shelf, then down each shelf. */
export const NOTE_ORDER: readonly string[] = SHELVES.flatMap((s) => s.notes.map((x) => x.slug));

/** The shelf a note is on and its position there, or undefined for an unknown id. */
export function shelfOf(slug: string): { shelf: Shelf; index: number; kind: NoteKind } | undefined {
  for (const shelf of SHELVES) {
    const index = shelf.notes.findIndex((x) => x.slug === slug);
    const note = shelf.notes[index];
    if (note) return { shelf, index, kind: note.kind };
  }
  return undefined;
}
