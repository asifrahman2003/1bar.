/**
 * @file src/content/sampling.ts
 * @author Asifur Rahman
 * @description Copy and data for the Sampling and vocals page. Ported word for word from
 * reference/prototype/Record.dc.html; the Robot vocals view is the "Robot vocals" study guide note
 * (src/content/notes/robot-vocals.mdx), word for word.
 */

/** Where a tip came from: the owner's notes, or added while building the prototype. */
export type TipSource = 'notes' | 'added';

/** Part of a sentence that links somewhere else on the site. */
export interface InlineLink {
  /** Exact substring of the text to turn into a link. */
  match: string;
  href: string;
}

export interface Tip {
  title: string;
  body: string;
  source: TipSource;
  link?: InlineLink;
}

export interface SimplerMode {
  name: string;
  body: string;
}

export interface AcapellaSource {
  title: string;
  /** Colour of the device-style title strip. */
  color: string;
  body: string;
  rights: string;
  link?: InlineLink;
}

export interface Move {
  title: string;
  body: string;
  link?: InlineLink;
}

export interface TrackPlace {
  section: string;
  body: string;
}

export interface ChainDevice {
  /** Live's own device name. */
  device: string;
  body: string;
  color: string;
}

export const SAMPLING_INTRO = {
  title: 'Sampling techniques',
  intro: 'Turn a piece of audio into something you can play. Simpler does most of it.',
} as const;

export const SIMPLER_MODES: readonly SimplerMode[] = [
  {
    name: 'Classic',
    body: 'Maps the sample across the keys, so you can play it as notes and chords.',
  },
  { name: '1-Shot', body: 'Plays the sample once per key press, one note at a time.' },
  {
    name: 'Slice',
    body: 'Chops the sample into pieces, one per key. Slice by transient, or by beat for even chops.',
  },
];

export const SAMPLING_TIPS: readonly Tip[] = [
  {
    source: 'notes',
    title: 'Find a sound worth sampling',
    body: "Search Splice or Live's Packs for a loop or one-shot, then drag it straight onto Simpler.",
  },
  {
    source: 'notes',
    title: 'Chop by beat, then play the slices',
    body: 'In Slice mode, switch from transient to beat so the chops are even. Play them as a new rhythm.',
  },
  {
    source: 'notes',
    title: 'Play it from the computer keyboard',
    body: 'Press M and the letter keys trigger notes and slices. No controller needed.',
  },
  {
    source: 'notes',
    title: 'Chop on the timeline',
    body: 'Select the beats you do not want and press 0 to mute them. Consolidate the result with Cmd J.',
  },
  {
    source: 'notes',
    title: "Find the sample's pitch",
    body: 'Put Tuner on the track to see which note the sample plays, so you can match it to your key.',
  },
  {
    source: 'notes',
    title: 'Stutter it',
    body: 'Beat Repeat re-triggers a small piece of audio. Good for a stutter-chopped vocal before a drop.',
  },
  {
    source: 'added',
    title: 'Transpose it into your key',
    body: "Once you know the sample's note, move it up or down in semitones until it matches the key in the chord finder.",
    link: { match: 'chord finder', href: '/chords' },
  },
  {
    source: 'added',
    title: 'Warp it to the project tempo',
    body: 'Turn Warp on so the loop follows your BPM instead of its own.',
  },
  {
    source: 'added',
    title: 'Reverse, filter, resample',
    body: 'Reverse a slice for a swell, low-pass it to push it back, then record the result to a new audio track and chop that.',
  },
];

export const ACAPELLA_INTRO = {
  title: 'Sampling an acapella',
  intro:
    'An acapella is a vocal with no music behind it. One good phrase, chopped and repeated, can be the hook of the whole track.',
} as const;

