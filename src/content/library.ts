/**
 * @file src/content/library.ts
 * @author Asifur Rahman
 * @description Copy and data for the Library page: a map of Live's browser and where to find
 * samples. Ported word for word from reference/prototype/Library.dc.html.
 */

export type BrowserGroup = 'Collections' | 'Library' | 'Places';

/** Group order in Live's sidebar, with the colour of each group's title strip. */
export const BROWSER_GROUPS: readonly { name: BrowserGroup; color: string }[] = [
  { name: 'Collections', color: 'var(--color-pink)' },
  { name: 'Library', color: 'var(--color-blue)' },
  { name: 'Places', color: 'var(--color-green)' },
];

export interface BrowserLabel {
  group: BrowserGroup;
  /** The label exactly as Live's browser shows it. */
  name: string;
  what: string;
  when: string;
  tip: string;
  examples?: { title: string; items: readonly string[] };
  /** A link to more on this page, shown under the details. */
  more?: { label: string; href: string };
}

export const BROWSER_LABELS = [
  {
    group: 'Collections',
    name: 'Favorites',
    what: 'Anything you have tagged with that Collections colour.',
    when: 'You want the handful of sounds and devices you always use.',
    tip: 'Right-click any item in the browser and pick a colour to add it. There are seven colours to use.',
  },
  {
    group: 'Library',
    name: 'All',
    what: 'Everything in your library at once.',
    when: 'You do not know which category something is in, or you want every filter available.',
    tip: 'Use it with the search bar. Typing bass here shows bass presets and bass samples together.',
  },
  {
    group: 'Library',
    name: 'Sounds',
    what: 'Instrument presets grouped by the kind of sound: bass, pad, keys, lead and so on.',
    when: 'You know the sound you want but not which instrument makes it.',
    tip: 'Each one loads a whole instrument, ready to play.',
    examples: {
      title: 'You will see groups like',
      items: ['Bass', 'Pad', 'Piano & Keys', 'Lead', 'Strings'],
    },
    more: { label: 'See all eleven sound categories', href: '#sound-categories' },
  },
  {
    group: 'Library',
    name: 'Drums',
    what: 'Drum kits as Drum Racks, and single drum hits.',
    when: 'You are starting a beat or need one kick, clap or hat.',
    tip: 'Drag a kit onto a MIDI track for a full Drum Rack. Drag a single hit onto one pad to replace it.',
  },
  {
    group: 'Library',
    name: 'Instruments',
    what: 'The instruments themselves, each with its presets inside.',
    when: 'You already know which instrument you want.',
    tip: 'Unfold an instrument to browse its presets, or drag the instrument itself for a blank start. Operator and Wavetable come with Live Suite; in Standard, start with Drift or Analog.',
    examples: {
      title: 'Examples',
      items: ['Drum Rack', 'Simpler', 'Drift', 'Analog', 'Operator (Suite)', 'Wavetable (Suite)'],
    },
  },
  {
    group: 'Library',
    name: 'Audio Effects',
    what: 'Every device that changes sound after the instrument.',
    when: 'You need an EQ, compressor, reverb, delay or anything from the effects list in the notes.',
    tip: 'The filter chips above the list narrow it by job.',
    examples: {
      title: 'Filters in your screenshot',
      items: [
        'Delay',
        'Distortion',
        'Dynamics',
        'EQ',
        'Filter',
        'Mixing & Mastering',
        'Modulation',
      ],
    },
  },
  {
    group: 'Library',
    name: 'MIDI Effects',
    what: 'Devices that change the notes before they reach the instrument.',
    when: 'You want arpeggios, one-finger chords, or to force notes into a scale.',
    tip: 'They go before the instrument in the chain, not after it.',
    examples: {
      title: 'Examples',
      items: ['Arpeggiator', 'Chord', 'Scale', 'Velocity', 'Note Length'],
    },
  },
  {
    group: 'Library',
    name: 'Modulators',
    what: 'Devices that move other controls automatically over time.',
    when: 'You want a knob to wobble, swell or follow the volume of another sound.',
    tip: 'I marked LFO and Envelope Follower as advanced in my notebooks, to come back to later. They are Max for Live devices. If your edition does not show them here, use the LFO built into Auto Filter or Auto Pan, or draw automation.',
    examples: { title: 'Examples', items: ['LFO', 'Envelope Follower', 'Shaper'] },
  },
  {
    group: 'Library',
    name: 'Plug-Ins',
    what: 'Instruments and effects from other companies that you have installed.',
    when: 'You want a VST or Audio Unit you added, such as a free synth or reverb.',
    tip: 'If something is missing, turn on its format in Settings under Plug-Ins and rescan.',
  },
  {
    group: 'Library',
    name: 'Clips',
    what: 'Ready-made MIDI and audio clips.',
    when: 'You want a pattern or phrase to start from.',
    tip: 'A clip can bring its instrument and effects with it.',
  },
  {
    group: 'Library',
    name: 'Samples',
    what: 'Every audio file: loops and one-shots.',
    when: 'You want a loop to layer or a sound to drop into Simpler.',
    tip: 'Turn on the preview button at the bottom of the browser to hear a sample in time with your set.',
  },
  {
    group: 'Library',
    name: 'Grooves',
    what: 'Timing and swing templates.',
    when: 'A pattern feels stiff and needs swing, as with the garage and boom bap drum styles.',
    tip: 'Drag a groove onto a clip to apply it.',
  },
  {
    group: 'Library',
    name: 'Tunings',
    what: 'Alternative tuning systems.',
    when: 'You want to explore scales outside the usual twelve notes.',
    tip: 'You can ignore this for house and tech house.',
  },
  {
    group: 'Library',
    name: 'Templates',
    what: 'Starting points for a new set.',
    when: 'You want to open a project with your tracks and returns already laid out.',
    tip: 'Build the layout on the Mix page once, then save it as a template.',
  },
  {
    group: 'Places',
    name: 'Packs',
    what: 'Sound packs from Ableton, both installed and available to download.',
    when: 'You want more kits, instruments or loops made for Live.',
    tip: 'Packs you have not installed yet can be downloaded from here.',
  },
  {
    group: 'Places',
    name: 'Splice',
    what: 'Your Splice library, inside Live.',
    when: 'You want to search Splice without leaving the set.',
    tip: 'I use Splice for strings to sample and for top loops.',
  },
  {
    group: 'Places',
    name: 'Cloud',
    what: 'Sets synced through Ableton Cloud.',
    when: 'You sketched an idea in Ableton Note on your phone and want it in Live.',
    tip: 'It is greyed out until you sign in and turn it on.',
  },
  {
    group: 'Places',
    name: 'Push',
    what: 'Files on a Push that is running standalone.',
    when: 'You own a Push 3 and want to move sets off it.',
    tip: 'Greyed out if no Push is connected.',
  },
  {
    group: 'Places',
    name: 'User Library',
    what: 'Everything you have saved yourself: presets, racks, default settings.',
    when: 'You saved a sound or an effect chain and want it back.',
    tip: 'Save your vocal chain as a rack here and reuse it in every project.',
  },
  {
    group: 'Places',
    name: 'Current Project',
    what: 'The files that belong to the set you have open.',
    when: 'You want a sample or recording you already used in this project.',
    tip: 'Collect All and Save copies everything the set uses into this folder.',
  },
  {
    group: 'Places',
    name: 'Your folders',
    what: 'Any folder you have added, such as the beatport folder in your screenshot.',
    when: 'You want your own samples or your reference tracks.',
    tip: 'Keep reference tracks in one folder so they are always one click away.',
  },
  {
    group: 'Places',
    name: 'Add Folder',
    what: 'A button, not a location. It adds a folder from your drive to Places.',
    when: 'You have downloaded samples and want them to show up in Live.',
    tip: 'Add the parent sample folder once. Everything inside it becomes searchable.',
  },
] as const satisfies readonly BrowserLabel[];

