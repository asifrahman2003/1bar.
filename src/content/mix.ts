/**
 * @file src/content/mix.ts
 * @author Asifur Rahman
 * @description Copy and data for the Mix page. Ported word for word from
 * reference/prototype/Mix.dc.html.
 */

import type { Tip } from './sampling';
import type { MixPreset } from '@/store/mixer';

export const MIX_INTRO = {
  title: 'A working mixer, one strip per track',
  intro:
    "Press play, then move faders, mute, solo and raise the sends to hear what each one does. Click a strip's name to see what goes on that track in Live.",
  mixer:
    'Eight parts playing a four-bar loop. Drag a fader, press M to mute or S to solo, and raise the A and B sends to add reverb and delay.',
  tryIdle: 'Pick one of these to hear a mixing move, or grab a fader yourself.',
} as const;

/** Labels for the v3 Mix page: panel titles, list names and short field names. */
export const MIX_COPY = {
  reset: 'Reset',
  movesTitle: 'Try this while it plays',
  idleLabel: 'Try this',
  listenLabel: 'Listen for',
  deviceMeta: 'Device view',
  chainLabel: 'Device chain, left to right',
  level: 'Level',
  sends: 'Sends',
  remember: 'Remember',
  tracksTitle: 'Tracks',
  tracksLabel: 'EQ tracks',
  eqMeta: 'Starting point',
  breatheTitle: 'Letting the mix breathe',
  pluginTipsTitle: 'Plugin basics',
  gearTip: 'Try this',
  gearStepsTitle: 'Using HiChord with Live',
} as const;

/** Where a device or tip came from: the owner's notes, or added while building the prototype. */
export type MixSource = 'notes' | 'added';

export interface MixDevice {
  name: string;
  why: string;
  source: MixSource;
}

export interface MixStrip {
  name: string;
  color: string;
  /** One line on what the track does. */
  role: string;
  /** Device chain, left to right. */
  chain: readonly MixDevice[];
  level: string;
  sends: string;
  remember: string;
}

const N: MixSource = 'notes';
const AD: MixSource = 'added';