export const ACAPELLA_SOURCES: readonly AcapellaSource[] = [
  {
    title: 'Sample packs',
    color: 'var(--color-green)',
    body: 'Vocal phrases, hooks and one-shots made to be sampled. Splice has a large vocal section.',
    rights: 'Royalty-free. The simplest route for a track you want to release.',
  },
  {
    title: 'Community acapellas',
    color: 'var(--color-yellow)',
    body: "Full vocals uploaded by singers, such as Looperman's acapella section.",
    rights: 'Each upload has its own terms. Read them, and credit the singer if asked.',
  },
  {
    title: 'Pulled from a song',
    color: 'var(--color-pink)',
    body: 'Separate the vocal from a finished track. From Notes: right-click the clip and use Separate Stems in Live 12.3 or newer. Stem separation comes with Live Suite only; in Standard, use an acapella from a sample pack or the artist instead.',
    rights:
      "The song is still someone else's. Fine for practice and DJ edits you keep to yourself. A release needs clearance.",
  },
  {
    title: 'Record your own',
    color: 'var(--color-blue)',
    body: 'Sing or speak a line yourself, or with a friend, using the vocal steps on this page.',
    rights: 'Yours. No clearance needed.',
    link: { match: 'the vocal steps on this page', href: '/sampling?view=vocals' },
  },
];

export const HOOK_LESSON = {
  label: 'Lesson',
  meta: 'Added, with Notes',
  title: 'From acapella to hook in seven moves',
  key: 'Get the vocal in time and in key before you chop anything.',
} as const;

export const HOOK_MOVES: readonly Move[] = [
  { title: 'Drop it on an audio track.', body: 'Turn Warp on so it follows your tempo.' },
  {
    title: 'Line it up.',
    body: 'Find the first clear word and move the clip so that word lands on beat 1.',
  },
  {
    title: 'Find its key.',
    body: 'Put Tuner on the track to read the notes, then set the same key in the chord finder.',
    link: { match: 'chord finder', href: '/chords' },
  },
  {
    title: 'Or move it to your key.',
    body: 'Transpose the clip up or down in semitones until it sits with your chords.',
  },
  {
    title: 'Pick the best phrase.',
    body: 'One line, or even one word, is enough for a hook. Loop it with Cmd L.',
  },
  {
    title: 'Chop it.',
    body: 'Cut the phrase into pieces on the timeline, or drop it in Simpler and use Slice mode.',
  },
  {
    title: 'Build a pattern.',
    body: 'Play or draw the slices as a rhythm, repeat it, and consolidate with Cmd J.',
  },
];

export const CHOP_TIPS: readonly Tip[] = [
  {
    source: 'notes',
    title: 'Stutter it',
    body: 'Beat Repeat re-triggers a slice of the vocal. Use it on the last word before a drop.',
  },
  {
    source: 'notes',
    title: 'Change the character',
    body: "Auto Shift's formant control makes the voice sound bigger or smaller without changing the note.",
  },
  {
    source: 'notes',
    title: 'Go robotic',
    body: 'Vocoder turns the vocal into a synth-like voice that follows your chords.',
  },
  {
    source: 'notes',
    title: 'Play it as chords',
    body: "In Simpler's Classic mode a single held vowel can be played across the keys like a pad.",
  },
  {
    source: 'added',
    title: 'Pitch it an octave',
    body: 'Up an octave for a bright chipmunk chop, down an octave for a deep, slow voice.',
  },
  {
    source: 'added',
    title: 'Reverse a word',
    body: 'Reverse one slice and place it just before the real word so it swells into it.',
  },
  {
    source: 'added',
    title: 'Throw a delay on one word',
    body: 'Automate the delay send up for the last word of the phrase only.',
  },
  {
    source: 'added',
    title: 'Gate it to the groove',
    body: 'Chop gaps into a held vocal on the 1/16 grid so it pulses with the hats.',
  },
  {
    source: 'added',
    title: 'Answer it',
    body: 'Use the chop as the response to a synth line. See call and response on the Arrange page.',
    link: { match: 'the Arrange page', href: '/arrange' },
  },
];

export const TRACK_PLACES: readonly TrackPlace[] = [
  {
    section: 'Intro',
    body: 'One filtered word or breath, far back in reverb, as a hint of what is coming.',
  },
  {
    section: 'Breakdown',
    body: 'The full phrase on its own over the chords. This is where people hear the words.',
  },
  {
    section: 'Build-up',
    body: 'Loop the last word and shorten it: half a bar, a beat, half a beat. Pitch it up as it goes.',
  },
  {
    section: 'Drop',
    body: 'Short chops as a rhythm, answering the bass or the stabs. Keep the full line out.',
  },
  { section: 'Outro', body: 'The phrase once more, with a delay throw on the last word.' },
];

export const VOCALS_INTRO = {
  title: 'Vocal techniques',
  intro: 'Record over a finished structure, then shape the take with one chain.',
} as const;