export type BrowserLabelName = (typeof BROWSER_LABELS)[number]['name'];

/** The label selected when the page loads: the first one in the sidebar, as in Live. */
export const DEFAULT_LABEL: BrowserLabelName = BROWSER_LABELS[0].name;

/** "I am looking for…" shortcuts, each pointing at a browser label. */
export const FINDS: readonly { label: string; to: BrowserLabelName }[] = [
  { label: 'A kick, clap or hat', to: 'Drums' },
  { label: 'A bass or pad sound', to: 'Sounds' },
  { label: 'A loop', to: 'Samples' },
  { label: 'Reverb, delay or EQ', to: 'Audio Effects' },
  { label: 'A plugin I installed', to: 'Plug-Ins' },
  { label: 'Arpeggios or chords', to: 'MIDI Effects' },
  { label: 'Swing', to: 'Grooves' },
  { label: 'Something I saved', to: 'User Library' },
  { label: 'My reference tracks', to: 'Your folders' },
  { label: 'New samples I downloaded', to: 'Add Folder' },
];

/** Where a tip came from: added for the site, or taken from the owner's notes. */
export type TipSource = 'added' | 'notes';

export interface Tip {
  source: TipSource;
  title: string;
  body: string;
}

export const TIP_SOURCE: Record<TipSource, { label: string; color: string }> = {
  added: { label: 'Added', color: 'var(--color-blue)' },
  notes: { label: 'Notes', color: 'var(--color-amber)' },
};

