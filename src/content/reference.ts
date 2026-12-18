/**
 * @file src/content/reference.ts
 * @author Asifur Rahman
 * @description Copy and data for the Reference page: the reference track analyser.
 */

import type { InfoCard } from './bass';
import type { GroupId, Rule } from '@/lib/analysis/compare';
import type { Stage } from '@/lib/analysis/analyse';
import type { SectionLabel } from '@/lib/analysis/sections';
import { keyName } from '@/lib/analysis/key';

export const REFERENCE_PAGE = {
  title: 'Reference track analyser',
  description:
    'Drop in a reference track and see its spectrum, loudness, tempo, key and sections, then compare it with your own bounce. Everything runs in your browser.',
};

export const ANALYSE_INTRO = {
  title: 'Analyse a reference',
  intro:
    'Drop in a track you love, and your own bounce if you have one. You get the spectrum, loudness, tempo, key and a guess at the sections.',
  privacyLabel: 'Private',
  privacy: 'Your file stays on your computer. Nothing is uploaded.',
  formats:
    'WAV, AIFF, MP3, M4A (AAC) and FLAC, if your browser can decode them. Up to 15 minutes; longer files are analysed for the first 15 minutes.',
};

export type SlotId = 'reference' | 'bounce';

export const SLOTS: Record<SlotId, { name: string; hint: string; color: string; short: string }> = {
  reference: {
    name: 'Reference track',
    short: 'Reference',
    hint: 'The finished track you want to sound like.',
    color: 'var(--color-ink)',
  },
  bounce: {
    name: 'Your bounce',
    short: 'Your bounce',
    hint: 'Optional. Export your track from Live (File › Export Audio/Video) and drop it here.',
    color: 'var(--color-amber)',
  },
};

export const DROP_COPY = {
  drop: 'Drop an audio file here',
  or: 'or',
  choose: 'Choose a file',
  replace: 'Choose another file',
  remove: 'Remove',
  cancel: 'Cancel',
};

export const STAGE_LABELS: Record<Stage | 'reading' | 'decoding', string> = {
  reading: 'Reading the file',
  decoding: 'Decoding the audio',
  loudness: 'Measuring loudness',
  spectrum: 'Spectrum and key',
  tempo: 'Finding the tempo',
  sections: 'Finding sections',
};

export const NOTICES = {
  truncated: (minutes: number) =>
    `This file is ${minutes} minutes long. Only the first 15 minutes were analysed.`,
  mono: 'Mono file: loudness is measured as it plays in Live, on both speakers.',
  decodeError:
    "Your browser couldn't decode this file. Try a WAV or MP3, or export it again from Live.",
  notAudio: "That doesn't look like an audio file. Try a WAV, AIFF, MP3, M4A or FLAC.",
  empty: 'This file has no audio in it.',
  failed: 'Something went wrong while analysing this file. Try again, or try another file.',
  silent: 'Too quiet to measure',
};

export const RESULTS_INTRO = {
  title: 'What is in the track',
  intro:
    'Each panel shows one measurement. The reference is drawn in white and your bounce in amber.',
  empty: 'Analyse a track above to see its spectrum, loudness, tempo, key and sections here.',
};

/** What each view shows before a track is analysed. */
export const VIEW_EMPTY = {
  spectrum: 'Drop in a track to see its average spectrum here.',
  loudness: 'Drop in a track to see its loudness, tempo and key here.',
  sections: 'Drop in a track to see a guess at its sections here.',
};

/** The display fields in each drop slot once its track is analysed. */
export const SLOT_READOUTS = {
  integrated: 'Integrated',
  truePeak: 'True peak',
  tempo: 'Tempo',
  key: 'Key',
  length: 'Length',
};

export const SPECTRUM_COPY = {
  title: 'Spectrum',
  note: 'Average level across the whole track, smoothed to a sixth of an octave, on the same bands as the frequency map. 0 dB is the loudest point.',
  match: 'Match loudness',
  matchHint: 'Lines up both curves by their LUFS, so you compare tone, not volume.',
  bandsTitle: 'Band levels',
  bandsMeta: '0 dB = loudest band',
  bandsNote:
    'The total level in each band, measured down from the track’s loudest band, so you can see where its energy sits.',
};

export const LOUDNESS_COPY = {
  title: 'Loudness',
  rows: [
    { id: 'integrated', label: 'Integrated', unit: 'LUFS', hint: 'Average loudness, gated.' },
    { id: 'shortTermMax', label: 'Loudest 3 s', unit: 'LUFS', hint: 'Short-term maximum.' },
    { id: 'lra', label: 'Range', unit: 'LU', hint: 'Loudness range (LRA).' },
    { id: 'truePeak', label: 'True peak', unit: 'dBTP', hint: 'Approximate, 4× oversampled.' },
    { id: 'samplePeak', label: 'Sample peak', unit: 'dBFS', hint: 'Highest sample.' },
  ],
  note: 'Measured like a loudness meter (ITU-R BS.1770 and EBU R128). Streaming services turn most tracks down to about −14 LUFS.',
} as const;