export const VOCAL_CHAIN: readonly ChainDevice[] = [
  {
    device: 'Auto Shift',
    body: 'Pitch correction, set to the song key',
    color: 'var(--color-blue)',
  },
  {
    device: 'EQ Eight',
    body: 'High-pass the lows, shelf up the highs',
    color: 'var(--color-green)',
  },
  { device: 'Compressor', body: 'Threshold down, output up', color: 'var(--color-yellow)' },
  { device: 'Delay', body: 'Ping pong, mixed in with dry/wet', color: 'var(--color-orange)' },
  { device: 'Reverb', body: 'Longer decay for more space', color: 'var(--color-pink)' },
];

export const VOCAL_CHAIN_TIP =
  'Build the chain once, then hold Option and drag each device onto the other vocal tracks.';

export const VOCAL_TIPS: readonly Tip[] = [
  {
    source: 'notes',
    title: 'Set up before you sing',
    body: 'Audio interface, microphone, and the right input and output selected. Create an audio track with Cmd T and set monitoring to Auto.',
  },
  {
    source: 'notes',
    title: 'Fix the delay in your headphones',
    body: 'If you hear yourself late, turn on Reduced Latency When Monitoring in the Options menu.',
  },
  {
    source: 'notes',
    title: 'Sing with reverb on',
    body: 'A little reverb while tracking makes it easier to perform. Raise the decay for more space.',
  },
  {
    source: 'notes',
    title: 'Record a harmony',
    body: 'Duplicate the vocal track and sing a second line over the first.',
  },
  {
    source: 'notes',
    title: 'Change the character',
    body: "Auto Shift's formant control changes how the voice sounds without changing the note.",
  },
  {
    source: 'notes',
    title: 'Go robotic or chopped',
    body: 'Vocoder gives a robotic voice. Beat Repeat gives the stutter chop.',
  },
  {
    source: 'added',
    title: 'Record several takes and comp',
    body: 'Loop the section, record a few passes and keep the best phrase from each.',
  },
  {
    source: 'added',
    title: 'Double the chorus',
    body: 'Record the chorus twice and pan the two takes apart for width.',
  },
  {
    source: 'added',
    title: 'Throw the delay',
    body: 'Automate the delay so it only catches the last word of a line.',
  },
];

/* ------------------------------------------------------------------ */
/* Robot vocals (from the "Robot vocals" study guide note)             */
/* ------------------------------------------------------------------ */

/** A step or a bullet. `text` may wrap key phrases in **double asterisks** to bold them. */
export interface RobotStep {
  lead: string;
  text: string;
}

export interface VocoderStage {
  kicker: string;
  title: string;
  text: string;
  color: string;
}

