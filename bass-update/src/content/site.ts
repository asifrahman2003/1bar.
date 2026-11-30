export const SITE = {
  name: 'Onebar',
  tagline: 'Start with one bar. Build from there.',
  description:
    'Music theory shortcuts, charts and studio notes for getting ideas into Ableton faster.',
} as const;

export interface NavItem {
  href: string;
  label: string;
  /** False while the page is still being ported from the prototype. */
  ready: boolean;
}

export const NAV: readonly NavItem[] = [
  { href: '/', label: 'Home', ready: true },
  { href: '/chords', label: 'Chords', ready: true },
  { href: '/drums', label: 'Drums', ready: true },
  { href: '/bass', label: 'Bass', ready: true },
  { href: '/arrange', label: 'Arrange', ready: false },
  { href: '/sampling', label: 'Sampling & vocals', ready: false },
  { href: '/synths', label: 'Synths', ready: false },
  { href: '/mix', label: 'Mix', ready: true },
  { href: '/library', label: 'Library', ready: false },
  { href: '/notes', label: 'My notes', ready: false },
];