/** Eight tracks, then the two returns and the main channel, in mixer order. */
export const MIX_STRIPS: readonly MixStrip[] = [
  {
    name: 'Kick',
    color: '#FFB32C',
    role: 'The anchor. Everything else is balanced against it.',
    chain: [
      {
        name: 'EQ Eight',
        why: 'Cut anything the kick does not need so the low end stays clean.',
        source: N,
      },
      { name: 'Drum Buss', why: 'Adds punch, weight and crunch in one device.', source: N },
      { name: 'Utility', why: 'Keep it mono and trim the gain.', source: N },
    ],
    level: 'Set this fader first and leave it. Bring every other track up against it.',
    sends: 'None. Keep the kick dry.',
    remember: 'Program the kick alone until it sits exactly on your reference.',
  },
  {
    name: 'Clap',
    color: '#FF8A4C',
    role: 'Marks beats 2 and 4.',
    chain: [
      { name: 'EQ Eight', why: 'High-pass the lows it does not need.', source: N },
      { name: 'Drum Buss', why: 'A little crunch helps it cut through.', source: N },
    ],
    level: 'Just under the kick.',
    sends: 'A touch of Reverb (A) for a short tail.',
    remember: 'Layer two claps or a clap and a snare for a bigger hit.',
  },
  {
    name: 'Hats',
    color: '#F2E55C',
    role: 'The 8th and 16th note movement.',
    chain: [
      { name: 'EQ Eight', why: 'High-pass everything below the hat itself.', source: N },
      { name: 'Auto Pan-Tremolo', why: 'Slow, subtle left-right movement.', source: N },
    ],
    level: 'Lower than you think. Hats get harsh fast.',
    sends: 'A little Reverb (A) at most.',
    remember: 'Vary the velocity before you reach for an effect.',
  },
  {
    name: 'Tops',
    color: '#B9E86A',
    role: 'An audio loop layered over the MIDI drums for texture.',
    chain: [
      {
        name: 'EQ Eight',
        why: 'Low-cut at about 200 Hz so only the tops come through.',
        source: N,
      },
      { name: 'Auto Filter', why: 'Automate it to open across a build.', source: N },
    ],
    level: 'Tucked behind the hats.',
    sends: 'Small amounts of both.',
    remember: 'Chop the loop: select beats and press 0 to mute them.',
  },
  {
    name: 'Bass',
    color: '#7EE0B0',
    role: 'Ties the drums to the harmony.',
    chain: [
      {
        name: 'Saturator',
        why: 'Warmth and harmonics so the bass reads on small speakers.',
        source: N,
      },
      { name: 'EQ Eight', why: 'Shape it around the kick.', source: N },
      {
        name: 'Compressor',
        why: 'Sidechain it to the kick so the bass ducks on every hit.',
        source: N,
      },
      { name: 'Utility', why: 'Mono the bass.', source: N },
    ],
    level: 'Close to the kick. Together they are the loudest things in the track.',
    sends: 'None. Reverb on bass blurs the low end.',
    remember: 'When in doubt, play the bottom note of the chord.',
  },
  {
    name: 'Chords',
    color: '#7CC4F5',
    role: 'The harmony from the chord finder.',
    chain: [
      { name: 'EQ Eight', why: 'High-pass the lows to leave room for the bass.', source: AD },
      { name: 'Chorus-Ensemble', why: 'Thickens the sound with detuned copies.', source: N },
      { name: 'Saturator', why: 'Warmth.', source: N },
      { name: 'Compressor', why: 'Sidechain to the kick for the pumping feel.', source: N },
    ],
    level: 'Turn these down first when the mix feels crowded.',
    sends: 'Reverb (A) for space, a little Delay (B).',
    remember: 'Add the root again an octave up for a fuller chord.',
  },
  {
    name: 'Lead',
    color: '#B79CF5',
    role: 'The hook: a pluck, a synth line or a chopped sample.',
    chain: [
      { name: 'EQ Eight', why: 'Carve out what clashes with the vocal or chords.', source: N },
      { name: 'Saturator', why: 'A little dirt helps it stand out.', source: N },
    ],
    level: 'Loud enough to follow, quiet enough to leave the vocal room.',
    sends: 'Delay (B) in time with the tempo, some Reverb (A).',
    remember: 'Repeat it. Repetition makes it sound intentional.',
  },
  {
    name: 'Vocal',
    color: '#F598B4',
    role: 'The top line, harmonies and chops.',
    chain: [
      {
        name: 'Auto Shift',
        why: 'Pitch correction, first in the chain and set to the song key.',
        source: N,
      },
      {
        name: 'EQ Eight',
        why: 'High-pass the lows, shelf up the highs for shimmer.',
        source: N,
      },
      {
        name: 'Compressor',
        why: 'Threshold down, output up, to even out the take.',
        source: N,
      },
    ],
    level: 'On top of everything except the kick.',
    sends: 'Reverb (A) and Delay (B), set by ear with the send knobs.',
    remember: 'Build the chain once, then Option-drag it to the other vocal tracks.',
  },
  {
    name: 'A Reverb',
    color: '#D8B48A',
    role: 'A return track. One reverb shared by every track that sends to it.',
    chain: [
      {
        name: 'Reverb',
        why: 'Set dry/wet to fully wet, because the dry sound is already on the track.',
        source: AD,
      },
      {
        name: 'EQ Eight',
        why: 'Cut the lows out of the reverb so it does not cloud the mix.',
        source: AD,
      },
    ],
    level: 'Bring it up until you notice it, then back it off a little.',
    sends: 'This is where send A arrives.',
    remember: 'Longer decay means a bigger room.',
  },
  {
    name: 'B Delay',
    color: '#E8D94A',
    role: 'A return track. One delay shared by every track that sends to it.',
    chain: [
      {
        name: 'Delay',
        why: 'Repeats in time with the tempo. Ping pong bounces them left and right.',
        source: N,
      },
      {
        name: 'Auto Filter',
        why: 'Thin out the repeats so they sit behind the dry sound.',
        source: AD,
      },
    ],
    level: 'Lower than the reverb.',
    sends: 'This is where send B arrives.',
    remember: 'Automate a send so the delay only catches the last word of a line.',
  },
  {
    name: 'Main',
    color: '#EDEDED',
    role: 'Everything ends up here.',
    chain: [
      {
        name: 'Spectrum',
        why: 'Shows the frequencies. It is for your eyes and changes nothing.',
        source: N,
      },
      { name: 'Limiter', why: 'Stops the mix getting too loud. It always goes last.', source: N },
    ],
    level: 'Leave it alone. If the mix is too loud, turn the tracks down instead.',
    sends: 'None.',
    remember: 'Use a fade on this track for the outro.',
  },
];

/** The short line under each return and the main strip, where the sends would be. */
export const STRIP_KIND: Readonly<Record<number, string>> = {
  8: 'Return: fed by send A',
  9: 'Return: fed by send B',
  10: 'Everything ends up here',
};

/** Colours of the send A and send B sliders, matching the two returns. */
export const SEND_COLORS = { A: '#D8B48A', B: '#E8D94A' } as const;

export interface MixMove {
  label: string;
  /** What to listen for once it plays. */
  tip: string;
  preset: MixPreset;
}