export const ROBOT_VOCALS = {
  title: 'Robot vocals',
  meta: 'Study guide',
  intro:
    'You do not download robot voices. You record a voice, then process it. The classic robot sound mostly comes from three tools: a vocoder, a talk box, and pitch correction pushed to the extreme. Live has the first and the last built in.',
  tip: 'Vocoder and Auto Shift come with Live Standard and Suite, not Intro.',
  soundsTitle: 'The three robot sounds',
  sounds: [
    {
      lead: 'Vocoder.',
      text: 'Your voice gives the words, a synth gives the notes. **You speak, it sings your chords.**',
    },
    { lead: 'Hard pitch correction.', text: 'The voice snaps from note to note with no glide.' },
    {
      lead: 'Talk box.',
      text: 'Hardware: the synth plays through a tube into your mouth, for a funky, talking sound. Fake it with a vocoder.',
    },
  ] satisfies readonly RobotStep[],
  diagramLabel: 'How a vocoder works',
  diagram: [
    {
      kicker: 'Your voice',
      title: 'The words',
      text: 'The modulator. Speak or sing on an audio track.',
      color: 'var(--color-pink)',
    },
    {
      kicker: 'A synth',
      title: 'The notes',
      text: 'The carrier. A bright saw playing your chords.',
      color: 'var(--color-blue)',
    },
    {
      kicker: 'Vocoder',
      title: 'Robot voice',
      text: 'The synth plays the notes, shaped by your mouth.',
      color: 'var(--color-yellow)',
    },
  ] satisfies readonly VocoderStage[],
  vocoderTitle: 'Vocoder: the singing synth',
  vocoder: [
    {
      lead: 'Record the voice.',
      text: 'Speak or sing a line on an audio track, in time with the beat.',
    },
    {
      lead: 'Add a synth.',
      text: "New MIDI track with a bright sawtooth in Analog, Drift or Wavetable (Wavetable is Suite only; Analog and Drift work in Standard). Hold your loop's chords, one per bar.",
    },
    {
      lead: 'Add Vocoder',
      text: 'to the vocal track and **set Carrier to External**. Pick the synth track as the source.',
    },
    {
      lead: 'Hide the dry synth.',
      text: "**Set the synth track's Audio To to Sends Only**, so you hear only the robot.",
    },
    {
      lead: 'Make the words clear.',
      text: 'Raise Bands. Turn up Unvoiced so S and T sounds come through.',
    },
    { lead: 'Change the size.', text: 'Move Formant down for a big robot, up for a small one.' },
  ] satisfies readonly RobotStep[],
  quickTitle: 'No synth? Quick robot',
  quick: {
    lead: 'Pitch Tracking.',
    text: "**Set the Vocoder's Carrier to Pitch Tracking.** Its own oscillator follows your voice, so it works on a single track.",
  } satisfies RobotStep,
  pitchTitle: 'Hard pitch correction',
  pitch: [
    {
      lead: 'Add Auto Shift',
      text: "first in the vocal chain and set it to your song's key and scale.",
    },
    {
      lead: 'Make it hard.',
      text: '**Turn correction strength to full and smoothing or glide all the way down.**',
    },
    {
      lead: 'Sing a melody.',
      text: 'It works best on sung notes, even rough ones. The jumps between notes are the effect.',
    },
    { lead: 'Formant.', text: 'Shift it slightly for a less human character.' },
  ] satisfies readonly RobotStep[],
  machineTitle: 'Make it more machine',
  machine: [
    { lead: 'Chorus-Ensemble or Phaser-Flanger', text: 'for a wide, shimmering robot.' },
    {
      lead: 'Redux or Roar',
      text: 'for a crunchy, digital edge. Roar is Suite only; Redux works in Standard.',
    },
    { lead: 'Shifter in Ring mode,', text: 'at a low frequency, for the harsh sci-fi voice.' },
    {
      lead: 'Stack it.',
      text: 'Duplicate the vocoded track and give each synth different chord notes for robot harmonies.',
    },
    { lead: 'Reverb on a return,', text: '**not on the track, so the words stay clear**.' },
  ] satisfies readonly RobotStep[],
  recipeTitle: 'A recipe to try tonight',
  recipe: [
    { lead: 'Speak one line', text: 'over your loop.' },
    { lead: 'Vocode it', text: 'with the synth holding your four chords.' },
    { lead: 'Add Chorus-Ensemble,', text: 'then send it to a reverb return.' },
    {
      lead: 'Chop the best word',
      text: 'and repeat it as a hook. **Consolidate with Cmd J first.**',
    },
  ] satisfies readonly RobotStep[],
  keysTitle: 'Keys used here',
  keys: [
    { action: 'New audio track', keys: 'Cmd T' },
    { action: 'New MIDI track', keys: 'Cmd Shift T' },
    { action: 'New return track', keys: 'Cmd Option T' },
    { action: 'Consolidate', keys: 'Cmd J' },
  ],
  noteLink: { href: '/notes/robot-vocals', label: 'Read it in Notes' },
} as const;

/* ------------------------------------------------------------------ */
/* The page's views                                                    */
/* ------------------------------------------------------------------ */

/** Panel and guide titles for the views (?view=) of the Sampling and vocals page. */
export const SAMPLING_VIEW_COPY = {
  sampling: { modesTitle: 'Simpler has three modes', modesMeta: 'Notes' },
  acapella: {
    sourcesTitle: 'Where acapellas come from',
    chopsTitle: 'Things to do with a vocal chop',
    guideTitle: 'Lesson',
    placesTitle: 'Where it goes in the track',
    tabs: { hook: 'Hook', places: 'In the track' },
    rights: 'Rights:',
  },
  vocals: { chainTitle: 'Vocal chain, left to right', chainMeta: 'Notes' },
  robot: { guideTitle: 'Try it' },
} as const;

/** The page's old section anchors and the view each one now opens (/sampling#vocals still works). */
export const SAMPLING_OLD_ANCHORS: Readonly<Record<string, string>> = {
  sampling: 'sampling',
  acapella: 'acapella',
  vocals: 'vocals',
};