export const TEMPO_COPY = {
  title: 'Tempo',
  double: 'Double the tempo',
  halve: 'Halve the tempo',
  use: 'Use this tempo',
  used: 'Tempo set',
  confidence: 'Confidence',
  none: 'No steady beat found.',
  note: 'If it reads half or double what you hear, use ÷2 or ×2. The sections below follow.',
};

export const KEY_COPY = {
  title: 'Key',
  guesses: ['Best guess', 'Next guess'],
  use: 'Use this key',
  used: 'Key set',
  note: 'Relative keys (A minor and C major share the same notes) and neighbouring keys are the usual mix-ups. Trust your ears, and check a bass note or two on the Chords page.',
  usedNote: 'The site key is set. The Chords page and the transport follow it.',
};

export const SECTIONS_COPY = {
  title: 'Sections',
  meta: 'Estimate',
  note: 'An estimate from the energy, the low end and the brightness of each bar. Bars count from the first beat found, so they may be off by a bar or two. Use it as a map, then check by ear.',
  energy: 'Energy',
  low: 'Low end',
  tooShort: 'Too short to find sections.',
};

/** Colour for each section label on the timeline. */
export const SECTION_COLORS: Record<SectionLabel, string> = {
  Intro: 'var(--color-blue)',
  Build: 'var(--color-yellow)',
  Drop: 'var(--color-amber)',
  Breakdown: 'var(--color-violet)',
  Outro: 'var(--color-green)',
};

export const COMPARE_INTRO = {
  title: 'Compare with your bounce',
  intro:
    'Both tracks are matched for loudness first, then compared band by band. Differences under 1.5 dB count as close.',
  empty: 'Add your bounce next to the reference to compare them.',
  /** Said under the empty message: what the comparison gives you. */
  emptyNext:
    'You get the loudness difference, the difference in each band, and what to change in Live.',
  bandsTitle: 'Band differences',
  bandsNote: 'Your bounce against the reference, after matching loudness.',
  rulesTitle: 'What to try',
  close: 'close',
};

const GROUP_WORDS: Record<GroupId, { name: string; more: string; less: string }> = {
  low: { name: 'Your low end', more: 'heavier', less: 'lighter' },
  lowMids: { name: 'Your low mids', more: 'fuller', less: 'thinner' },
  mids: { name: 'Your mids', more: 'louder', less: 'quieter' },
  upperMids: { name: 'Your upper mids', more: 'louder', less: 'quieter' },
  air: { name: 'Your highs', more: 'brighter', less: 'duller' },
};

const GROUP_MOVES: Record<GroupId, { more: string; less: string }> = {
  low: {
    more: 'On the bass, or on the main track, add EQ Eight with a low shelf below about 250 Hz and pull it down. Solo kick and bass with a low-pass at about 150 Hz and compare them with the reference.',
    less: 'Turn the bass up first. If it still feels thin, add EQ Eight with a low shelf below about 250 Hz and lift it a little. Utility with Bass Mono keeps it centred.',
  },
  lowMids: {
    more: 'Cut on the chords and pads first, not the main track: EQ Eight with a wide bell dip around 300 Hz.',
    less: 'Turn up the bass or chords, or lift them with a gentle EQ Eight bell around 300 Hz.',
  },
  mids: {
    more: 'Turn the lead, chords or vocal down a little, or use EQ Eight with a wide bell dip around 1 kHz.',
    less: 'Turn the lead, chords or vocal up, or lift them with a wide EQ Eight bell around 1 kHz.',
  },
  upperMids: {
    more: 'Find the harshest part, often the clap, lead or vocal, and dip it around 3 kHz with EQ Eight.',
    less: 'Lift the clap or vocal around 3 to 5 kHz with EQ Eight, or turn them up.',
  },
  air: {
    more: 'Turn the hats down, or use EQ Eight with a high shelf above about 8 kHz and pull it down.',
    less: 'Turn the hats up, try brighter hats, or add EQ Eight with a high shelf above about 8 kHz on the main track.',
  },
};

const fmt = (n: number, digits = 1): string => Math.abs(n).toFixed(digits);
/** 10 kHz and up to the nearest kHz, below that to the nearest half kHz. */
const khz = (hz: number): string =>
  hz >= 9750
    ? `${Math.round(hz / 1000)} kHz`
    : hz >= 1000
      ? `${Math.round(hz / 500) / 2} kHz`
      : `${Math.round(hz)} Hz`;

export interface RuleText {
  /** True when the difference is small enough to leave alone. */
  close: boolean;
  text: string;
  move?: string;
}

