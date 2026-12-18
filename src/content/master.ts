/**
 * @file src/content/master.ts
 * @author Asifur Rahman
 * @description Copy and data for the Finishing and mastering page.
 *
 * Anything marked 'notes' comes from the owner's notes (reference/notes-source) and keeps
 * their wording where it can. Everything marked 'added' was written for this page.
 * Loudness figures and export-dialog names were checked against the sources in
 * LOUDNESS_SOURCES and EXPORT_SOURCES in November 2026.
 */

import type { InlineLink, Tip, TipSource } from './sampling';

const N: TipSource = 'notes';
const AD: TipSource = 'added';

/** An external page a figure or setting was checked against. */
export interface SourceLink {
  label: string;
  href: string;
}

// ---------------------------------------------------------------------------
// Top of the page

export const MASTER_PAGE = {
  title: 'Finishing and mastering',
  description:
    'Finish a mix in Ableton Live, build a simple master chain, hit sensible loudness targets for Spotify, Apple Music and clubs, export the right file and check it before you send it out.',
} as const;

/** "In your process": the line that ties this page back to Home stage 9 and the Mix page. */
export const PROCESS_LINE = {
  lead: 'In your process',
  before: 'This is ',
  stage: { label: 'stage 9, Finish and export', href: '/#process' },
  middle: '. Get the balance right on the ',
  mix: { label: 'Mix page', href: '/mix' },
  after: ' first, then work down this page.',
} as const;

/** Labels for the v3 Master page: panel titles, readouts and short field names. */
export const MASTER_COPY = {
  chainTitle: 'Main',
  chainMeta: 'Master chain',
  chainLabel: 'Device chain, left to right',
  optional: 'Optional',
  lastLabel: 'Last on the Main track',
  meterLabel: 'Metering',
  processLabel: 'In your process',
  loudnessTitle: 'Loudness targets by platform',
  loudnessMeta: 'LUFS · dBTP',
  advice: 'One master',
  sourcesLabel: 'Sources',
  exportTitle: 'Export Audio/Video',
  exportKeys: 'Cmd Shift R',
  exportStepsTitle: 'How to export',
  exportNotesLabel: 'Good to know',
  checklistTitle: 'Before you send it out',
  checklistMeta: 'Saved in this browser',
  checklistProgress: 'Progress',
  reset: 'Reset',
  ready: 'Ready to send.',
  tipsTitle: 'Mastering tips',
  targetsTitle: 'The numbers to check',
} as const;

/** The three numbers to remember, shown as readouts above the loudness table. */
export const LOUDNESS_READOUTS: readonly {
  label: string;
  value: string;
  unit: string;
  note: string;
}[] = [
  {
    label: 'Streaming',
    value: '−14',
    unit: 'LUFS',
    note: 'Integrated, one master for every service',
  },
  { label: 'Ceiling', value: '−1', unit: 'dBTP', note: 'True peak, set on Limiter' },
  { label: 'Clubs', value: '−9 to −6', unit: 'LUFS', note: 'A range people use, not a target' },
];

// ---------------------------------------------------------------------------
// 1. Finish the mix first

export const FINISH_INTRO = {
  title: 'Finish the mix first',
  intro:
    'Mastering makes a finished mix louder and more even. It cannot fix a mix, so make sure the mix is done before you start.',
} as const;

export interface FinishStep {
  lead: string;
  text: string;
  source: TipSource;
  link?: InlineLink;
}

export const FINISH_STEPS: readonly FinishStep[] = [
  {
    lead: 'Leave headroom.',
    text: 'With the master chain off, the Main track should peak around −6 to −3 dBFS. If it is hotter, select all the tracks and pull their faders down together.',
    source: AD,
  },
  {
    lead: 'Nothing clips.',
    text: 'No red on the Main meter, and no device on a track distorting when you did not ask it to.',
    source: AD,
  },
  {
    lead: 'Check it in mono and quietly.',
    text: 'Put Utility on the Main track and switch on Mono for a moment. Then turn your speakers right down. If the kick, bass and vocal still come through, the balance is right.',
    source: AD,
  },
  {
    lead: 'Take a break.',
    text: 'Your ears get used to a mix quickly. Come back the next day before you call it finished.',
    source: AD,
  },
  {
    lead: 'Compare with a reference.',
    text: 'Load a finished track you like into the Reference track analyser and switch between the two at the same loudness.',
    source: AD,
    link: { match: 'Reference track analyser', href: '/reference' },
  },
  {
    lead: 'Bounce a pre-master.',
    text: 'Switch the master chain off and export a 32-bit WAV, as in Export it from Live below. It is your safety copy, and the file a mastering engineer will ask for.',
    source: AD,
    link: { match: 'Export it from Live', href: '/master?view=export' },
  },
];

