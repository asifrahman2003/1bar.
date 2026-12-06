/**
 * @file src/content/genres.ts
 * @author Asifur Rahman
 * @description Data for the genre drawings in My notes: tempo ranges, and how tracks are usually
 * laid out. The tempo ranges are the owner's notes (from Ableton's Learning Music). The structures
 * are a study guide: typical shapes, counted in bars, not rules.
 */

/** Typical tempo ranges, in beats per minute. From the owner's notes. */
export const TEMPO_RANGES: readonly { name: string; lo: number; hi: number; color: string }[] = [
  { name: 'Dub', lo: 60, hi: 90, color: 'var(--color-green)' },
  { name: 'Hip-hop', lo: 60, hi: 100, color: 'var(--color-lime)' },
  { name: 'House', lo: 115, hi: 130, color: 'var(--color-amber)' },
  { name: 'Techno and trance', lo: 120, hi: 140, color: 'var(--color-orange)' },
  { name: 'Dubstep', lo: 135, hi: 145, color: 'var(--color-violet)' },
  { name: 'Drum and bass', lo: 160, hi: 180, color: 'var(--color-blue)' },
];
/** The tempo axis of the drawing. */
export const TEMPO_AXIS = { lo: 50, hi: 190, ticks: [60, 90, 120, 150, 180] } as const;

/** What a section does, which decides its colour in the structure drawing. */
export type SectionRole = 'edge' | 'groove' | 'peak' | 'break' | 'build';

export const SECTION_ROLES: Readonly<Record<SectionRole, { name: string; color: string }>> = {
  edge: { name: 'Intro and outro', color: 'var(--color-faint)' },
  groove: { name: 'Verse or groove', color: 'var(--color-blue)' },
  peak: { name: 'Chorus or drop', color: 'var(--color-amber)' },
  break: { name: 'Breakdown or bridge', color: 'var(--color-violet)' },
  build: { name: 'Build-up', color: 'var(--color-green)' },
};

export interface GenreStructure {
  genre: string;
  /** Where it comes from: the owner's notes, or added. */
  source: 'notes' | 'added';
  sections: readonly { name: string; bars: number; role: SectionRole }[];
}

const s = (name: string, bars: number, role: SectionRole) => ({ name, bars, role });

/** Typical layouts, counted in bars. Pop is the one in the owner's notes. */
export const GENRE_STRUCTURES: readonly GenreStructure[] = [
  {
    genre: 'Pop',
    source: 'notes',
    sections: [
      s('Intro', 4, 'edge'),
      s('Verse 1', 8, 'groove'),
      s('Chorus', 8, 'peak'),
      s('Verse 2', 8, 'groove'),
      s('Chorus 2', 16, 'peak'),
      s('Bridge', 8, 'break'),
      s('Last chorus', 8, 'peak'),
      s('Outro', 4, 'edge'),
    ],
  },
  {
    genre: 'House and tech house',
    source: 'added',
    sections: [
      s('Intro', 32, 'edge'),
      s('Groove', 32, 'groove'),
      s('Breakdown', 16, 'break'),
      s('Build', 8, 'build'),
      s('Drop', 32, 'peak'),
      s('Breakdown', 16, 'break'),
      s('Build', 8, 'build'),
      s('Drop 2', 32, 'peak'),
      s('Outro', 32, 'edge'),
    ],
  },
  {
    genre: 'Techno',
    source: 'added',
    sections: [
      s('Intro', 32, 'edge'),
      s('Layers come in', 64, 'groove'),
      s('Short break', 16, 'break'),
      s('Peak', 64, 'peak'),
      s('Outro', 32, 'edge'),
    ],
  },
  {
    genre: 'Trance',
    source: 'added',
    sections: [
      s('Intro', 32, 'edge'),
      s('Groove', 32, 'groove'),
      s('Breakdown', 32, 'break'),
      s('Build', 16, 'build'),
      s('Climax', 32, 'peak'),
      s('Outro', 32, 'edge'),
    ],
  },
  {
    genre: 'Drum and bass',
    source: 'added',
    sections: [
      s('Intro', 32, 'edge'),
      s('Build', 16, 'build'),
      s('Drop', 32, 'peak'),
      s('Breakdown', 32, 'break'),
      s('Build', 16, 'build'),
      s('Drop 2', 32, 'peak'),
      s('Outro', 32, 'edge'),
    ],
  },
  {
    genre: 'Hip-hop and trap',
    source: 'added',
    sections: [
      s('Intro', 4, 'edge'),
      s('Hook', 8, 'peak'),
      s('Verse 1', 16, 'groove'),
      s('Hook', 8, 'peak'),
      s('Verse 2', 16, 'groove'),
      s('Hook', 8, 'peak'),
      s('Outro', 4, 'edge'),
    ],
  },
];

export const structureBars = (g: GenreStructure): number =>
  g.sections.reduce((n, x) => n + x.bars, 0);

/** The drum styles whose one-bar patterns are drawn side by side in the genres note. */
export const GROOVE_EXAMPLES = [
  'House',
  'Trance',
  'UK garage',
  'Drum and bass',
  'Dubstep',
  'Trap',
] as const;