/** "Try this while it plays". Each move starts from the default mix. */
export const MIX_MOVES: readonly MixMove[] = [
  {
    label: 'Hear only kick and bass',
    tip: 'The foundation. Get these two balanced before anything else.',
    preset: { solo: [0, 4] },
  },
  {
    label: 'Turn the chords and tops down',
    tip: 'From Notes: turn down the tops and chords and you hear the low end much more.',
    preset: { volume: { 5: 0.25, 3: 0.2 } },
  },
  {
    label: 'Drown the vocal in reverb',
    tip: 'Send A at full: the vocal moves to the back of the room. Pull it down again to bring it forward.',
    preset: { solo: [7, 5], sendA: { 7: 1 }, sendB: { 7: 0 } },
  },
  {
    label: 'Delay on the lead',
    tip: 'Send B at full: every lead note repeats in time. Too much and the repeats crowd the next note.',
    preset: { solo: [6, 0], sendB: { 6: 1 }, sendA: { 6: 0 } },
  },
  {
    label: 'Take the kick out',
    tip: 'Everything feels like it is floating. This is the breakdown trick from the Arrange page.',
    preset: { mute: [0] },
  },
];

// ---------------------------------------------------------------------------
// EQ suggestions

export const EQ_INTRO = {
  title: 'EQ suggestions, track by track',
  intro:
    'Pick a track to see where to cut and boost. Open EQ Eight and try the moves in the order shown.',
  footnote:
    'These are common starting points, not rules. Move each band while the whole track plays and stop when it sounds right.',
} as const;

/** One band of the drawn curve: a high-pass, a bell or a shelf, in Hz and dB. */
export type EqBand =
  | { type: 'hp'; freq: number }
  | { type: 'bell'; freq: number; gain: number }
  | { type: 'shelf'; freq: number; gain: number };

export interface EqMove {
  /** Frequency range, as written on the page. */
  range: string;
  action: string;
  text: string;
}

export interface EqTrack {
  name: string;
  color: string;
  bands: readonly EqBand[];
  moves: readonly EqMove[];
}

const hp = (freq: number): EqBand => ({ type: 'hp', freq });
const bell = (freq: number, gain: number): EqBand => ({ type: 'bell', freq, gain });
const shelf = (freq: number, gain: number): EqBand => ({ type: 'shelf', freq, gain });
const mv = (range: string, action: string, text: string): EqMove => ({ range, action, text });

export const EQ_TRACKS: readonly EqTrack[] = [
  {
    name: 'Kick',
    color: '#FFB32C',
    bands: [hp(30), bell(60, 3), bell(300, -4), bell(3500, 3)],
    moves: [
      mv(
        '30 Hz',
        'High-pass',
        'the rumble below the kick. You cannot hear it and it eats headroom.',
      ),
      mv('50 to 80 Hz', 'Small boost', 'for weight, if the kick feels thin.'),
      mv('250 to 400 Hz', 'Cut', 'the boxy, cardboard part.'),
      mv('2 to 4 kHz', 'Small boost', 'for the click, so it reads on small speakers.'),
    ],
  },
  {
    name: 'Bass',
    color: '#7EE0B0',
    bands: [hp(30), bell(250, -3), bell(800, 2), shelf(6000, -4)],
    moves: [
      mv('30 Hz', 'High-pass', 'what is below the lowest note.'),
      mv('200 to 300 Hz', 'Cut', 'a little mud, so it does not cloud the chords.'),
      mv('700 Hz to 1 kHz', 'Small boost', 'so the notes can be heard on a phone.'),
      mv('Above 6 kHz', 'Roll off', 'fizz that the hats need more than the bass does.'),
    ],
  },
  {
    name: 'Chords',
    color: '#7CC4F5',
    bands: [hp(200), bell(350, -3), bell(3000, -2), shelf(10000, 2)],
    moves: [
      mv('150 to 250 Hz', 'High-pass', 'to leave the low end to the kick and bass.'),
      mv('300 to 400 Hz', 'Cut', 'the muddy build-up when several notes stack.'),
      mv('2 to 4 kHz', 'Dip', 'when a vocal or lead has to sit on top.'),
      mv('Above 10 kHz', 'Gentle shelf', 'for air, if they sound dull.'),
    ],
  },
  {
    name: 'Lead',
    color: '#B79CF5',
    bands: [hp(250), bell(500, -2), bell(2500, 2.5)],
    moves: [
      mv('200 to 300 Hz', 'High-pass', 'everything under the lowest note.'),
      mv('400 to 600 Hz', 'Cut', 'if it sounds honky or nasal.'),
      mv('2 to 3 kHz', 'Small boost', 'to bring it forward. Skip this if there is a vocal.'),
    ],
  },
  {
    name: 'Vocal',
    color: '#F598B4',
    bands: [hp(90), bell(300, -3), bell(4000, 3), shelf(11000, 3)],
    moves: [
      mv('80 to 100 Hz', 'High-pass', 'From Notes: carve out the lows you do not need.'),
      mv('200 to 400 Hz', 'Cut', 'the boxy, close-to-the-mic sound.'),
      mv('3 to 5 kHz', 'Boost', 'for presence, so words are clear.'),
      mv('Above 10 kHz', 'High shelf', 'From Notes: brings out the shimmer.'),
    ],
  },
  {
    name: 'Clap',
    color: '#FF8A4C',
    bands: [hp(150), bell(220, 2), bell(4000, 3)],
    moves: [
      mv('150 Hz', 'High-pass', 'to keep it out of the low end.'),
      mv('200 Hz', 'Small boost', 'for body, if it sounds thin.'),
      mv('3 to 5 kHz', 'Boost', 'for the crack.'),
    ],
  },
  {
    name: 'Hats',
    color: '#F2E55C',
    bands: [hp(500), bell(4000, -2.5), shelf(10000, 2)],
    moves: [
      mv('400 to 600 Hz', 'High-pass', 'hard. Hats have nothing useful down there.'),
      mv('3 to 5 kHz', 'Cut', 'if they are harsh or tiring.'),
      mv('Above 10 kHz', 'Gentle shelf', 'for sparkle.'),
    ],
  },
  {
    name: 'Reverb return',
    color: '#D8B48A',
    bands: [hp(400), shelf(7000, -6)],
    moves: [
      mv('300 to 500 Hz', 'High-pass', 'so the reverb does not add mud under the mix.'),
      mv('Above 7 kHz', 'Roll off', 'so the tail sits behind the dry sound.'),
    ],
  },
];