// ---------------------------------------------------------------------------
// 2. A simple master chain

export const CHAIN_INTRO = {
  title: 'A simple master chain in Live',
  intro:
    'Five Live devices on the Main track, left to right. Every move here is small. If you need a big one, go back to the mix.',
} as const;

export interface ChainDevice {
  name: string;
  /** Optional devices are shown with an "Optional" label. */
  optional?: boolean;
  does: string;
  start: string;
  listen: string;
  /** Where "what it does" comes from. */
  source: TipSource;
}

export const MASTER_CHAIN: readonly ChainDevice[] = [
  {
    name: 'EQ Eight',
    does: 'Broad, gentle tone changes for the whole mix, and a low cut for rumble you cannot hear.',
    start:
      'Set band 1 to a low cut at 20 to 30 Hz. Keep any other boost or cut to 1 or 2 dB, with a wide Q.',
    listen:
      'The mix should sound like itself, only a little better. If a move changes the balance, fix it in the mix instead.',
    source: AD,
  },
  {
    name: 'Glue Compressor',
    does: 'A gentler compressor for blending things together, often used on drums or the full mix.',
    start:
      'Ratio 2, Attack 10 or 30 ms, Release on A (auto). Lower Threshold until the needle shows 1 to 2 dB of gain reduction, then match the level with Makeup.',
    listen:
      'The parts should feel more together, not smaller. If the kick loses its snap, choose a slower Attack or raise Threshold.',
    source: N,
  },
  {
    name: 'Saturator',
    optional: true,
    does: 'Adds warmth and harmonics.',
    start:
      'Analog Clip, Drive at 1 to 3 dB, Output down by the same amount, Dry/Wet around 20 to 40%.',
    listen:
      'Switch it on and off at the same level. If you do not prefer it on, leave it off. Roar can do this too, but Saturator is all you need.',
    source: N,
  },
  {
    name: 'Utility',
    does: 'Changes gain, stereo width and panning, and can mono the bass. Very handy.',
    start:
      'Switch on Bass Mono and set Bass Mono Frequency to about 100 to 150 Hz. Leave Width at 100%.',
    listen:
      'The low end should feel more solid on a phone and a club system. Press Mono for a second to check the whole mix.',
    source: N,
  },
  {
    name: 'Limiter',
    does: 'Stops the sound getting too loud. It goes last on the main track.',
    start:
      'Ceiling at −1.0 dB with the True Peak ceiling mode on, Release on Auto. Raise Gain until a loudness meter reads your target, with 1 to 3 dB of gain reduction on the loudest peaks.',
    listen:
      'If the kick goes flat or the mix starts to pump, back Gain off. Punchy and a little quieter beats loud and flat.',
    source: N,
  },
];

export const CHAIN_LAST_NOTE = {
  lead: 'Limiter must be the last device on the Main track.',
  text: 'Anything after it can push the peaks back over the ceiling, and so can the Main fader, so leave that at 0 dB. A meter is the only thing that can go after it, because it does not change the sound.',
} as const;

export const CHAIN_METER_NOTE =
  'To read LUFS, add a loudness meter plugin after Limiter, such as the free Youlean Loudness Meter. Watch the integrated reading over the whole song.';

// ---------------------------------------------------------------------------
// 3. Loudness targets

export const LOUDNESS_INTRO = {
  title: 'How loud: loudness targets',
  intro:
    'Streaming services turn loud songs down to a common level, so a very loud master gains nothing there. Clubs are different.',
} as const;

export const LUFS_PRIMER = {
  title: 'New to loudness?',
  body: [
    'Loudness is measured in LUFS (loudness units relative to full scale). It follows how loud music sounds to you over time, and the integrated figure covers the whole song. −14 LUFS is louder than −16.',
    'dBFS is the level of a single sample, and 0 dBFS is the very top. dB true peak (dBTP) is the same scale, measured between the samples too, where a peak can still clip after it is converted or turned into an MP3. That is why the ceiling sits at −1 dBTP, not 0.',
  ],
} as const;