/** Tips for finding things, shown beside the browser map. */
export const BROWSER_TIPS: readonly Tip[] = [
  {
    source: 'added',
    title: 'Search first, then filter',
    body: 'Type in the search bar, then narrow the results with the filter chips above the list. The All label searches everything with every filter available.',
  },
  {
    source: 'notes',
    title: 'Swap a sound without leaving the rack',
    body: 'Search the browser for Snare, try a few, then drag the one you like onto the drum pad to replace it.',
  },
  {
    source: 'notes',
    title: 'Two places to start for audio',
    body: 'Packs and Splice are where I look first for loops and sounds.',
  },
];

/** Tips for keeping your own sounds close, on the Your folders view. */
export const FOLDER_TIPS: readonly Tip[] = [
  {
    source: 'added',
    title: 'Add your own folders',
    body: 'Drag a folder from Finder into Places, or use Add Folder. Do this for your sample folder and your reference tracks.',
  },
  {
    source: 'added',
    title: 'Colour-tag what you reuse',
    body: 'Right-click any item and assign it a Collections colour. Your go-to kick, reverb and bass then sit one click away under Collections.',
  },
  {
    source: 'added',
    title: 'Save a filtered view',
    body: 'After searching and filtering, press the + at the top of the results to keep that view as your own label in the sidebar.',
  },
];

/** The Places labels as tiles on the Your folders view: your own files first, then the rest. */
export const FOLDER_LABELS: readonly BrowserLabelName[] = [
  'Your folders',
  'Add Folder',
  'User Library',
  'Current Project',
  'Packs',
  'Splice',
  'Cloud',
  'Push',
];

export const BROWSER_SHORTCUTS: readonly { action: string; keys: string }[] = [
  { action: 'Search the browser', keys: 'Cmd F' },
  { action: 'Show or hide the browser', keys: 'Cmd Opt B' },
  { action: 'Hot-swap the selected device', keys: 'Q' },
  { action: 'Load the selected item', keys: 'Enter' },
];

export const BROWSER_FOOTNOTE =
  'Label names are from your screenshot of Live. The four shortcuts are from memory, so check them in your version.';

/** How a sample source is paid for. */
export type SourceKind = 'subscription' | 'buy' | 'free' | 'cleared';

export const SOURCE_KINDS: Record<SourceKind, { label: string; color: string }> = {
  subscription: { label: 'Subscription', color: 'var(--color-amber)' },
  buy: { label: 'Buy packs', color: 'var(--color-pink)' },
  free: { label: 'Free', color: 'var(--color-green)' },
  cleared: { label: 'Cleared songs', color: 'var(--color-violet)' },
};

/** Filter chips, in the prototype's order. */
export const SOURCE_FILTERS: readonly ('all' | SourceKind)[] = [
  'all',
  'subscription',
  'buy',
  'free',
  'cleared',
];

export interface SampleSource {
  kind: SourceKind;
  name: string;
  host: string;
  url: string;
  what: string;
  note: string;
}

