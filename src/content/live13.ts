/**
 * @file src/content/live13.ts
 * @author Asifur Rahman
 * @description Live 13: what Ableton has announced, and which of the notes each feature changes.
 * Taken from Ableton's "What's new in Live 13" page (ableton.com/en/live), checked on
 * `LIVE13.checked`. Press reports add detail that Ableton has not confirmed; that is left out.
 *
 * When Live 13 comes out:
 *  1. Set `stage` to 'released' and `released` to the date. The note's wording follows.
 *  2. Fix any `edition` that is still 'unconfirmed' once Ableton's edition table is out.
 *  3. Update `checked`.
 */

export type Live13Stage = 'announced' | 'beta' | 'released';

export const LIVE13 = {
  stage: 'beta' as Live13Stage,
  announced: '11 November 2026',
  /** The release window Ableton gives, until there is a date. */
  window: 'early 2027',
  /** The release date, once it is out. */
  released: null as string | null,
  checked: '30 November 2026',
  source: 'https://www.ableton.com/en/live/',
} as const;

export const LIVE13_KINDS = [
  'New instruments and effects',
  'Mixing',
  'Writing and editing',
  'Racks and sounds',
  'Push and Link',
] as const;

export type Live13Kind = (typeof LIVE13_KINDS)[number];

/**
 * 'suite': Ableton lists it as part of Live 13 Suite. 'unconfirmed': Ableton has not said which
 * editions get it yet.
 */
export type Live13Edition = 'suite' | 'unconfirmed';

export interface Live13Feature {
  name: string;
  kind: Live13Kind;
  what: string;
  edition: Live13Edition;
  /** For Suite features: what does the job in Live Standard. */
  standard?: string;
  /** The note it changes, by id, and what changes. */
  note: { id: string; title: string; change: string };
}