/** How sure the target figure is. */
export type TargetStatus = 'published' | 'unpublished' | 'none';

export const TARGET_STATUS_LABEL: Readonly<Record<TargetStatus, string>> = {
  published: 'Published',
  unpublished: 'Not published',
  none: 'No normalisation',
};

export interface LoudnessRow {
  platform: string;
  /** Normalisation level as shown. "About" when the service does not publish it. */
  target: string;
  status: TargetStatus;
  /** Recommended true-peak ceiling for your master. */
  ceiling: string;
  meaning: string;
  /** Keys into LOUDNESS_SOURCES. */
  sources: readonly LoudnessSourceKey[];
}

export type LoudnessSourceKey =
  'spotify' | 'apple' | 'td1008' | 'youtube' | 'soundcloud' | 'tidal' | 'izotope';

export const LOUDNESS_SOURCES: Readonly<Record<LoudnessSourceKey, SourceLink>> = {
  spotify: {
    label: 'Spotify for Artists: Loudness normalization',
    href: 'https://support.spotify.com/us/artists/article/loudness-normalization/',
  },
  apple: {
    label: 'Apple Digital Masters (PDF)',
    href: 'https://www.apple.com/itunes/docs/apple-digital-masters.pdf',
  },
  td1008: {
    label: 'Production Advice on AES TD1008',
    href: 'https://productionadvice.co.uk/td1008/',
  },
  youtube: {
    label: 'Production Advice: YouTube loudness',
    href: 'https://productionadvice.co.uk/youtube-loudness/',
  },
  soundcloud: {
    label: 'SoundCloud Help: Will SoundCloud play my track at the level it’s mastered?',
    href: 'https://help.soundcloud.com/hc/en-us/articles/360053660014-Will-SoundCloud-play-my-track-at-the-level-it-s-mastered',
  },
  tidal: {
    label: 'MeterPlugs: TIDAL adds loudness normalization',
    href: 'https://www.meterplugs.com/blog/2016/10/07/tidal-adds-loudness-normalization.html',
  },
  izotope: {
    label: 'iZotope: Mastering for streaming platforms',
    href: 'https://www.izotope.com/en/learn/mastering-for-streaming-platforms.html',
  },
};

export const LOUDNESS_TABLE: readonly LoudnessRow[] = [
  {
    platform: 'Spotify',
    target: '−14 LUFS',
    status: 'published',
    ceiling: '−1 dBTP, or −2 dBTP if your master is louder than −14 LUFS',
    meaning:
      'Louder masters are turned down, so −14 LUFS loses nothing on Spotify. Listeners can also pick Loud (−11) or Quiet (−19).',
    sources: ['spotify'],
  },
  {
    platform: 'Apple Music',
    target: 'About −16 LUFS',
    status: 'unpublished',
    ceiling: '−1 dBTP (Apple asks for at least 1 dB of headroom)',
    meaning:
      'Sound Check turns loud songs down. Apple gives no number, but about −16 is what is measured, and it matches the AES recommendation for streaming.',
    sources: ['apple', 'td1008', 'izotope'],
  },
  {
    platform: 'YouTube',
    target: 'About −14 LUFS',
    status: 'unpublished',
    ceiling: '−1 dBTP',
    meaning:
      'Louder uploads are turned down; quieter ones are not turned up. YouTube does not publish the figure.',
    sources: ['youtube', 'izotope'],
  },
  {
    platform: 'SoundCloud',
    target: 'No level given',
    status: 'unpublished',
    ceiling: '−1 dBTP',
    meaning:
      'SoundCloud says it applies loudness normalisation when a track plays, but gives no level. A master that works on Spotify works here.',
    sources: ['soundcloud'],
  },
  {
    platform: 'TIDAL',
    target: 'About −14 LUFS',
    status: 'unpublished',
    ceiling: '−1 dBTP',
    meaning:
      'Quieter masters are not turned up. TIDAL’s own help pages give no figure; −14 is what TIDAL told MeterPlugs.',
    sources: ['tidal', 'izotope'],
  },
  {
    platform: 'Amazon Music',
    target: 'About −14 LUFS',
    status: 'unpublished',
    ceiling: '−1 dBTP, or −2 dBTP for a loud master',
    meaning:
      'Normalisation is a setting in the Amazon Music app. Amazon publishes no level; about −14 is what has been measured. Master for Spotify and it will be fine here.',
    sources: ['izotope'],
  },
  {
    platform: 'Beatport, clubs and DJs',
    target: 'None',
    status: 'none',
    ceiling: '−1 dBTP is still a safe ceiling',
    meaning:
      'Nothing turns your track down, so it plays next to others at the level you mastered it. Many dance masters sit around −9 to −6 LUFS integrated. That is a range people use, not a target: past a point, louder only means flatter, and the DJ has a gain knob.',
    sources: [],
  },
];