/** Turns a comparison rule into a sentence and a move in Live. */
export function ruleText(rule: Rule, closeDb = 1.5): RuleText {
  switch (rule.kind) {
    case 'loudness': {
      if (Math.abs(rule.diff) < closeDb)
        return {
          close: true,
          text: `Your track is as loud as the reference (within ${fmt(rule.diff)} LU).`,
        };
      return rule.diff < 0
        ? {
            close: false,
            text: `Your track is ${fmt(rule.diff)} LU quieter than the reference.`,
            move: 'Raise the Gain on the Limiter at the end of your main track, a little at a time. For more, put Glue Compressor before it with 1 to 2 dB of gain reduction. Match both with Utility before you judge the tone: louder always sounds better.',
          }
        : {
            close: false,
            text: `Your track is ${fmt(rule.diff)} LU louder than the reference.`,
            move: "Pull the Limiter's Gain back on your main track. Louder sounds better at first, but you lose punch. Compare at the same level with Utility.",
          };
    }
    case 'band': {
      const w = GROUP_WORDS[rule.group];
      const verb = rule.group === 'low' ? 'is' : 'are';
      if (Math.abs(rule.diff) < closeDb)
        return { close: true, text: `${w.name} (${rule.range}) ${verb} close to the reference.` };
      const more = rule.diff > 0;
      return {
        close: false,
        text: `${w.name} (${rule.range}) ${verb} ${fmt(rule.diff)} dB ${more ? w.more : w.less} than the reference.`,
        move: GROUP_MOVES[rule.group][more ? 'more' : 'less'],
      };
    }
    case 'rolloff':
      return {
        close: false,
        text: `Your highs roll off earlier (above ${khz(rule.hz)}).`,
        move: 'Check for a low-pass or a high cut on the main track and groups. Then try EQ Eight with a high shelf above 10 kHz, or brighter hats.',
      };
    case 'truePeak':
      return {
        close: false,
        text: `Your true peak reaches ${rule.dbtp >= 0 ? '+' : '−'}${fmt(rule.dbtp)} dBTP.`,
        move: "Set the Limiter's Ceiling to −1 dB on your main track, so the peaks survive MP3 and streaming.",
      };
    case 'tempo':
      return {
        close: false,
        text: `The reference is at ${rule.reference.toFixed(1)} BPM and your track at ${rule.bounce.toFixed(1)} BPM.`,
        move: "If you want them in step, set Live's tempo to the reference, or warp the reference to your tempo.",
      };
    case 'key':
      return rule.relative
        ? {
            close: true,
            text: `The reference reads as ${keyName(rule.reference)} and your track as ${keyName(rule.bounce)}. They share the same notes.`,
          }
        : {
            close: false,
            text: `The reference reads as ${keyName(rule.reference)} and your track as ${keyName(rule.bounce)}.`,
            move: "If they should match, transpose your MIDI clips, or the reference clip with the clip's Transpose. Check by ear first: key detection makes mistakes.",
          };
  }
}

export const TIPS_INTRO = {
  title: 'How to use a reference',
  intro: 'The numbers help, but your ears decide. A few habits make the comparison fair.',
};

const n = (title: string, body: string): InfoCard => ({ source: 'notes', title, body });
const a = (title: string, body: string): InfoCard => ({ source: 'added', title, body });

export const REFERENCE_TIPS: readonly InfoCard[] = [
  n(
    'Put it on its own track',
    'Drag the reference onto an audio track and match the project tempo to it.',
  ),
  a(
    'Match loudness first',
    'Put Utility on the reference and turn its Gain down until it is as loud as your track. Louder always sounds better, so compare at the same level.',
  ),
  a(
    'Switch often',
    'Mute and unmute the reference every few minutes while you mix. Your ears get used to anything after a while.',
  ),
  a(
    'Compare sections, not songs',
    'Loop the drop of the reference with Cmd L and compare it with your drop, then do the same for the breakdown.',
  ),
  n(
    'Rebuild from a reference',
    'Low-pass the reference at about 150 Hz to hear only kick and bass. Match the kick first, then the off-beat hat, then the clap.',
  ),
  n('Hear everything else', 'Low-cut at about 200 Hz and you hear only hats, vocals and chords.'),
  {
    source: 'notes',
    title: 'A worked example',
    body: 'In the notes I take one track apart, Time by Carlita: from tempo and key to the chords and the sections, using only Live 12 Standard.',
    link: {
      label: 'See the worked example in Notes',
      href: '/notes/rebuilding-a-reference-drop',
    },
  },
  a(
    'Keep your main track out of it',
    'Devices on your main track, like a Limiter, also change the reference. Turn them off while you compare.',
  ),
  a('Keep them close', 'Keep reference tracks in one folder so they are always one click away.'),
];