export const SAMPLE_SOURCES: readonly SampleSource[] = [
  {
    kind: 'subscription',
    name: 'Splice',
    host: 'splice.com',
    url: 'https://splice.com/',
    what: 'A very large royalty-free library paid for with monthly credits. It also shows up inside Live’s browser.',
    note: 'From Notes. One sample costs one credit.',
  },
  {
    kind: 'subscription',
    name: 'Loopcloud',
    host: 'loopcloud.com',
    url: 'https://www.loopcloud.com/',
    what: 'Auditions samples in your project’s key and tempo before you download.',
    note: 'It can also scan and tag the sample folders already on your drive.',
  },
  {
    kind: 'subscription',
    name: 'LANDR Samples',
    host: 'samples.landr.com',
    url: 'https://samples.landr.com/',
    what: 'A sample library from LANDR, with regular free packs.',
    note: 'Free packs come and go, so check back.',
  },
  {
    kind: 'subscription',
    name: 'Output',
    host: 'output.com',
    url: 'https://output.com/',
    what: 'Samples and loop instruments on an unlimited plan with no credits.',
    note: 'A different model from Splice: you play loops inside a plugin.',
  },
  {
    kind: 'buy',
    name: 'Ableton Packs',
    host: 'ableton.com',
    url: 'https://www.ableton.com/en/packs/',
    what: 'Kits, instruments and loops built for Live. Some come with your edition.',
    note: 'From Notes. Also reachable from Packs in the browser.',
  },
  {
    kind: 'buy',
    name: 'Loopmasters',
    host: 'loopmasters.com',
    url: 'https://www.loopmasters.com/',
    what: 'A long-running store of genre packs you buy once and keep.',
    note: 'Strong on house, tech house and techno packs.',
  },
  {
    kind: 'buy',
    name: 'ADSR Sounds',
    host: 'adsrsounds.com',
    url: 'https://www.adsrsounds.com/',
    what: 'Packs and presets sold one at a time, with no monthly fee.',
    note: 'Good when you only need one pack.',
  },
  {
    kind: 'buy',
    name: 'Cymatics',
    host: 'cymatics.fm',
    url: 'https://cymatics.fm/',
    what: 'Punchy drums and melodies, with a vault of free downloads.',
    note: 'Leans towards hip hop, trap and EDM.',
  },
  {
    kind: 'free',
    name: 'SampleRadar',
    host: 'musicradar.com',
    url: 'https://www.musicradar.com/',
    what: 'MusicRadar’s archive of free sample packs across many small collections.',
    note: 'Search the site for SampleRadar. Royalty-free.',
  },
  {
    kind: 'free',
    name: 'BandLab Sounds',
    host: 'bandlab.com',
    url: 'https://www.bandlab.com/sounds',
    what: 'Free royalty-free loops and one-shots that work in any DAW.',
    note: 'You need a free account to download.',
  },
  {
    kind: 'free',
    name: 'Freesound',
    host: 'freesound.org',
    url: 'https://freesound.org/',
    what: 'A community database of recordings and found sounds.',
    note: 'Licences vary by sound. Check each one.',
  },
  {
    kind: 'free',
    name: 'Looperman',
    host: 'looperman.com',
    url: 'https://www.looperman.com/',
    what: 'User-uploaded loops and a large acapella section.',
    note: 'Acapellas have their own rights. Read the terms.',
  },
  {
    kind: 'free',
    name: 'Sample Focus',
    host: 'samplefocus.com',
    url: 'https://samplefocus.com/',
    what: 'Community samples that are well categorised and easy to search.',
    note: 'A free alternative to the paid libraries.',
  },
  {
    kind: 'free',
    name: '99Sounds',
    host: '99sounds.org',
    url: 'https://99sounds.org/',
    what: 'Free packs made by sound designers.',
    note: 'Good for textures and effects.',
  },
  {
    kind: 'free',
    name: 'Bedroom Producers Blog',
    host: 'bedroomproducersblog.com',
    url: 'https://bedroomproducersblog.com/',
    what: 'Does not host samples itself. It collects and tests free packs from elsewhere.',
    note: 'Also the source of the free plugin picks on the Mix page.',
  },
  {
    kind: 'free',
    name: 'Komplete Start',
    host: 'native-instruments.com',
    url: 'https://www.native-instruments.com/',
    what: 'A free bundle of instruments and sounds from Native Instruments.',
    note: 'Search the site for Komplete Start.',
  },
  {
    kind: 'cleared',
    name: 'Tracklib',
    host: 'tracklib.com',
    url: 'https://www.tracklib.com/',
    what: 'Sample real released songs, with the licence handled on the site.',
    note: 'This is for sampling records, which a normal sample pack does not cover.',
  },
  {
    kind: 'free',
    name: 'Samplette',
    host: 'samplette.io',
    url: 'https://samplette.io/',
    what: 'Finds random songs to sample, like digging through records, filtered by genre and decade.',
    note: 'It finds songs, it does not license them. Clear a sample before you release it, or use Tracklib.',
  },
];