export const LOUDNESS_FOOTNOTE = {
  lead: 'Figures checked against',
  tail: 'in November 2026. “About” means the service does not publish the figure and it comes from measurements. Services change these settings, so check again before a big release.',
  sources: [
    'spotify',
    'apple',
    'td1008',
    'youtube',
    'soundcloud',
    'tidal',
    'izotope',
  ] as const satisfies readonly LoudnessSourceKey[],
} as const;

export const LOUDNESS_ADVICE =
  'One master for streaming: aim for about −14 LUFS integrated with the ceiling at −1 dBTP. If you also play it out in clubs, make a louder club version from the same pre-master.';

// ---------------------------------------------------------------------------
// 4. Export

export const EXPORT_INTRO = {
  title: 'Export it from Live',
  intro:
    'Select the song in the Arrangement, then choose File > Export Audio/Video, or press Cmd Shift R. These are the settings for the master.',
} as const;

export const EXPORT_STEPS: readonly string[] = [
  'In Arrangement View, select from the start of bar 1 to the end of the last tail. Live uses the selection for Render Start and Render Length.',
  'Choose File > Export Audio/Video, or press Cmd Shift R (Ctrl Shift R on Windows).',
  'Set the options below, press Export and name the file.',
];

export interface ExportSetting {
  /** The option's name in Live 12's Export Audio/Video dialog. */
  name: string;
  value: string;
  why: string;
  source: TipSource;
}

export interface ExportGroup {
  title: string;
  settings: readonly ExportSetting[];
}

export const EXPORT_GROUPS: readonly ExportGroup[] = [
  {
    title: 'Selection',
    settings: [
      {
        name: 'Rendered Track',
        value: 'Main',
        why: 'Everything you hear, through the master chain. For stems, select the tracks first and choose Selected Tracks Only.',
        source: N,
      },
      {
        name: 'Render Start / Render Length',
        value: 'The whole song',
        why: 'Filled in from your selection. Include the reverb and delay tails at the end.',
        source: AD,
      },
    ],
  },
  {
    title: 'Rendering Options',
    settings: [
      {
        name: 'Include Return and Main Effects',
        value: 'Greyed out for Main',
        why: 'Main already includes them. Turn it on for stems that should sound like the mix.',
        source: AD,
      },
      {
        name: 'Render as Loop',
        value: 'Off',
        why: 'It wraps the tail back round to the start, which is for loops, not songs.',
        source: AD,
      },
      { name: 'Convert to Mono', value: 'Off', why: 'Keep the master in stereo.', source: AD },
      {
        name: 'Normalize',
        value: 'Off',
        why: 'It raises the highest peak to the very top, past the −1 dB ceiling you set on Limiter.',
        source: AD,
      },
      {
        name: 'Create Analysis File',
        value: 'Off',
        why: 'Only useful for a file you will drag back into Live.',
        source: AD,
      },
      {
        name: 'Sample Rate',
        value: 'Same as the project',
        why: 'Usually 44100 or 48000 Hz. Changing it here resamples the audio.',
        source: AD,
      },
    ],
  },
  {
    title: 'Encoding Options',
    settings: [
      { name: 'Encode PCM', value: 'On', why: 'This is the full-quality file.', source: AD },
      {
        name: 'File Type',
        value: 'WAV or AIFF',
        why: 'Both are lossless. WAV is the safe choice for distributors.',
        source: AD,
      },
      {
        name: 'Bit Depth',
        value: '24 for the master',
        why: 'Choose 32 for a pre-master you send to someone else to master.',
        source: AD,
      },
      {
        name: 'Dither Options',
        value: 'Triangular or POW-r',
        why: 'Dither is for reducing bit depth, which a 16- or 24-bit render does. Do it once, on the final file. Live does not dither at 32-bit, so a pre-master stays clean.',
        source: AD,
      },
      {
        name: 'Encode MP3',
        value: 'On for a sharing copy',
        why: 'Adds a 320 kbps MP3 next to the WAV. Live puts a little silence at its start, so never send the MP3 as the master.',
        source: AD,
      },
    ],
  },
];

