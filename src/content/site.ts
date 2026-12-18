/**
 * @file src/content/site.ts
 * @author Asifur Rahman
 * @description Site-wide settings and navigation: the name, wordmark, version and owner (`SITE`),
 * every app page in its group with its icon, shortcut and views (`NAV`), and the info page links.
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
  version: '0.2.0',
  /** Release stage, said in the footer and to screen readers. */
  stage: 'beta',
} as const;

/** The stroke icon a page shows in the sidebar and the phone's bottom bar (see components/v3/Icon). */
export type IconName =
  | 'chords'
  | 'drums'
  | 'bass'
  | 'synths'
  | 'play'
  | 'arrange'
  | 'sampling'
  | 'mix'
  | 'master'
  | 'reference'
  | 'devices'
  | 'library'
  | 'notes';

/** One view of a page, shown as a tab in its PageHeader. */
export interface PageView {
  /** Goes in the URL as ?view=<id>. The first view is the default and has no ?view. */
  id: string;
  label: string;
}

export interface NavItem {
  href: string;
  label: string;
  /** One line about the page: the landing page and the search's page list show it. */
  description?: string;
  /** False while the page is still being ported from the prototype. */
  ready: boolean;
}

/** A page in the app shell's sidebar. */
export interface AppPage extends NavItem {
  description: string;
  icon: IconName;
  /** Number key that jumps here, like selecting a track in Live. */
  shortcut?: string;
  /** Show the loop dock (chords, bass and kick of the current loop) under this page. */
  dock: boolean;
  /**
   * The page's views, for its PageHeader tabs and `useView()`. They take effect once the page
   * renders its own PageHeader; until then they are the plan for that page.
   */
  views: readonly PageView[];
}

export interface NavGroup {
  /** Stable id, used for element ids. */
  id: 'write' | 'build' | 'finish' | 'keep';
  label: string;
  items: readonly AppPage[];
}

/** View ids from their labels: "Kick and bass" → kick-and-bass. */
const views = (...labels: string[]): PageView[] =>
  labels.map((label) => ({
    id: label
      .toLowerCase()
      .replace(/&/g, 'and')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, ''),
    label,
  }));

/**
 * Every app page, grouped by the stage of a track, as the sidebar shows them. The sidebar, the
 * phone's bottom bar, the number-key shortcuts, the page headers, the search's page list, the landing
 * page and the sitemap all read this, so a page added here appears everywhere.
 */
export const NAV: readonly NavGroup[] = [
  {
    id: 'write',
    label: 'Write',
    items: [
      {
        href: '/chords',
        label: 'Chords',
        description: 'Keys, chords and loops',
        ready: true,
        icon: 'chords',
        shortcut: '1',
        dock: true,
        views: views('Finder', 'Loops', 'Builder', 'Circle', 'Melody', 'MIDI effects', 'Scales'),
      },
      {
        href: '/drums',
        label: 'Drums',
        description: 'Beats, grid and rhythm',
        ready: true,
        icon: 'drums',
        shortcut: '2',
        dock: true,
        views: views('Patterns', 'Grid basics', 'Build methods', 'Percussion'),
      },
      {
        href: '/bass',
        label: 'Bass',
        description: 'Basslines that lock to the kick',
        ready: true,
        icon: 'bass',
        shortcut: '3',
        dock: true,
        views: views('Builder', 'Notes', 'Kick and bass', 'Sounds', 'Mix'),
      },
      {
        href: '/synths',
        label: 'Synths',
        description: 'Sound design and presets',
        ready: true,
        icon: 'synths',
        shortcut: '4',
        dock: true,
        views: views(
          'Playground',
          'Waveforms',
          'Roles',
          'Live instruments',
          'Synthesis',
          'Frequency map',
        ),
      },
      {
        href: '/play',
        label: 'Play',
        description: 'Name the chord you play on a MIDI instrument',
        ready: true,
        icon: 'play',
        shortcut: '5',
        dock: true,
        views: views('Play', 'Takes', 'Into Live'),
      },
    ],
  },
  {
    id: 'build',
    label: 'Build',
    items: [
      {
        href: '/arrange',
        label: 'Arrange',
        description: 'From loop to song',
        ready: true,
        icon: 'arrange',
        shortcut: '6',
        dock: false,
        views: views('Structure', 'Tension and drops', 'Automation', 'Call and response'),
      },
      {
        href: '/sampling',
        label: 'Sampling & vocals',
        description: 'Simpler, chops and vocal takes',
        ready: true,
        icon: 'sampling',
        shortcut: '7',
        dock: false,
        views: views('Sampling', 'Acapella', 'Vocals', 'Robot vocals'),
      },
    ],
  },
  {
    id: 'finish',
    label: 'Finish',
    items: [
      {
        href: '/mix',
        label: 'Mix',
        description: 'Faders, EQ and plugins',
        ready: true,
        icon: 'mix',
        shortcut: '8',
        dock: false,
        views: views('Mixer', 'EQ by track', 'Plugins', 'Hardware'),
      },
      {
        href: '/master',
        label: 'Master',
        description: 'Loudness and export',
        ready: true,
        icon: 'master',
        shortcut: '9',
        dock: false,
        views: views('Chain', 'Loudness', 'Export', 'Checklist', 'Tips'),
      },
      {
        href: '/reference',
        label: 'Reference',
        description: 'Analyse a track you love',
        ready: true,
        icon: 'reference',
        shortcut: '0',
        dock: false,
        views: views('Compare', 'Spectrum', 'Loudness', 'Sections'),
      },
    ],
  },
  {
    id: 'keep',
    label: 'Keep',
    items: [
      {
        href: '/devices',
        label: 'Devices',
        description: 'Every Live device, part by part',
        ready: true,
        icon: 'devices',
        dock: false,
        views: views('Overview', 'Modes and menus', 'Device map', 'Read more'),
      },
      {
        href: '/library',
        label: 'Library',
        description: 'Live’s browser and sample sources',
        ready: true,
        icon: 'library',
        dock: false,
        views: views('Browser', 'Samples', 'Your folders'),
      },
      {
        href: '/notes',
        label: 'Notes',
        description: 'Study notes on seven shelves',
        ready: true,
        icon: 'notes',
        dock: false,
        views: views('Shelves'),
      },
    ],
  },
];

/** Every app page in sidebar order. */
export const NAV_ITEMS: readonly AppPage[] = NAV.flatMap((g) => g.items);

/** Every page as a flat list, Home first. */
export const ALL_PAGES: readonly NavItem[] = [
  { href: '/', label: 'Home', ready: true },
  ...NAV_ITEMS,
];

/** True when `href` is the current page, or a parent of it. */
export const isCurrent = (href: string, pathname: string) =>
  href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);

/** The page that `pathname` belongs to, if it is in the nav. */
export const currentPage = (pathname: string) => ALL_PAGES.find((p) => isCurrent(p.href, pathname));

/** The app page for a pathname, nested routes included (/devices/analog → Devices). */
export const navItemFor = (pathname: string): AppPage | undefined =>
  NAV_ITEMS.find((i) => isCurrent(i.href, pathname));

/** The group a page sits in. */
export const navGroupFor = (item: AppPage): NavGroup | undefined =>
  NAV.find((g) => g.items.includes(item));

/** The info pages, linked from the site footer (and reachable through search and the 404 page). */
export const INFO_LINKS: readonly { label: string; href: string }[] = [
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '/contact' },
  { label: 'Privacy', href: '/privacy' },
  { label: 'Terms', href: '/terms' },
];
