/**
 * @file src/content/packs.ts
 * @author Asifur Rahman
 * @description The Packs that come with Live 12 Suite, grouped by the job they do: what is in each
 * one and when to reach for it. Written from Ableton's pack pages; contents change between
 * versions, so check a pack's own page in Live's browser for the exact list. Sizes are download
 * sizes in MB.
 */

export const PACK_JOBS = [
  'Drums and percussion',
  'Sounds for a style',
  'Keys, guitar and voice',
  'Orchestral',
  'Textures and found sounds',
  'Suite devices',
  'Max for Live tools',
] as const;

export type PackJob = (typeof PACK_JOBS)[number];

export interface Pack {
  name: string;
  by: string;
  /** Download size in MB, or null for devices built into Live Suite. */
  mb: number | null;
  job: PackJob;
  /** What is in it. */
  what: string;
  /** When to reach for it. */
  use: string;
}

export const PACKS: readonly Pack[] = [
  // Drums and percussion
  {
    name: 'Drum Essentials',
    by: 'Ableton',
    mb: 203.4,
    job: 'Drums and percussion',
    what: 'Drum Racks of electronic and acoustic kits for most styles.',
    use: 'Your first stop for a kit. Load one, then swap single sounds until it fits the track.',
  },
  {
    name: 'Drum Booth',
    by: 'Ableton',
    mb: 1106.7,
    job: 'Drums and percussion',
    what: 'Acoustic drums recorded very dry: one-shot kits, multisampled kits, 64-pad kits for finger drumming, and single hits to build your own.',
    use: 'Real drums you can process hard. Dry hits take saturation, compression and your own reverb well.',
  },
  {
    name: 'Session Drums Studio',
    by: 'Ableton',
    mb: 3102.3,
    job: 'Drums and percussion',
    what: 'Multisampled acoustic kits, close-miked and clear, at many velocities, with 50 MIDI grooves.',
    use: 'Tight, realistic acoustic drums for pop, rock and band sounds.',
  },
  {
    name: 'Session Drums Club',
    by: 'Ableton',
    mb: 2277.1,
    job: 'Drums and percussion',
    what: 'Multisampled acoustic kits with plenty of natural room sound, and grooves played by session drummer Shawn Pelton.',
    use: 'Acoustic drums that should sound played in a room: soul, indie, live-band feels.',
  },
  {
    name: 'Golden Era Hip-Hop Drums',
    by: 'Sound Oracle',
    mb: 43.7,
    job: 'Drums and percussion',
    what: 'Kits in the style of 1990s boom-bap hip-hop.',
    use: 'Dusty, punchy hip-hop beats. Pairs well with Chop and Swing.',
  },
  {
    name: 'Trap Drums',
    by: 'Sound Oracle',
    mb: 65.1,
    job: 'Drums and percussion',
    what: 'Trap kits: long 808 basses, snappy snares and claps, and hats for fast rolls.',
    use: 'Trap and modern hip-hop. Program hat rolls in 1/32 notes and tune the 808 to the key.',
  },
  {
    name: 'Latin Percussion',
    by: 'Ableton',
    mb: 543.7,
    job: 'Drums and percussion',
    what: 'Sampled Latin hand percussion.',
    use: 'Congas, bongos and shakers on top of a house beat: the groove layer most tracks are missing.',
  },
  {
    name: 'Beat Tools',
    by: 'Ableton',
    mb: 497.5,
    job: 'Drums and percussion',
    what: 'Drum Racks, instruments, loops and effect racks for beatmaking, with eight macros set up on each.',
    use: 'Hip-hop and beat-tape ideas, and kits that are good to finger drum.',
  },

  // Sounds for a style
  {
    name: 'Build and Drop',
    by: 'Ableton',
    mb: 600.2,
    job: 'Sounds for a style',
    what: 'Sounds, racks and clips for EDM: risers, impacts, leads and basses.',
    use: 'The tension before a drop and the hit when it lands. See the EDM genres note.',
  },
  {
    name: 'Punch and Tilt',
    by: 'Ableton',
    mb: 397.4,
    job: 'Sounds for a style',
    what: 'Machine-style rhythms, heavy bass and dark, hypnotic melodies for the dancefloor.',
    use: 'Techno and dark club tracks.',
  },
  {
    name: 'Skitter and Step',
    by: 'Ableton',
    mb: 575.4,
    job: 'Sounds for a style',
    what: 'Broken, shuffling beats with instruments, loops and clips to match.',
    use: 'UK garage, 2-step and other broken-beat styles.',
  },
  {
    name: 'Chop and Swing',
    by: 'Ableton',
    mb: 587.3,
    job: 'Sounds for a style',
    what: 'Samples, loops and racks made for chopping up and rearranging, with swung grooves.',
    use: 'Sample-based hip-hop and lo-fi. Slice a loop in Simpler and play the slices in a new order.',
  },
  {
    name: 'Drive and Glow',
    by: 'Ableton',
    mb: 625.0,
    job: 'Sounds for a style',
    what: 'Swirling synth textures, overdriven guitars and basses, and pounding drums.',
    use: 'Indie-electronic and rock-leaning tracks with grit.',
  },
  {
    name: 'Glitch and Wash',
    by: 'Ableton',
    mb: 883.3,
    job: 'Sounds for a style',
    what: 'Sliced, glitchy fragments over warm ambient pads and soundscapes.',
    use: 'IDM, ambient and any track that needs texture and movement.',
  },
  {
    name: 'Synth Essentials',
    by: 'Ableton',
    mb: 445.3,
    job: 'Sounds for a style',
    what: "Presets for Live's synths in every role: basses, leads, pads, keys and plucks.",
    use: 'A sound fast for any part. Then open the device and see how the preset is made.',
  },

  // Keys, guitar and voice
  {
    name: 'Grand Piano',
    by: 'e-instruments',
    mb: 705.6,
    job: 'Keys, guitar and voice',
    what: 'A sampled concert grand piano.',
    use: 'Piano house chords, ballads, and a piano to write on.',
  },
  {
    name: 'Upright Piano',
    by: 'Spitfire Audio',
    mb: 427.7,
    job: 'Keys, guitar and voice',
    what: 'A sampled upright piano with a closer, more intimate sound than a grand.',
    use: 'Soft piano parts, lo-fi, and quiet intros.',
  },
  {
    name: 'Electric Keyboards',
    by: 'Ableton',
    mb: 3085.1,
    job: 'Keys, guitar and voice',
    what: 'Two classic electric pianos and a tonewheel organ, multisampled, with chord and melody clips.',
    use: 'Deep house and soul chords on electric piano, and organ stabs for classic house.',
  },
  {
    name: 'Guitar and Bass',
    by: 'e-instruments',
    mb: 495.7,
    job: 'Keys, guitar and voice',
    what: 'Sampled guitars and bass guitars, playable from a keyboard.',
    use: "Guitar parts when you don't play guitar, and a real bass guitar under a disco or funk groove.",
  },
  {
    name: 'Voice Box',
    by: 'Ableton',
    mb: 278.8,
    job: 'Keys, guitar and voice',
    what: 'About 1,100 vocal samples, playable vocal instruments from seven singers, beatbox Drum Racks and vocal effect racks.',
    use: 'Vocal chops, ooh and aah pads, and human-sounding hooks without a singer.',
  },

  // Orchestral
  {
    name: 'Orchestral Strings',
    by: 'Ableton',
    mb: 2796.9,
    job: 'Orchestral',
    what: 'Sampled orchestral string sections.',
    use: 'Swells, pads with real bow noise, and string stabs in house and disco.',
  },
  {
    name: 'Orchestral Brass',
    by: 'Ableton',
    mb: 1490.7,
    job: 'Orchestral',
    what: 'Sampled orchestral brass sections.',
    use: 'Big swells and stabs. Layer it quietly under a synth lead for weight.',
  },
  {
    name: 'Orchestral Woodwinds',
    by: 'Ableton',
    mb: 4676.0,
    job: 'Orchestral',
    what: 'Sampled orchestral woodwinds, such as flutes, clarinets and oboes.',
    use: 'Soft melodies and countermelodies, and film-style textures.',
  },
  {
    name: 'Orchestral Mallets',
    by: 'Ableton',
    mb: 1285.6,
    job: 'Orchestral',
    what: 'Sampled tuned percussion, such as glockenspiel, marimba and vibraphone.',
    use: 'Plucky melodic hooks and sparkle on top of a mix.',
  },
  {
    name: 'String Quartet',
    by: 'Spitfire Audio',
    mb: 481.8,
    job: 'Orchestral',
    what: 'Four solo strings, recorded close and detailed.',
    use: 'Intimate parts where a full section would be too big.',
  },
  {
    name: 'Brass Quartet',
    by: 'Spitfire Audio',
    mb: 256.6,
    job: 'Orchestral',
    what: 'A small brass group of solo players.',
    use: 'Brass lines that sound like people playing, not a wall of sound.',
  },

  // Textures and found sounds
  {
    name: 'Mood Reel',
    by: 'Ableton',
    mb: 2544.1,
    job: 'Textures and found sounds',
    what: 'Cinematic instruments and samples, from delicate to dramatic, many with the noises of the instrument itself.',
    use: 'Intros, breakdowns and scoring: when the mood matters more than the beat.',
  },
  {
    name: 'Drone Lab',
    by: 'Ableton',
    mb: 4717.6,
    job: 'Textures and found sounds',
    what: 'Drones and slowly changing textures, with devices to make your own.',
    use: 'Ambient beds, long risers, and tension under a breakdown.',
  },
  {
    name: 'Lost and Found',
    by: 'Ableton',
    mb: 1379.4,
    job: 'Textures and found sounds',
    what: 'Instruments and Drum Racks made from household objects and flea-market finds, such as a plastic guitar, a kazoo and an old fan organ.',
    use: 'Percussion and colour with character, so the track does not sound like a preset.',
  },

  // Suite devices
  {
    name: 'Meld',
    by: 'Ableton',
    mb: null,
    job: 'Suite devices',
    what: 'A synth with two engines you can layer or blend. It responds to MPE and can lock to a scale.',
    use: 'Leads and pads that move as you play. See What Live Suite adds.',
  },
  {
    name: 'Granulator III',
    by: 'Ableton',
    mb: 127.6,
    job: 'Suite devices',
    what: 'A granular instrument: it plays a sample as thousands of tiny grains.',
    use: 'Pads and textures from any sample, even a vocal or a field recording.',
  },
  {
    name: 'Roar',
    by: 'Ableton',
    mb: null,
    job: 'Suite devices',
    what: 'Saturation and distortion with several stages you can route in series or in parallel.',
    use: 'Growling bass, crunchy drums, or gentle warmth on a bus.',
  },
  {
    name: 'Pedal',
    by: 'Ableton',
    mb: null,
    job: 'Suite devices',
    what: 'Guitar-pedal overdrive, distortion and fuzz.',
    use: 'Quick, musical dirt on synths, bass and drums.',
  },
  {
    name: 'Echo',
    by: 'Ableton',
    mb: null,
    job: 'Suite devices',
    what: 'A delay with two lines, modulation, a built-in reverb and character controls.',
    use: 'Dub delays and wide, moving echoes on vocals and leads.',
  },
  {
    name: 'Hybrid Reverb',
    by: 'Ableton',
    mb: null,
    job: 'Suite devices',
    what: 'A convolution reverb (recordings of real spaces) and an algorithmic reverb in one.',
    use: 'Real rooms on drums, and huge shimmering spaces on pads.',
  },

  // Max for Live tools
  {
    name: 'Creative Extensions',
    by: 'Ableton',
    mb: 14.0,
    job: 'Max for Live tools',
    what: 'Eight devices, including Melodic Steps, Bass, Poli, Pitch Hack, Gated Delay, Color Limiter, Re-Enveloper and Spectral Blur.',
    use: 'Quick ideas: Melodic Steps writes sequences, and Spectral Blur turns anything into a pad.',
  },
  {
    name: 'PitchLoop89',
    by: 'Robert Henke (Monolake)',
    mb: 1.6,
    job: 'Max for Live tools',
    what: 'A pitch-shifting delay modelled on early digital effects units.',
    use: 'Shimmering, glitchy and detuned echoes on vocals and synths.',
  },
  {
    name: 'Convolution Reverb',
    by: 'Ableton',
    mb: 301.1,
    job: 'Max for Live tools',
    what: 'Convolution reverbs with a library of recorded spaces and classic reverb units.',
    use: 'Putting a sound in a real room. Hybrid Reverb does this too; this one has more spaces to load.',
  },
  {
    name: 'Expressive Chords',
    by: 'Ableton',
    mb: 3.2,
    job: 'Max for Live tools',
    what: 'A MIDI device that plays full chords from single notes.',
    use: "Writing progressions before you know the chord shapes. The Chords page explains what it's playing.",
  },
  {
    name: 'MIDI Tools',
    by: 'Philip Meyer',
    mb: 2.4,
    job: 'Max for Live tools',
    what: "Extra MIDI Transformations and Generators for Live 12's clip view.",
    use: 'Reshaping the notes in a clip: new rhythms, strums and variations.',
  },
  {
    name: 'Generators by Iftah',
    by: 'Iftah',
    mb: 1.4,
    job: 'Max for Live tools',
    what: "Extra MIDI Generators for Live 12's clip view: they write new notes for you.",
    use: 'A first idea when a clip is empty.',
  },
  {
    name: 'Sequencers',
    by: 'Ableton',
    mb: 30.0,
    job: 'Max for Live tools',
    what: 'Three step sequencers built in Max for Live.',
    use: "Patterns and variations you'd struggle to draw by hand.",
  },
  {
    name: 'Inspired by Nature',
    by: 'Dillon Bastan',
    mb: 60.2,
    job: 'Max for Live tools',
    what: 'Seven devices that behave like natural systems, such as Tree Tone and the Vector devices.',
    use: 'Generative, organic sounds that change by themselves.',
  },
  {
    name: 'Microtuner',
    by: 'Ableton',
    mb: 5.7,
    job: 'Max for Live tools',
    what: "Retunes Live's instruments to scales outside the usual twelve equal notes.",
    use: 'Non-Western tunings and experimental pitch.',
  },
  {
    name: 'Performance Pack',
    by: 'Iftah',
    mb: 10.0,
    job: 'Max for Live tools',
    what: 'Four devices for playing live: Performer, Variations, Arrangement Looper and Prearranger.',
    use: 'Taking a track on stage, or jamming in Session View.',
  },
  {
    name: 'CV Tools',
    by: 'Ableton',
    mb: 15.5,
    job: 'Max for Live tools',
    what: 'Devices that send and receive control voltage through an audio interface, to play and sync modular synths.',
    use: 'Only if you own modular or CV gear. Otherwise, skip it.',
  },
  {
    name: 'Surround Panner',
    by: 'Ableton',
    mb: 0.54,
    job: 'Max for Live tools',
    what: 'Places a sound around four, six or eight speakers.',
    use: 'Only for multi-speaker shows and installations.',
  },
  {
    name: 'Building Max Devices',
    by: 'Ableton',
    mb: 43.6,
    job: 'Max for Live tools',
    what: 'Lessons and examples for building your own Max for Live devices.',
    use: 'When you want to make your own tools. Leave it until then.',
  },
];

/** "4.7 GB", "498 MB", "1.6 MB": a pack's size the way you'd say it. */
export function formatSize(mb: number): string {
  if (mb >= 1000) return `${(mb / 1000).toFixed(1)} GB`;
  if (mb >= 100) return `${Math.round(mb)} MB`;
  return `${mb.toFixed(1)} MB`;
}

export const packsByJob = PACK_JOBS.map((job) => ({
  job,
  packs: PACKS.filter((p) => p.job === job),
}));

/** Total download size of every pack, in MB. */
export const totalPackMb = PACKS.reduce((sum, p) => sum + (p.mb ?? 0), 0);
