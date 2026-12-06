/**
 * @file src/content/site.ts
 * @author Asifur Rahman
 * @description Site-wide settings and navigation: the name, wordmark, version and owner (`SITE`),
 * the grouped main nav (`NAV`), the footer columns and the pages that show the transport.
 *
 * A new page goes into `NAV` with `ready: false`, then flips to `ready: true` once it is built.
 */

export const SITE = {
  name: 'Onebar',
  /** The wordmark, used in browser tab titles and link previews. */
  wordmark: '1bar.',
  tagline: 'Start with one bar. Build from there.',
  description:
    'Music theory shortcuts, charts and studio notes for getting ideas into Ableton Live faster.',
  author: 'Asifur Rahman',
  /** The owner's portfolio, linked from their name in the footer. */
  portfolio: 'https://iamasiff.com',
  /** The version, shown beside the wordmark and in the footer. Keep in step with package.json. */
  version: '0.1.0',
  /** Release stage, said in the footer and to screen readers. */
  stage: 'beta',
} as const;

export interface NavItem {
  href: string;
  label: string;
  /** One line under the name in the menus. */
  description?: string;
  /** False while the page is still being ported from the prototype. */
  ready: boolean;
}

export interface NavGroup {
  /** Stable id, used for element ids. */
  id: string;
  label: string;
  items: readonly NavItem[];
}

/** A top-level entry in the main nav: a group of pages, or a direct link. */
export type NavEntry = ({ kind: 'group' } & NavGroup) | ({ kind: 'link' } & NavItem);

/** The main nav, grouped by the stage of a track. Home is the 1bar. wordmark. */
export const NAV: readonly NavEntry[] = [
  {
    kind: 'group',
    id: 'write',
    label: 'Write',
    items: [
      { href: '/chords', label: 'Chords', description: 'Keys, chords and loops', ready: true },
      { href: '/drums', label: 'Drums', description: 'Beats, grid and rhythm', ready: true },
      {
        href: '/bass',
        label: 'Bass',
        description: 'Basslines that lock to the kick',
        ready: true,
      },
      { href: '/synths', label: 'Synths', description: 'Sound design and presets', ready: true },
      {
        href: '/play',
        label: 'Play',
        description: 'Name the chord you play on a MIDI instrument',
        ready: true,
      },
    ],
  },
  {
    kind: 'group',
    id: 'build',
    label: 'Build',
    items: [
      { href: '/arrange', label: 'Arrange', description: 'From loop to song', ready: true },
      {
        href: '/sampling',
        label: 'Sampling & vocals',
        description: 'Simpler, chops and vocal takes',
        ready: true,
      },
    ],
  },
  {
    kind: 'group',
    id: 'finish',
    label: 'Finish',
    items: [
      { href: '/mix', label: 'Mix', description: 'Faders, EQ and plugins', ready: true },
      { href: '/master', label: 'Master', description: 'Loudness and export', ready: true },
      {
        href: '/reference',
        label: 'Reference',
        description: 'Analyse a track you love',
        ready: true,
      },
    ],
  },
  { kind: 'link', href: '/library', label: 'Library', ready: true },
  { kind: 'link', href: '/notes', label: 'My notes', ready: true },
];

/** Every page as a flat list, Home first. */
export const ALL_PAGES: readonly NavItem[] = [
  { href: '/', label: 'Home', ready: true },
  ...NAV.flatMap((entry): readonly NavItem[] => (entry.kind === 'group' ? entry.items : [entry])),
];

/** True when `href` is the current page, or a parent of it. */
export const isCurrent = (href: string, pathname: string) =>
  href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);

/** The page that `pathname` belongs to, if it is in the nav. */
export const currentPage = (pathname: string) => ALL_PAGES.find((p) => isCurrent(p.href, pathname));

export interface FooterColumn {
  title: string;
  links: readonly { label: string; href: string }[];
}

/** Footer link columns, as in the design. */
export const FOOTER_COLUMNS: readonly FooterColumn[] = [
  {
    title: 'Tools',
    links: [
      { label: 'Chords and scales', href: '/chords' },
      { label: 'Drum patterns', href: '/drums' },
      { label: 'Basslines', href: '/bass' },
      { label: 'Synth playground', href: '/synths' },
      { label: 'Browser and samples', href: '/library' },
      { label: 'Mix template', href: '/mix' },
      { label: 'Reference track analyser', href: '/reference' },
    ],
  },
  {
    title: 'Guides',
    links: [
      { label: 'Track process', href: '/#process' },
      { label: 'Arrangement', href: '/arrange' },
      { label: 'Finishing and mastering', href: '/master' },
      { label: 'Sampling and vocals', href: '/sampling' },
      { label: 'My notes', href: '/notes' },
    ],
  },
  {
    title: 'Learn',
    links: [
      { label: 'Ableton Learning Music', href: 'https://learningmusic.ableton.com/' },
      { label: 'Ableton Learning Synths', href: 'https://learningsynths.ableton.com/' },
      { label: 'Video: synthesizers', href: 'https://youtu.be/c3udLCvoCC0' },
      { label: 'Video: playing live', href: 'https://youtu.be/rLxm4n2rL7I' },
    ],
  },
  {
    title: 'About',
    links: [
      { label: 'About 1bar.', href: '/about' },
      { label: 'Contact', href: '/contact' },
      { label: 'Privacy policy', href: '/privacy' },
      { label: 'Terms of use', href: '/terms' },
    ],
  },
];

/**
 * Pages that show the transport bar (tempo, key, scale, position): every page in the Write and
 * Build groups, where you make sound, plus the Mix page. Elsewhere the bar is hidden.
 */
export const TRANSPORT_PAGES: readonly string[] = [
  ...NAV.flatMap((entry) =>
    entry.kind === 'group' && (entry.id === 'write' || entry.id === 'build')
      ? entry.items.map((item) => item.href)
      : [],
  ),
  '/mix',
];
