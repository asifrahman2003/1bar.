/** The nine production stages on the Home page, in the order the owner's notes use. */
export const PROCESS: readonly {
  n: number;
  title: string;
  steps: readonly string[];
  href?: string;
}[] = [
  {
    n: 1,
    title: 'Idea',
    steps: ['Pick a reference', 'Set tempo and key', 'Loop one section'],
    href: '/chords',
  },
  { n: 2, title: 'Drums', steps: ['Kick', 'Clap or snare', 'Hats and percussion'], href: '/drums' },
  {
    n: 3,
    title: 'Bass',
    steps: ['Root notes', 'Rhythm first', 'Velocity accents'],
    href: '/bass',
  },
  {
    n: 4,
    title: 'Chords',
    steps: ['Pick the scale', 'Stack thirds', 'Chop the rhythm'],
    href: '/chords',
  },
  {
    n: 5,
    title: 'Melody',
    steps: ['Lead or pluck', 'Sample chops', 'Repeat the hook'],
    href: '/chords#melody',
  },
  {
    n: 6,
    title: 'Arrange',
    steps: ['Duplicate the loop', 'Name sections', 'Add and remove'],
    href: '/arrange',
  },
  {
    n: 7,
    title: 'Vocals',
    steps: ['Record a top line', 'Harmony take', 'Pitch correction'],
    href: '/sampling',
  },
  {
    n: 8,
    title: 'Mix',
    steps: ['Volume', 'EQ and compression', 'Space and automation'],
    href: '/mix',
  },
  { n: 9, title: 'Finish', steps: ['Limiter last', 'Collect and save', 'Export'] },
];
