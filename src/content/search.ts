/**
 * @file src/content/search.ts
 * @author Asifur Rahman
 * @description Copy and hand-written data for the site-wide search: the dialog's words, the
 * suggested searches, the words people type that the pages and notes do not use in their titles
 * (`SEARCH_KEYWORDS`), and Live's stock devices with the place each one is explained.
 *
 * Everything else in the index is read from the pages, notes and device data. The index builder
 * checks every address here, so a renamed note or section fails `npm run search:index` (and the
 * test) with a message that names it.
 */

export const SEARCH_COPY = {
  title: 'Search',
  /** The trigger's label. */
  open: 'Search',
  /** The wide trigger's text, and the input's placeholder. */
  prompt: 'Search chords, devices, notes…',
  inputLabel: 'Search the site',
  clear: 'Clear',
  close: 'Close',
  suggestions: 'Try',
  pages: 'Pages',
  results: 'Search results',
  loading: 'Loading…',
  failed: 'Search could not load. Check your connection, then close this and try again.',
  /** Shown as: Nothing found for "…". */
  nothing: 'Nothing found for',
  nothingHint: 'Try one shorter word, or look through',
  nothingLink: 'the list of notes',
  /** Labels for the line that says what matched, when it was not the title. */
  from: { heading: 'In this note', keyword: 'Covers', text: '' },
  keys: { move: 'move', open: 'open', close: 'close' },
} as const;

/** Shown before you type, as buttons that fill in the search. Each must find something. */
export const SEARCH_SUGGESTIONS: readonly string[] = [
  'sidechain',
  'LUFS',
  'high-pass',
  'wavetable',
  'arp',
  'export',
  'house chords',
];

/** An extra line for pages whose nav entry has none. */
export const SEARCH_PAGE_TEXT: Readonly<Record<string, string>> = {
  '/': 'Where everything starts: every tool and the notes in one place',
  '/library': 'A map of Live’s browser, and where to find samples',
  '/notes': 'Everything from my notebooks, one note at a time',
};

/**
 * Words people search for, by the address that answers them. Keys are a page (`/mix`), a page
 * section (`/mix#eq`) or a note (`/notes/compression`).
 */
/**
 * The views of the pages already split into views (v3), by address: each becomes a search entry,
 * like a section of an older page. The first view is the page itself, so it is not listed. A page
 * converted to views adds its other views here; the index builder fails on a view that does not
 * exist.
 */