/** Frequency labels under the curve. */
export const EQ_AXIS = ['20 Hz', '200', '2 k', '20 k'] as const;

export const BREATHE_TIPS: readonly Tip[] = [
  {
    source: 'notes',
    title: 'Turn things down first',
    body: 'Ask what can come down before you boost anything. Lowering the tops and chords brings out the low end.',
  },
  {
    source: 'notes',
    title: 'High-pass what does not need lows',
    body: 'Only the kick and bass need the bottom octaves. Carve the lows out of everything else.',
  },
  {
    source: 'added',
    title: 'Cut before you boost',
    body: 'Removing a clash usually works better than turning something up over it.',
  },
  {
    source: 'added',
    title: 'One sound per range',
    body: 'If two parts live in the same range, change the octave of one, or cut a little from one where they overlap.',
  },
  {
    source: 'notes',
    title: 'Sidechain the low end',
    body: 'Duck the bass when the kick hits so they take turns.',
  },
  {
    source: 'added',
    title: 'Leave headroom',
    body: 'Keep the main meter well below the top while you mix. The limiter comes last, not first.',
  },
  {
    source: 'added',
    title: 'Space comes from silence',
    body: 'Short notes and gaps between phrases do more than any plugin. Mute a part and see if you miss it.',
  },
  {
    source: 'added',
    title: 'Put reverb on a return',
    body: 'One shared reverb, with its lows cut, keeps tracks clear and still gives them a room.',
  },
  {
    source: 'added',
    title: 'Check it quietly and in mono',
    body: 'If the kick, bass and vocal still read at low volume and in mono, the balance is right.',
  },
];

// ---------------------------------------------------------------------------
// Plugins

export const PLUGINS_INTRO = {
  title: 'Plugins: what to use and when',
  intro:
    'A plugin is an instrument or effect from another company that loads inside Live. Start with what Live already has.',
  footnote:
    "Free means free to download and keep. Some free picks need an account, or are the free edition of a paid plugin; the cell says so. Every pick runs on current Macs, including Apple silicon; check the maker's page for your macOS version. Prices and versions change; check the maker's page. Checked in November 2026.",
} as const;

export const PLUGIN_TIPS: readonly Tip[] = [
  {
    source: 'added',
    title: 'Formats on a Mac',
    body: 'Live loads Audio Units (AU), VST2 and VST3. Prefer VST3 or AU, and use only one format of a plugin inside a Set.',
  },
  {
    source: 'added',
    title: 'If a plugin does not show up',
    body: "Open Live's Settings, go to Plug-Ins, switch on the format's folder and press Rescan.",
  },
  {
    source: 'notes',
    title: 'Learn the seven stock effects first',
    body: 'EQ Eight, Compressor, Drum Buss, Saturator, Reverb, Delay and Utility cover a first track. Add a plugin only when you can hear what is missing without it.',
  },
];

/**
 * The Live 12 devices the plugin guide may name. Checked against Ableton's edition comparison.
 * The Suite-only ones (Operator, Wavetable, Meld, Sampler, Roar, Hybrid Reverb, Echo) are in
 * editions.ts, so `WithSuiteTags` tags them.
 */