export const EXPORT_NOTES: readonly string[] = [
  'Triangular is the default and the safe choice. Use POW-r only on the final file, never on one going on to mastering. POW-r comes with Live Standard and Suite, not Intro.',
  'A 16-bit WAV is only for CD. Streaming distributors take 24-bit.',
];

export const EXPORT_SOURCES: readonly SourceLink[] = [
  {
    label: 'Live 12 manual: Exporting Audio and Video',
    href: 'https://www.ableton.com/en/live-manual/12/managing-files-and-sets/',
  },
  {
    label: 'Ableton: compare Live editions',
    href: 'https://www.ableton.com/en/live/compare-editions/',
  },
];

// ---------------------------------------------------------------------------
// 5. Final checklist

export const CHECKLIST_INTRO = {
  title: 'Final checklist before you send it out',
  intro: 'Tick each one off. Your ticks stay in this browser until you reset them.',
} as const;

export interface ChecklistItem {
  id: string;
  label: string;
  source: TipSource;
}

export const CHECKLIST: readonly ChecklistItem[] = [
  {
    id: 'listened',
    label: 'Listened on headphones, in the car or on a phone, and in mono',
    source: AD,
  },
  { id: 'true-peak', label: 'True peak below −1 dBTP', source: AD },
  { id: 'loudness', label: 'Loudness near your target', source: AD },
  {
    id: 'edges',
    label: 'No clicks at the start or end, and fades in place',
    source: AD,
  },
  { id: 'silence', label: 'Silence trimmed from the start and end', source: AD },
  { id: 'file-name', label: 'File named “Artist – Title (Master).wav”', source: AD },
  { id: 'format', label: 'Sample rate and bit depth right', source: AD },
  { id: 'metadata', label: 'Metadata and artwork ready', source: AD },
  {
    id: 'saved',
    label: 'Pre-master exported and the project saved with File > Collect All and Save',
    source: N,
  },
  { id: 'stems', label: 'Stems exported, if you need them', source: N },
];

/** localStorage key for the ticked checklist items. */
export const CHECKLIST_STORAGE_KEY = 'onebar:master-checklist';

// ---------------------------------------------------------------------------
// 6. Tips

export const TIPS_INTRO = {
  title: 'Mastering tips',
  intro: 'The habits that save a master.',
} as const;

export const MASTER_TIPS: readonly Tip[] = [
  {
    source: N,
    title: 'Limiter goes last',
    body: 'It stops the sound getting too loud, so it goes last on the main track. Anything after it can undo its work.',
  },
  {
    source: AD,
    title: 'Do not master on the same day',
    body: 'After hours on a mix you stop hearing it. Master the next day, with fresh ears.',
  },
  {
    source: AD,
    title: 'Check it in mono',
    body: 'Switch on Mono in Utility for a second. If the bass or vocal disappears, something is out of phase or too wide.',
  },
  {
    source: AD,
    title: 'Compare at matched loudness',
    body: 'Louder always sounds better for a moment. Turn the reference down to your level before you judge, or use the Reference track analyser.',
    link: { match: 'Reference track analyser', href: '/reference' },
  },
  {
    source: AD,
    title: 'Leave room for the mastering engineer',
    body: 'If someone else masters it, send a 32-bit WAV peaking around −6 dBFS, with no limiter on the Main track, at the project’s sample rate.',
  },
  {
    source: N,
    title: 'Add an effect only when you hear the need',
    body: 'A good rule is to add an effect only when you can hear what’s missing without it. That goes double on the master.',
  },
  {
    source: N,
    title: 'Collect All and Save',
    body: 'It takes any audio files you imported and worked with and saves them in the project folder. A life saver when you send the project to someone.',
  },
  {
    source: N,
    title: 'Fade out on the Main track',
    body: 'In the Arrangement, show the Main track’s Mixer > Track Volume automation, set a start point and an end point, and draw the fade out.',
  },
  {
    source: AD,
    title: 'Listen to the file, not the project',
    body: 'Play the exported WAV from start to finish. That is where you catch a click, a cut-off tail or a missing fade.',
  },
];