export const SEARCH_VIEWS: Readonly<Record<string, { title: string; intro?: string }>> = {
  '/bass?view=notes': {
    title: 'Which notes to play',
    intro:
      'Four notes cover most house basslines: root, fifth, octave and approach, spelled in your key.',
  },
  '/bass?view=kick-and-bass': {
    title: 'Kick and bass take turns',
    intro:
      'They share the bottom of the mix. Give each its own moment and the low end gets louder and cleaner at the same time.',
  },
  '/bass?view=sounds': {
    title: 'Bass sounds: sub, mid and both',
    intro:
      'Sub bass is the part you feel. Mid bass is the part you hear on a phone. Build a sub and mid layer in Live.',
  },
  '/bass?view=mix': {
    title: 'Bass mix checklist',
    intro:
      'The bass chain from your Mix notes, in order, plus the checks that catch most low-end problems.',
  },
  '/drums?view=grid-basics': {
    title: 'Beats, bars and the grid',
    intro:
      'What 1/4, 1/8 and 1/16 mean, how to count them, and what syncopation is. The drum sequencer is built from this.',
  },
  '/drums?view=build-methods': {
    title: 'Six ways to build the drums',
    intro: 'Ways to start a beat in Live, next to the sequencer so you can try each one.',
  },
  '/drums?view=percussion': {
    title: 'Claps, shakers and percs',
    intro: 'Play a style and listen to the top three rows. Click their steps to try each tip.',
  },
  '/mix?view=eq-by-track': {
    title: 'EQ suggestions, track by track',
    intro:
      'Pick a track to see where to cut and boost. Open EQ Eight and try the moves in the order shown.',
  },
  '/mix?view=plugins': {
    title: 'Plugins: what to use and when',
    intro:
      'A plugin is an instrument or effect from another company that loads inside Live. Start with what Live already has.',
  },
  '/mix?view=hardware': { title: 'Hardware that plugs into the DAW' },
  '/master?view=loudness': {
    title: 'How loud: loudness targets',
    intro:
      'Streaming services turn loud songs down to a common level, so a very loud master gains nothing there. Clubs are different.',
  },
  '/master?view=export': {
    title: 'Export it from Live',
    intro:
      'Select the song in the Arrangement, then choose File > Export Audio/Video, or press Cmd Shift R. These are the settings for the master.',
  },
  '/master?view=checklist': {
    title: 'Final checklist before you send it out',
    intro: 'Tick each one off. Your ticks stay in this browser until you reset them.',
  },
  '/master?view=tips': { title: 'Mastering tips', intro: 'The habits that save a master.' },
  '/reference?view=spectrum': {
    title: 'Spectrum: reference and bounce',
    intro: 'The two tracks drawn over each other, matched for loudness.',
  },
  '/reference?view=loudness': {
    title: 'Loudness, tempo and key',
    intro: 'LUFS and true peak for both tracks, with the tempo and key guesses.',
  },
  '/reference?view=sections': {
    title: 'Sections of the track',
    intro: 'Where the track gets louder and quieter, laid out over time.',
  },
  '/library?view=samples': {
    title: 'Where to find samples',
    intro: 'Free and paid sample sources, and what their licences let you do.',
  },
  '/library?view=your-folders': {
    title: 'Places in the browser',
    intro: "Your folders, the User Library, Packs and the other places in Live's browser.",
  },
  '/arrange?view=tension-and-drops': {
    title: 'Breakdown, build-up and drop',
    intro:
      'What creates tension, snare rolls and transition effects, with a build and drop you can play.',
  },
  '/arrange?view=automation': {
    title: 'Automation shapes and what they are for',
    intro: 'Hear each shape on a filter or the volume, then draw it in Live.',
  },
  '/arrange?view=call-and-response': {
    title: 'Call and response',
    intro: 'One part speaks, another answers, over 4, 8 or 16 bars. Then put it all together.',
  },
  '/sampling?view=acapella': {
    title: 'Sampling an acapella',
    intro: 'Where to find vocals you can use, and things to do with a vocal chop.',
  },
  '/sampling?view=vocals': {
    title: 'Vocal chain, left to right',
    intro: 'The devices on a vocal track in order, plus vocal techniques.',
  },
  '/sampling?view=robot-vocals': {
    title: 'Robot vocals',
    intro: 'A vocoder for the singing synth, or hard pitch correction for the stepped sound.',
  },
  '/chords?view=loops': {
    title: 'Starting loops',
    intro: 'Chord progressions to start from, spelled in your key, with drums and a .mid download.',
  },
  '/chords?view=builder': {
    title: 'Loop builder',
    intro: 'Pick chords, a rhythm and a length, hear the loop and export it as a .mid file.',
  },
  '/chords?view=circle': {
    title: 'Circle of thirds',
    intro: 'Chords that share two notes sit next to each other. Swap one for its neighbour.',
  },
  '/chords?view=melody': {
    title: 'Melody sketcher',
    intro: 'Draw a melody over your loop, with tips, tests and how to take it into Live.',
  },
  '/chords?view=midi-effects': {
    title: 'MIDI effects',
    intro: "Live's MIDI effects for chords and arps, and a chain to try.",
  },
  '/chords?view=scales': {
    title: 'Scales and modes',
    intro: 'Every scale grouped by sound, from any root.',
  },
  '/synths?view=waveforms': {
    title: 'Waveforms: sine, triangle, saw and square',
    intro: 'What each wave sounds like and what it is good for.',
  },
  '/synths?view=roles': {
    title: 'Synth roles in a track',
    intro: 'Bass, lead, pad, pluck, stab and more: what each part does and how to make it.',
  },
  '/synths?view=live-instruments': {
    title: "Live's instruments",
    intro: 'Every synth and instrument in Live, grouped, and which to learn first.',
  },
  '/synths?view=synthesis': {
    title: 'Types of synthesis',
    intro: 'Subtractive, additive, FM, wavetable and sampling, side by side.',
  },
  '/synths?view=frequency-map': {
    title: 'Frequency map',
    intro: 'Where each instrument sits from sub to air, and how to use the map.',
  },
  '/play?view=takes': {
    title: 'Record a take',
    intro: 'Record from your MIDI keyboard with a count-in and metronome, then download the .mid.',
  },
  '/play?view=into-live': {
    title: 'Into Live',
    intro: 'Take your recorded MIDI into Live.',
  },
};