export const PLUGIN_LIVE_DEVICES = [
  'Drift',
  'Analog',
  'Wavetable',
  'Operator',
  'Meld',
  'Simpler',
  'Sampler',
  'Drum Rack',
  'Drum Sampler',
  'EQ Eight',
  'Channel EQ',
  'Compressor',
  'Glue Compressor',
  'Drum Buss',
  'Saturator',
  'Overdrive',
  'Roar',
  'Reverb',
  'Hybrid Reverb',
  'Delay',
  'Echo',
  'Filter Delay',
  'Chorus-Ensemble',
  'Utility',
  'Auto Pan-Tremolo',
  'Redux',
  'Vinyl Distortion',
  'Erosion',
  'Auto Shift',
  'Multiband Dynamics',
  'Limiter',
  'Spectrum',
] as const;

export type PluginLiveDevice = (typeof PLUGIN_LIVE_DEVICES)[number];

/** A Live 12 Standard device the stock setup names. */
export type StockDevice = PluginLiveDevice | 'Auto Filter';

export interface StockRow {
  /** The musical element, or the job for the effect rows. */
  element: string;
  devices: readonly StockDevice[];
  /** A Core Library preset to load into the device, when the notes name one. */
  preset?: string;
  purpose: string;
}

/** From the owner's notes (Music production 3): a whole track with Live 12 Standard's stock devices. */
export const STOCK_SETUP = {
  title: 'A whole track with Live 12 Standard only',
  intro:
    "You can make a whole track with Live 12 Standard's stock instruments and effects. No paid plugins.",
  caption: 'Stock instruments and effects for each part of a track, in Live 12 Standard',
  columns: { element: 'Musical element', device: 'Ableton Live device', purpose: 'Purpose' },
} as const;

export const STOCK_ROWS: readonly StockRow[] = [
  {
    element: 'Drums',
    devices: ['Drum Rack'],
    preset: '909 Core Kit',
    purpose: 'Kick, clap, hi-hats',
  },
  { element: 'Chords', devices: ['Drift'], purpose: 'Warm synth chords' },
  { element: 'Melody', devices: ['Drift', 'Simpler'], purpose: 'Plucks, leads, sampled sounds' },
  { element: 'Bassline', devices: ['Drift'], purpose: 'Deep, groovy bass' },
  { element: 'Percussion', devices: ['Drum Rack'], purpose: 'Shakers, congas, bongos' },
  { element: 'Atmosphere', devices: ['Simpler'], purpose: 'Textures and ambient samples' },
  { element: 'EQ', devices: ['EQ Eight'], purpose: 'Shape frequencies' },
  { element: 'Warmth', devices: ['Saturator'], purpose: 'Add character and harmonics' },
  { element: 'Movement', devices: ['Auto Filter'], purpose: 'Build tension and movement' },
  { element: 'Dynamics', devices: ['Compressor'], purpose: 'Control dynamics and sidechain' },
  { element: 'Space', devices: ['Reverb', 'Delay'], purpose: 'Add depth and atmosphere' },
];

export type PluginGroup = 'sources' | 'tone' | 'space' | 'vocals' | 'finishing';

export const PLUGIN_GROUPS: Readonly<Record<PluginGroup, string>> = {
  sources: 'Sound sources',
  tone: 'Tone and dynamics',
  space: 'Space and movement',
  vocals: 'Vocals',
  finishing: 'Finishing and metering',
};

/** One plugin, linked to the maker's own product page. */
export interface PluginPick {
  name: string;
  maker: string;
  href: string;
  /** A short catch, such as "free edition" or "free account". */
  note?: string;
}

/** A Live device for the job, with the part of it to use when that matters. */
export interface LiveUse {
  name: PluginLiveDevice;
  detail?: string;
}

export interface PluginJob {
  job: string;
  group: PluginGroup;
  /** Up to two free picks. When there are none, `freeNote` says why. */
  free: readonly PluginPick[];
  freeNote?: string;
  /** Up to two paid picks. */
  paid: readonly PluginPick[];
  live: readonly LiveUse[];
  liveNote?: string;
  liveLink?: { label: string; href: string };
}

export const PLUGIN_COPY = {
  filterTitle: 'Filter',
  filterLabel: 'Show picks',
  groupLabel: 'Show jobs',
  allGroups: 'All jobs',
  columns: {
    job: 'Job',
    free: 'Free to try',
    paid: 'Paid, worth it later',
    live: 'In Live already',
  },
  caption: 'Plugins for each job, free and paid, next to the Live devices that already do it',
} as const;

export type PluginFilter = 'all' | 'free' | 'paid';

export const PLUGIN_FILTERS: readonly { id: PluginFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'free', label: 'Free only' },
  { id: 'paid', label: 'Paid only' },
];