export const LICENCE_TIPS: readonly Tip[] = [
  {
    source: 'added',
    title: 'Royalty-free does not mean free',
    body: 'It means you pay once, or not at all, and owe nothing more when you release the track. You still cannot resell the sample files themselves.',
  },
  {
    source: 'added',
    title: 'Check the licence on community sites',
    body: 'On sites where anyone can upload, the licence varies by sound and depends on the uploader owning the rights. Read it before you release.',
  },
  {
    source: 'added',
    title: 'Keep a note of where each sample came from',
    body: 'Name your folders by source. If a distributor ever asks, you can show where a sound is from.',
  },
];

/** The categories under Sounds in Live's browser, from the owner's notes (Music production 3). */
export const SOUND_CATEGORIES: readonly { name: string; sound: string; use: string }[] = [
  { name: 'Bass', sound: 'Deep, low-frequency sounds', use: 'Basslines and grooves' },
  { name: 'Brass', sound: 'Trumpets, horns, synth brass', use: 'Powerful accents' },
  { name: 'Guitar & Plucked', sound: 'Guitars, plucked strings', use: 'Rhythmic melodies' },
  { name: 'Lead', sound: 'Bright, prominent synth sounds', use: 'Main melodies and hooks' },
  { name: 'Mallets', sound: 'Bells, marimbas, xylophones', use: 'Soft melodic patterns' },
  {
    name: 'Pad',
    sound: 'Smooth, sustained, atmospheric sounds',
    use: 'Background chords and harmony',
  },
  {
    name: 'Piano & Keys',
    sound: 'Pianos, electric pianos, keyboards',
    use: 'Chords and melodies',
  },
  { name: 'Strings', sound: 'Violins, cellos, string ensembles', use: 'Emotional layers' },
  { name: 'Voice', sound: 'Vocals and choir-like sounds', use: 'Vocal textures' },
  { name: 'Woodwind', sound: 'Flutes, clarinets, saxophones', use: 'Organic melodies' },
  {
    name: 'Ambience & FX',
    sound: 'Textures, drones, sound effects',
    use: 'Atmosphere and transitions',
  },
];

export const LIBRARY_COPY = {
  browser: {
    tag: 'Browser',
    title: 'A map of Live’s browser',
    intro:
      'The sidebar has three parts: Collections, Library and Places. Pick a label to see what is inside it and when to go there.',
    findsLabel: 'I am looking for',
    labelsAria: 'Browser labels',
    whatLabel: 'What is in it',
    whenLabel: 'Go here when',
    tipLabel: 'Tip',
    tipsTitle: 'Getting around faster',
    shortcutsTitle: 'Browser keys',
    categories: {
      title: 'Sound categories',
      intro:
        'What you find under Sounds. Each category holds instrument presets for one kind of sound.',
      caption: 'Sound categories in Live’s browser',
      columns: { name: 'Category', sound: 'What it sounds like', use: 'Common use' },
    },
  },
  samples: {
    tag: 'Samples',
    title: 'Where to find samples',
    intro: 'Every source in one place. Filter by how you pay, then open the site.',
    allLabel: 'All',
    filterTitle: 'How you pay',
    filterAria: 'Filter sources',
    listAria: 'Sample sources',
    licenceTitle: 'Licences',
  },
  folders: {
    placesTitle: 'Places in the browser',
    placesMeta: 'Places',
    tipsTitle: 'Keep your sounds close',
  },
} as const;