export const SEARCH_KEYWORDS: Readonly<Record<string, readonly string[]>> = {
  '/chords': ['key', 'scale', 'chords in a key', 'chord progression', 'music theory', 'piano'],
  '/chords?view=loops': ['chord progression', 'progressions'],
  '/chords?view=melody': ['melody', 'topline', 'hook'],
  '/chords?view=midi-effects': ['arp', 'arpeggiator', 'MIDI effects'],
  '/chords?view=scales': ['scales', 'modes', 'major', 'minor'],
  '/drums': ['beat', 'drum machine', 'groove', 'swing', 'tempo', 'BPM'],
  '/drums?view=grid-basics': ['1/16', 'sixteenth notes', 'syncopation', 'counting bars'],
  '/bass': ['bassline', 'sub bass', 'low end'],
  '/bass?view=kick-and-bass': ['sidechain', 'ducking'],
  '/synths?view=frequency-map': ['frequency', 'EQ map', 'Hz'],
  '/synths': ['synthesizer', 'oscillator', 'filter', 'envelope', 'ADSR', 'LFO'],
  '/play': ['MIDI keyboard', 'HiChord', 'MIDI controller', 'chord finder', 'chord namer'],
  '/play?view=takes': [
    'record MIDI',
    'export MIDI',
    'MIDI file',
    '.mid',
    'metronome',
    'piano roll',
  ],
  '/arrange': ['arrangement', 'song structure', 'intro', 'breakdown', 'build-up', 'drop'],
  '/arrange?view=automation': ['automation', 'filter sweep'],
  '/sampling': ['sample', 'chop', 'vocal chain', 'Simpler'],
  '/mix': ['mixer', 'mixing', 'faders', 'levels', 'sends', 'pan'],
  '/mix?view=eq-by-track': ['EQ', 'equaliser', 'equalizer', 'low cut', 'high-pass'],
  '/mix?view=plugins': ['VST', 'AU', 'third-party plugins'],
  '/mix?view=hardware': ['audio interface', 'monitors', 'headphones', 'gear'],
  '/master': ['mastering', 'LUFS', 'limiter', 'master chain', 'Glue Compressor'],
  '/master?view=loudness': ['LUFS', 'loudness', 'true peak', 'streaming'],
  '/master?view=export': ['export', 'bounce', 'render', 'WAV', 'MP3', 'stems'],
  '/reference': ['reference track', 'analyser', 'analyzer', 'spectrum', 'BPM', 'LUFS'],
  '/library': ['browser', 'samples', 'sample packs', 'Packs'],
  '/library?view=samples': ['free samples', 'sample packs', 'Splice'],
  '/notes': ['notebooks', 'study guide'],
  '/notes/compression': ['sidechain', 'ducking', 'compressor', 'limiter', 'gate'],
  '/notes/eq-in-depth': [
    'EQ',
    'equaliser',
    'equalizer',
    'low cut',
    'high-pass',
    'highpass',
    'HPF',
    'low-pass',
    'high cut',
  ],
  '/notes/levels-and-loudness': ['gain staging', 'headroom', 'loudness'],
  '/notes/masterbar-meters': ['LUFS', 'loudness meter', 'true peak'],
  '/notes/decibels-and-headroom': ['dB', 'dBFS', 'LUFS', 'clipping'],
  '/notes/saving-exporting-playing-live': ['export', 'bounce', 'save', 'stems'],
  '/notes/audio-file-formats': ['WAV', 'AIFF', 'FLAC', 'MP3', 'stems'],
  '/notes/edm-genres': ['BPM', 'tempo', 'genres'],
  '/notes/latency-and-buffer-size': ['latency', 'buffer', 'audio interface'],
  '/notes/synth-basics': ['oscillator', 'filter', 'envelope', 'LFO'],
  '/notes/robot-vocals': ['vocoder', 'autotune', 'pitch correction'],
  '/notes/reverb-and-delay': ['reverb', 'delay', 'echo', 'pre-delay'],
  '/notes/signal-flow': ['sends', 'returns', 'bus', 'routing'],
  '/notes/mono-stereo-and-phase': ['mono', 'stereo width', 'panning'],
  '/notes/tension-and-drops': ['riser', 'build-up', 'drop', 'breakdown'],
  '/notes/studio-terms': ['glossary', 'jargon'],
  '/notes/suite-packs': ['Packs', 'sound packs'],
  '/notes/when-you-get-suite': ['Suite', 'Standard', 'editions', 'upgrade'],
  '/notes/audio-vs-midi': ['MIDI', 'audio', 'freeze', 'flatten'],
  '/notes/recording-basics': ['microphone', 'mic', 'recording'],
  '/notes/sound-layering': [
    'layering',
    'layers',
    'stacking sounds',
    'Instrument Rack',
    'Chain Selector',
    'Key Zones',
    'Velocity Zones',
    'kick layering',
    'sub bass',
    'vocal doubles',
  ],
};