// Makers' product pages, all checked in November 2026.
const FF = 'FabFilter';
const KH_ESSENTIALS = 'https://kilohearts.com/products/kilohearts_essentials';
const VALHALLA = 'https://valhalladsp.com/shop';
const NI = 'https://www.native-instruments.com/products';
const IZ = 'https://www.izotope.com/products';
const SUPERMASSIVE = `${VALHALLA}/reverb/valhalla-supermassive/`;

export const PLUGIN_JOBS: readonly PluginJob[] = [
  // Sound sources
  {
    job: 'Synth',
    group: 'sources',
    free: [
      {
        name: 'Vital',
        maker: 'Vital Audio',
        href: 'https://vital.audio/',
        note: 'Basic tier, free account',
      },
      { name: 'Surge XT', maker: 'Surge Synth Team', href: 'https://surge-synthesizer.github.io/' },
    ],
    paid: [
      { name: 'Serum 2', maker: 'Xfer Records', href: 'https://xferrecords.com/products/serum-2' },
      {
        name: 'Pigments',
        maker: 'Arturia',
        href: 'https://www.arturia.com/products/software-instruments/pigments/overview',
      },
    ],
    live: [
      { name: 'Drift' },
      { name: 'Analog' },
      { name: 'Wavetable' },
      { name: 'Operator' },
      { name: 'Meld' },
    ],
  },
  {
    job: 'FM synth',
    group: 'sources',
    free: [{ name: 'Dexed', maker: 'asb2m10', href: 'https://asb2m10.github.io/dexed/' }],
    paid: [{ name: 'FM8', maker: 'Native Instruments', href: `${NI}/fm8` }],
    live: [{ name: 'Operator' }],
  },
  {
    job: 'Keys, strings and sampled instruments',
    group: 'sources',
    free: [
      {
        name: 'Decent Sampler',
        maker: 'Decent Samples',
        href: 'https://www.decentsamples.com/product/decent-sampler-plugin/',
        note: 'email to download',
      },
      {
        name: 'Kontakt 8 Player',
        maker: 'Native Instruments',
        href: `${NI}/kontakt-player`,
        note: 'free player, NI account',
      },
    ],
    paid: [
      { name: 'Kontakt 8', maker: 'Native Instruments', href: `${NI}/kontakt` },
      {
        name: 'Keyscape',
        maker: 'Spectrasonics',
        href: 'https://www.spectrasonics.net/products/keyscape/overview.php',
      },
    ],
    live: [{ name: 'Simpler' }, { name: 'Sampler' }],
  },
  {
    job: 'Drums',
    group: 'sources',
    free: [],
    freeNote: 'Start with Live: Drum Rack and Drum Sampler come with every edition.',
    paid: [
      { name: 'XO', maker: 'XLN Audio', href: 'https://www.xlnaudio.com/products/xo' },
      { name: 'Battery 4', maker: 'Native Instruments', href: `${NI}/battery` },
    ],
    live: [{ name: 'Drum Rack' }, { name: 'Drum Sampler' }],
  },

  // Tone and dynamics
  {
    job: 'EQ',
    group: 'tone',
    free: [
      {
        name: 'TDR Nova',
        maker: 'Tokyo Dawn Records',
        href: 'https://www.tokyodawn.net/tdr-nova/',
        note: 'free edition',
      },
    ],
    paid: [
      {
        name: 'Pro-Q 4',
        maker: FF,
        href: 'https://www.fabfilter.com/products/pro-q-4-equalizer-plug-in',
      },
    ],
    live: [{ name: 'EQ Eight' }, { name: 'Channel EQ' }],
  },
  {
    job: 'Compressor',
    group: 'tone',
    free: [
      {
        name: 'TDR Kotelnikov',
        maker: 'Tokyo Dawn Records',
        href: 'https://www.tokyodawn.net/tdr-kotelnikov/',
        note: 'free edition',
      },
      {
        name: 'DC1A',
        maker: 'Klanghelm',
        href: 'https://klanghelm.com/contents/products/DC1A.html',
      },
    ],
    paid: [
      {
        name: 'Pro-C 3',
        maker: FF,
        href: 'https://www.fabfilter.com/products/pro-c-3-compressor-plug-in',
      },
    ],
    live: [{ name: 'Compressor' }, { name: 'Glue Compressor' }],
  },
  {
    job: 'Transients (punch and snap)',
    group: 'tone',
    free: [
      {
        name: 'Transient Shaper',
        maker: 'Kilohearts',
        href: KH_ESSENTIALS,
        note: 'in Kilohearts Essentials, free account',
      },
    ],
    paid: [
      {
        name: 'Oxford TransMod',
        maker: 'Sonnox',
        href: 'https://sonnox.com/products/oxford-transmod',
      },
    ],
    live: [{ name: 'Drum Buss', detail: 'Transients' }],
  },
  {
    job: 'Saturation and distortion',
    group: 'tone',
    free: [
      {
        name: 'IVGI',
        maker: 'Klanghelm',
        href: 'https://klanghelm.com/contents/products/IVGI.html',
      },
      {
        name: 'Saturation Knob',
        maker: 'Softube',
        href: 'https://www.softube.com/plug-ins/saturation-knob',
        note: 'free account',
      },
    ],
    paid: [
      {
        name: 'Decapitator',
        maker: 'Soundtoys',
        href: 'https://www.soundtoys.com/product/decapitator/',
      },
      {
        name: 'Saturn 2',
        maker: FF,
        href: 'https://www.fabfilter.com/products/saturn-2-multiband-distortion-saturation-plug-in',
      },
    ],
    live: [{ name: 'Saturator' }, { name: 'Overdrive' }, { name: 'Roar' }],
  },

  // Space and movement
  {
    job: 'Reverb',
    group: 'space',
    free: [
      { name: 'Supermassive', maker: 'Valhalla DSP', href: SUPERMASSIVE },
      {
        name: 'TAL-Reverb-4',
        maker: 'TAL Software',
        href: 'https://tal-software.com/products/tal-reverb-4',
      },
    ],
    paid: [
      {
        name: 'VintageVerb',
        maker: 'Valhalla DSP',
        href: `${VALHALLA}/reverb/valhalla-vintage-verb/`,
      },
      {
        name: 'Pro-R 2',
        maker: FF,
        href: 'https://www.fabfilter.com/products/pro-r-2-reverb-plug-in',
      },
    ],
    live: [{ name: 'Reverb' }, { name: 'Hybrid Reverb' }],
  },
  {
    job: 'Delay',
    group: 'space',
    free: [
      { name: 'Supermassive', maker: 'Valhalla DSP', href: SUPERMASSIVE, note: 'its delay modes' },
      {
        name: 'Dual Delay',
        maker: 'Kilohearts',
        href: KH_ESSENTIALS,
        note: 'in Kilohearts Essentials, free account',
      },
    ],
    paid: [
      { name: 'EchoBoy', maker: 'Soundtoys', href: 'https://www.soundtoys.com/product/echoboy/' },
      { name: 'Valhalla Delay', maker: 'Valhalla DSP', href: `${VALHALLA}/delay/valhalla-delay/` },
    ],
    live: [{ name: 'Delay' }, { name: 'Echo' }, { name: 'Filter Delay' }],
  },
  {
    job: 'Chorus and stereo width',
    group: 'space',
    free: [
      {
        name: 'TAL-Chorus-LX',
        maker: 'TAL Software',
        href: 'https://tal-software.com/products/tal-chorus-lx',
      },
      {
        name: 'Ozone Imager 2',
        maker: 'iZotope',
        href: `${IZ}/ozone-imager`,
        note: 'free account',
      },
    ],
    paid: [
      {
        name: 'MicroShift',
        maker: 'Soundtoys',
        href: 'https://www.soundtoys.com/product/microshift/',
      },
    ],
    live: [{ name: 'Chorus-Ensemble' }, { name: 'Utility', detail: 'Width' }],
  },
  {
    job: 'Sidechain and volume shaping',
    group: 'space',
    free: [],
    freeNote: "Use Live: open Compressor's Sidechain and pick the kick under Audio From.",
    paid: [
      { name: 'ShaperBox 3', maker: 'Cableguys', href: 'https://www.cableguys.com/shaperbox' },
      { name: 'Kickstart 2', maker: 'Cableguys', href: 'https://www.kickstart-plugin.com/' },
    ],
    live: [{ name: 'Compressor', detail: 'Sidechain' }, { name: 'Auto Pan-Tremolo' }],
  },
  {
    job: 'Lo-fi and vinyl',
    group: 'space',
    free: [{ name: 'Vinyl', maker: 'iZotope', href: `${IZ}/vinyl`, note: 'free account' }],
    paid: [
      {
        name: 'RC-20 Retro Color',
        maker: 'XLN Audio',
        href: 'https://www.xlnaudio.com/products/addictive_fx/effect/rc-20_retro_color',
      },
    ],
    live: [{ name: 'Redux' }, { name: 'Vinyl Distortion' }, { name: 'Erosion' }],
  },

  // Vocals
  {
    job: 'Pitch correction',
    group: 'vocals',
    free: [
      {
        name: 'Graillon 3',
        maker: 'Auburn Sounds',
        href: 'https://www.auburnsounds.com/products/Graillon.html',
        note: 'Free Edition',
      },
    ],
    paid: [
      {
        name: 'Auto-Tune Pro 11',
        maker: 'Antares',
        href: 'https://www.antarestech.com/products/pitch-correction/pro',
      },
      {
        name: 'Melodyne 5',
        maker: 'Celemony',
        href: 'https://www.celemony.com/en/melodyne/what-is-melodyne',
      },
    ],
    live: [{ name: 'Auto Shift' }],
  },
  {
    job: 'De-esser (harsh S sounds)',
    group: 'vocals',
    free: [
      {
        name: 'T-De-Esser 2',
        maker: 'Techivation',
        href: 'https://www.techivation.com/t-de-esser',
        note: 'free account',
      },
    ],
    paid: [
      {
        name: 'Pro-DS',
        maker: FF,
        href: 'https://www.fabfilter.com/products/pro-ds-de-esser-plug-in',
      },
    ],
    live: [{ name: 'Multiband Dynamics', detail: 'top band' }, { name: 'EQ Eight' }],
  },

  // Finishing and metering
  {
    job: 'Limiter',
    group: 'finishing',
    free: [{ name: 'LoudMax', maker: 'Thomas Mundt', href: 'https://loudmax.blogspot.com/' }],
    paid: [
      {
        name: 'Pro-L 2',
        maker: FF,
        href: 'https://www.fabfilter.com/products/pro-l-2-true-peak-limiter-plug-in',
      },
    ],
    live: [{ name: 'Limiter' }],
  },
  {
    job: 'Loudness meter (LUFS)',
    group: 'finishing',
    free: [
      {
        name: 'Youlean Loudness Meter 2',
        maker: 'Youlean',
        href: 'https://youlean.co/youlean-loudness-meter/',
        note: 'free edition',
      },
    ],
    paid: [{ name: 'Insight 2', maker: 'iZotope', href: `${IZ}/insight` }],
    live: [],
    liveNote: 'Spectrum shows frequencies, not loudness.',
  },
  {
    job: 'Spectrum analyser',
    group: 'finishing',
    free: [{ name: 'SPAN', maker: 'Voxengo', href: 'https://www.voxengo.com/product/span/' }],
    paid: [
      { name: 'SPAN Plus', maker: 'Voxengo', href: 'https://www.voxengo.com/product/spanplus/' },
      {
        name: 'Pro-Q 4',
        maker: FF,
        href: 'https://www.fabfilter.com/products/pro-q-4-equalizer-plug-in',
        note: 'its analyser',
      },
    ],
    live: [{ name: 'Spectrum' }],
  },
  {
    job: 'Mastering suite',
    group: 'finishing',
    free: [],
    freeNote: 'No free all-in-one worth it. Chain the free picks above.',
    paid: [{ name: 'Ozone 12', maker: 'iZotope', href: `${IZ}/ozone-standard` }],
    live: [
      { name: 'EQ Eight' },
      { name: 'Glue Compressor' },
      { name: 'Saturator' },
      { name: 'Utility' },
      { name: 'Limiter' },
    ],
    liveLink: { label: 'The chain on the Master page', href: '/master' },
  },
];