export const LIVE13_FEATURES: readonly Live13Feature[] = [
  // New instruments and effects
  {
    name: 'Drum Synth',
    kind: 'New instruments and effects',
    what: 'Design drums and percussion from scratch, with more than 20 drum engines.',
    edition: 'unconfirmed',
    note: {
      id: 'make-your-own-drums',
      title: 'Make your own drum sounds',
      change:
        'One instrument for synthesised kicks, snares and hats, instead of building each one in a synth.',
    },
  },
  {
    name: 'Looplet',
    kind: 'New instruments and effects',
    what: 'Layers and loops different parts of one sample with four playheads.',
    edition: 'suite',
    standard: 'Simpler in Slicing mode, or several Simplers in a Rack',
    note: {
      id: 'sampling-with-simpler',
      title: 'Sampling with Simpler',
      change: 'Another way to turn one sample into a moving loop.',
    },
  },
  {
    name: 'Transient Shaper',
    kind: 'New instruments and effects',
    what: 'Shapes the attack and the sustain of a sound separately: punchier hits, longer tails or choppy loops.',
    edition: 'suite',
    standard: "Drum Buss's Transients control, or a Compressor with a slow attack",
    note: {
      id: 'compression',
      title: 'Compression, limiting and gating',
      change: 'Punch without compression: turn the attack up directly.',
    },
  },
  {
    name: 'Clipper',
    kind: 'New instruments and effects',
    what: 'Tames peaks transparently, or drives into soft clipping.',
    edition: 'suite',
    standard: 'Saturator with Soft Clip on, or Limiter',
    note: {
      id: 'levels-and-loudness',
      title: 'Gain staging, headroom and loudness',
      change:
        'Shave the sharpest peaks before the limiter, so the master gets louder with less pumping.',
    },
  },
  {
    name: 'Softube effects',
    kind: 'New instruments and effects',
    what: 'Five Max for Live effects by Softube, modelled on studio hardware, for dynamics and tone.',
    edition: 'suite',
    standard: 'Compressor, Glue Compressor, EQ Eight and Saturator',
    note: {
      id: 'compression',
      title: 'Compression, limiting and gating',
      change: 'Hardware-style compressors and EQ to try against the stock ones.',
    },
  },

  // Mixing
  {
    name: 'Multiband Racks',
    kind: 'Mixing',
    what: 'Split a sound into frequency bands and process each band separately.',
    edition: 'unconfirmed',
    note: {
      id: 'eq-in-depth',
      title: 'EQ in depth',
      change: 'Compress or saturate only the lows or only the highs, without a workaround.',
    },
  },
  {
    name: 'Mid-Side Racks',
    kind: 'Mixing',
    what: 'Process the centre and the sides of a stereo sound separately.',
    edition: 'unconfirmed',
    note: {
      id: 'phase-mics-and-stereo',
      title: 'Phase, mics and stereo',
      change: 'Any effect in mid/side, not only EQ Eight.',
    },
  },
  {
    name: 'Device Slots',
    kind: 'Mixing',
    what: "An overview of each track's devices, right in the mixer.",
    edition: 'unconfirmed',
    note: {
      id: 'signal-flow',
      title: 'Signal flow: inserts, sends and groups',
      change: 'See every insert on every track from the mixer.',
    },
  },
  {
    name: 'Mixer updates',
    kind: 'Mixing',
    what: 'Send sliders, a Mixer Configuration menu for choosing which sections show, and an Unsolo button on the Main track.',
    edition: 'unconfirmed',
    note: {
      id: 'signal-flow',
      title: 'Signal flow: inserts, sends and groups',
      change: 'Sends are easier to read and set.',
    },
  },

  // Writing and editing
  {
    name: 'Step Sequencer',
    kind: 'Writing and editing',
    what: 'A new kind of clip for building beats, melodies and polyrhythms step by step.',
    edition: 'unconfirmed',
    note: {
      id: 'make-your-first-beat',
      title: 'Make your first beat',
      change: 'Program a beat on a step grid in Live, like the Drums page here.',
    },
  },
  {
    name: 'Capture Automation',
    kind: 'Writing and editing',
    what: 'Move controls while the music plays, then press Capture to turn the movements into automation.',
    edition: 'unconfirmed',
    note: {
      id: 'mixing-and-automation',
      title: 'Mixing and automation',
      change:
        'Ride a fader or sweep a filter first, and keep it afterwards, without arming anything.',
    },
  },
  {
    name: 'Envelope Clips',
    kind: 'Writing and editing',
    what: 'Clips that automate or modulate effects and mixer settings on Return tracks.',
    edition: 'unconfirmed',
    note: {
      id: 'reverb-and-delay',
      title: 'Reverb and delay',
      change: 'Shape a reverb or delay return over a section with a clip.',
    },
  },
  {
    name: 'ARA 2 support',
    kind: 'Writing and editing',
    what: 'Compatible audio-editing plug-ins, such as Melodyne, work inside Live. Live 13 Suite includes Melodyne essential.',
    edition: 'unconfirmed',
    note: {
      id: 'recording-sessions',
      title: 'Recording sessions: takes, room and live sound',
      change: 'Fix the pitch and timing of a comped vocal without leaving Live.',
    },
  },
  {
    name: 'Contextual Browsing',
    kind: 'Writing and editing',
    what: 'Load devices and swap presets from the device chain or the mixer, without going back to the browser.',
    edition: 'unconfirmed',
    note: {
      id: 'audio-effects-by-job',
      title: 'Audio effects by job',
      change: 'Try effects in place, where they go.',
    },
  },
  {
    name: 'Export updates',
    kind: 'Writing and editing',
    what: 'Exports tempo automation and time-signature changes, and writes MIDI files with more precise timing.',
    edition: 'unconfirmed',
    note: {
      id: 'saving-exporting-playing-live',
      title: 'Saving, exporting, playing live',
      change: 'Tempo changes survive the trip to another app.',
    },
  },

  // Racks and sounds
  {
    name: 'Rack updates',
    kind: 'Racks and sounds',
    what: 'Up to 32 Macros in a Rack, with custom mapping curves.',
    edition: 'unconfirmed',
    note: {
      id: 'suite-packs',
      title: 'The Packs in Live Suite',
      change: 'Pack racks can expose more controls than the eight they use now.',
    },
  },
  {
    name: 'Core Library updates',
    kind: 'Racks and sounds',
    what: 'New presets and Racks for vocals, guitars, mixing and mastering, plus new Drum Racks, samples and MIDI clips.',
    edition: 'unconfirmed',
    note: {
      id: 'suite-packs',
      title: 'The Packs in Live Suite',
      change: 'More starting points in the browser.',
    },
  },

  // Push and Link
  {
    name: 'Arrangement Sync for Ableton Link',
    kind: 'Push and Link',
    what: 'Keeps the Arrangement position in sync between devices and apps joined by Link.',
    edition: 'unconfirmed',
    note: {
      id: 'saving-exporting-playing-live',
      title: 'Saving, exporting, playing live',
      change: 'Play an arranged track in sync with another laptop or app.',
    },
  },
  {
    name: 'Push updates',
    kind: 'Push and Link',
    what: 'On Push 3: Custom Layouts, a Step Sequencer layout, a Performance Mixer and a better Device Mode. Push 2 gets the Step Sequencer and most of the Device Mode changes.',
    edition: 'unconfirmed',
    note: {
      id: 'saving-exporting-playing-live',
      title: 'Saving, exporting, playing live',
      change: 'More of a set can be played from Push alone.',
    },
  },
];

/** One line on where Live 13 is now, for the note's intro and the drawing. */
export function live13Status(l = LIVE13): string {
  if (l.stage === 'released' && l.released) return `Live 13 came out on ${l.released}.`;
  if (l.stage === 'beta')
    return `Ableton announced Live 13 on ${l.announced}. It is in public beta, with release planned for ${l.window}.`;
  return `Ableton announced Live 13 on ${l.announced}, for release in ${l.window}.`;
}