export interface SearchDevice {
  /** Device name exactly as Live shows it. */
  name: string;
  /** Where the site explains it. A note must mention the device by name. */
  href: string;
  text: string;
}

/**
 * Live's stock audio devices, each with the place that explains it best. The synths, the
 * Suite-only devices and the MIDI effects are not here: they come from their own data files.
 */
export const SEARCH_DEVICES: readonly SearchDevice[] = [
  {
    name: 'EQ Eight',
    href: '/notes/eq-in-depth',
    text: 'Live’s eight-band EQ: every control, the filter types and six worked settings.',
  },
  {
    name: 'Channel EQ',
    href: '/notes/eq-in-depth',
    text: 'Three knobs for fast tone, and when to use it instead of EQ Eight.',
  },
  {
    name: 'Compressor',
    href: '/notes/compression',
    text: 'Threshold, ratio, attack and release, with starting points and sidechaining.',
  },
  {
    name: 'Glue Compressor',
    href: '/notes/compression',
    text: 'The compressor for groups and buses: a little of it glues the tracks together.',
  },
  {
    name: 'Limiter',
    href: '/master',
    text: 'Stops the sound getting too loud. It goes last on the Main track.',
  },
  {
    name: 'Utility',
    href: '/notes/mono-stereo-and-phase',
    text: 'Gain, width and mono: keep the low end in mono, and check the mix in mono.',
  },
  {
    name: 'Saturator',
    href: '/notes/saturation-and-distortion',
    text: 'Adds harmonics for warmth and dirt.',
  },
  {
    name: 'Reverb',
    href: '/notes/reverb-and-delay',
    text: 'Puts a sound in a space.',
  },
  {
    name: 'Delay',
    href: '/notes/reverb-and-delay',
    text: 'Repeats a sound, in time with the track.',
  },
  {
    name: 'Auto Filter',
    href: '/notes/tension-and-drops',
    text: 'A filter you automate: sweep it to take the low end away before a drop.',
  },
  {
    name: 'Vocoder',
    href: '/notes/robot-vocals',
    text: 'Makes a voice sing with the sound of a synth.',
  },
  {
    name: 'Simpler',
    href: '/notes/sampling-with-simpler',
    text: 'Plays one sample three ways: Classic, 1-Shot and Slice.',
  },
  {
    name: 'Drum Rack',
    href: '/notes/make-your-own-drums',
    text: 'One pad per sound: build a kit and shape each drum.',
  },
];
