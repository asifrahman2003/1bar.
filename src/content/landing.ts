/**
 * @file src/content/landing.ts
 * @author Asifur Rahman
 * @description Copy and data for the landing page (`/`): the hero and its exploded synth, the
 * stages strip, the tool groups (with the home page's extra Search row), the "See it work" tabs,
 * how it sits next to Live, the questions and the closing call to action. The
 * numbers in the hero, and the chords, patterns and bands in the previews, come from the real
 * data in the page, not from here.
 */

import type { AnyIcon } from '@/components/v3/Icon';
import type { NavGroup } from './site';

export const HERO = {
  eyebrow: 'For Ableton Live producers',
  /** The h1, in two lines; the second line's last words are in amber. */
  title: { first: 'Everything you need', second: 'to', accent: 'finish a track.' },
  intro:
    'Chords that fit your key, drums and basslines you can play, and the arrangement, mix and master moves from the notes. Start with one bar. Build from there.',
  studio: 'Open the studio',
  /** The header's button on the narrowest phones. */
  studioShort: 'Studio',
  beat: 'Play a beat',
  /** The words under the numbers below the buttons. Each count comes from the data it counts. */
  stats: {
    tools: 'tools',
    scales: 'scales',
    drums: 'drum styles',
    notes: 'notes',
    devices: 'device guides',
    browser: 'Runs in the browser',
  },
  statsLabel: 'Onebar in numbers',
} as const;

/** The exploded synth beside the hero text. Its drawing is in components/landing/ExplodedSynth. */
export const HERO_SYNTH = {
  /** The whole drawing, for screen readers. The keys are labelled one by one. */
  drawing:
    'A 70s-style mono synth, taken apart into its layers: front panel, control board, voice board, keys and case. It comes apart when the page opens and goes back together as you scroll.',
  keys: 'Synth keys, C1 to C4: press one to play it',
  key: (note: string) => `Play ${note}`,
  /** The sections and knobs of the front panel, left to right. */
  panel: [
    {
      title: 'Oscillators',
      controls: [
        { label: 'Range', r: -60 },
        { label: 'Wave', r: 30 },
        { label: 'Tune', r: 10 },
      ],
    },
    {
      title: 'Mixer',
      controls: [
        { label: 'Osc 1', r: 40 },
        { label: 'Osc 2', r: -20 },
      ],
    },
    {
      title: 'Filter',
      controls: [
        { label: 'Cutoff', r: -10, big: true },
        { label: 'Emphasis', r: 60 },
        { label: 'Contour', r: 20 },
      ],
    },
    {
      title: 'Loudness',
      controls: [
        { label: 'Attack', r: -90 },
        { label: 'Decay', r: 0 },
        { label: 'Sustain', r: 80 },
      ],
    },
  ],
  jacks: ['Out', 'Phones', 'CV in', 'MIDI'],
  controlBoard: 'CONTROL BOARD · 11 POTS',
  voiceBoard: 'VOICE BOARD · MONO',
  psu: 'PSU · 120V',
} as const;

export const STAGES_STRIP = {
  title: 'From one bar to a finished track',
  aside: (n: number) => `${n} stages, in the order the notes use. Each one opens the tool for it.`,
} as const;

export const TOOL_GROUPS = {
  title: 'Every tool, one screen each',
  aside: 'Press the number keys to jump between them, like tracks in Live.',
  /** Read before the number key, for screen readers. */
  shortcut: 'Shortcut',
  /** The chip beside each group's name. */
  colors: {
    write: 'var(--color-amber)',
    build: 'var(--color-violet)',
    finish: 'var(--color-blue)',
    keep: 'var(--color-green)',
  } satisfies Record<NavGroup['id'], string>,
  /** An extra row under Keep, on the home page only: it opens the site search. */
  search: { label: 'Search', text: 'Find any note, device or page' },
} as const;