// ---------------------------------------------------------------------------
// Gear

/** The HiChord buttons panel: the seven chords of the control bar's key, playable. Added. */
export const GEAR_BUTTONS = {
  title: 'HiChord’s seven buttons',
  intro:
    'These are the seven chords its buttons play in the key and scale set in the control bar. Press one to hear it; change the key and they follow.',
  notSeven:
    'HiChord’s seven buttons follow a seven-note scale. Pick one, such as Major or Minor, in the control bar to see them here.',
} as const;

export const GEAR = {
  title: 'Hardware that plugs into the DAW',
  kicker: 'Added · from the HiChord manual',
  heading: 'HiChord: the chord finder as a hardware box',
  body: "Seven buttons play the seven chords of the key and scale you set, and a joystick changes each chord's colour. It is the same idea as the seven chord cards below.",
  highlight:
    'Set HiChord to the key you picked above and its seven buttons match the seven chord cards.',
  chips: ['12 keys', '10 scales', 'USB-C MIDI', 'USB audio', '6-track looper'],
  steps: [
    {
      title: 'Plug it in with USB-C.',
      text: 'The manual says it shows up as a MIDI device in any DAW, and one cable carries MIDI and audio together.',
    },
    {
      title: "Play Live's instruments with it.",
      text: "Enable it as a MIDI input in Live's Settings, arm a MIDI track and record. The chords land as notes you can edit.",
    },
    {
      title: 'Or record its own sound.',
      text: 'Choose it as the audio input on an audio track. No separate interface needed.',
    },
    {
      title: 'Sketch away from the computer.',
      text: 'The looper holds six tracks of about 20 seconds each, enough for a chord idea to rebuild in Live later.',
    },
    {
      title: 'Know the limits.',
      text: 'MIDI In is off by default, so Live will not drive it until that is turned on in its companion app.',
    },
  ],
} as const;