/** "See it work": three tools as they look in the studio, one tab each. */
export const SEE_IT_WORK = {
  title: 'See it work',
  aside: 'Three of the tools, as they look in the studio.',
  tabsLabel: 'Tools',
  open: (name: string) => `Open ${name}`,
  chords: {
    name: 'Chords',
    text: 'Pick a key, hear every chord that fits it, and see which notes to draw in the piano roll.',
    bullets: [
      'Every chord of the key, numbered the way theory books do',
      'Voicings, rhythms and loops you can play',
      'Download the loop as a .mid file for Live',
    ],
    href: '/chords',
    panel: 'Chords · Finder',
    readouts: { key: 'Key', scale: 'Scale', chord: 'Chord' },
    caption: 'Click a chord to hear it and see its notes on the keys.',
  },
  bass: {
    name: 'Bass',
    text: 'Basslines built from your chords that stay out of the kick’s way.',
    bullets: (patterns: number) => [
      `${patterns} one-bar patterns, from root notes to garage skips`,
      'Follows the roots of your chord loop',
      'Sub, saw and pluck sounds to try',
    ],
    href: '/bass',
    panel: 'Bassline',
    meta: 'Kick and bass',
    kick: 'Kick',
    bass: 'Bass',
    readout: (n: number) => `Chord ${n}`,
    value: (note: string) => `Bass ${note}`,
    caption: 'The kick and the bass take turns, so they never fight.',
  },
  reference: {
    name: 'Reference',
    text: 'Put your track next to one you love and see where they differ.',
    bullets: [
      'Loudness and tone, band by band',
      'Matched for loudness first, so you compare tone, not volume',
      'Your audio is measured in the browser',
    ],
    href: '/reference',
    panel: 'Compare',
    meta: 'Example',
    readouts: [
      { label: 'Yours', value: '−9.8 LUFS' },
      { label: 'Reference', value: '−8.1 LUFS' },
      { label: 'Difference', value: '+1.7 dB', accent: true },
    ],
    yours: 'Your track',
    theirs: 'Reference',
    caption: 'Highs roll off early: try a gentle shelf above 8 kHz.',
  },
} as const;

export interface FitCard {
  icon: AnyIcon;
  /** One of Live's track colours: the icon, on a faint tint of the same colour. */
  color: string;
  title: string;
  text: string;
}

export const FITS_LIVE = {
  title: 'Made to sit next to Live',
  aside:
    'It doesn’t replace your DAW. It keeps the theory, the patterns and the notes one tab away.',
  items: [
    {
      icon: 'loop',
      color: 'var(--color-orange)',
      title: 'Your key, everywhere',
      text: 'Set the key and tempo once. Chords, bass, synths and the loop dock all follow.',
    },
    {
      icon: 'download',
      color: 'var(--color-yellow)',
      title: 'Drag it into Live',
      text: 'Download any loop as a .mid file and drop it on a MIDI track.',
    },
    {
      icon: 'play',
      color: 'var(--color-green)',
      title: 'Keyboard shortcuts',
      text: 'Press 1 to 0 to jump between tools, and / to search.',
    },
    {
      icon: 'devices',
      color: 'var(--color-blue)',
      title: 'Standard or Suite',
      text: 'Device pages mark Suite-only devices and name a Standard alternative.',
    },
    {
      icon: 'chords',
      color: 'var(--color-violet)',
      title: 'Your MIDI keyboard',
      text: 'Plug one in and the Play page names every chord you hold.',
    },
    {
      icon: 'panel',
      color: 'var(--color-pink)',
      title: 'Runs in your browser',
      text: 'Every sound is made in the browser. Keep it open next to Live.',
    },
  ] satisfies readonly FitCard[],
} as const;

export const QUESTIONS = {
  title: 'Questions',
  aside: 'The short answers.',
  items: [
    [
      'Is 1bar a plugin?',
      'No. It is a website you keep open next to Live. Ideas go into Live as MIDI files, or by following the steps in Notes.',
    ],
    [
      'Do I need Live Suite?',
      'No. Everything works with any edition of Live 12. Device pages mark the devices that only come with Suite and name an alternative in Standard.',
    ],
    [
      'Do I need a MIDI keyboard?',
      'No. Every tool plays in the browser. If you plug a keyboard in, the Play page names the chords you play.',
    ],
    [
      'Is my audio uploaded when I compare a reference?',
      'No. The analyser decodes and measures both files in your browser.',
    ],
    [
      'Where do the notes come from?',
      'From the notebooks this site grew out of, rewritten as short steps, with the Live keys for each one.',
    ],
  ] as const satisfies readonly (readonly [string, string])[],
} as const;

export const START_CTA = {
  title: { first: 'Start with', accent: 'one bar.' },
  text: 'Pick a key, play a loop, and let the tools take you the rest of the way to a finished track.',
  notes: 'Read the notes',
  /** The loop under the buttons: these degrees of A minor, as clips. */
  loop: { root: 9, scale: 'Minor', degrees: [0, 5, 2, 6] },
  clipColors: [
    'var(--color-orange)',
    'var(--color-pink)',
    'var(--color-yellow)',
    'var(--color-lime)',
  ],
} as const;
