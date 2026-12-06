/**
 * @file src/content/suite.ts
 * @author Asifur Rahman
 * @description What to do with each Suite-only device in Live Suite. The device list and the Live
 * Standard alternatives come from `editions.ts`; this adds what each one is, the job it is best at,
 * and one thing to try first. Written from Ableton's descriptions of the devices: check the names
 * of controls against Live itself.
 */

import { SUITE_ONLY, suiteOnly } from './editions';

export type SuiteKind = 'Instrument' | 'Effect';

export interface SuiteGuide {
  /** Device name, exactly as in `SUITE_ONLY`. */
  name: string;
  kind: SuiteKind;
  /** The job it is best at, in a few words. Used to group the drawing. */
  job: string;
  /** What it is. */
  what: string;
  /** One thing to try first. */
  first: string;
}

export const SUITE_JOBS = [
  'New synth sounds',
  'Samples and textures',
  'Dirt and character',
  'Space and echo',
  'Strange and spectral',
] as const;

export const SUITE_GUIDE: readonly SuiteGuide[] = [
  {
    name: 'Wavetable',
    kind: 'Instrument',
    job: 'New synth sounds',
    what: 'Two oscillators that each read from a table of wave shapes, plus a sub oscillator. Moving the position through the table changes the tone as it plays.',
    first:
      'Pick a table, then put an LFO or envelope on the wavetable position. The sound morphs: modern basses and moving pads.',
  },
  {
    name: 'Operator',
    kind: 'Instrument',
    job: 'New synth sounds',
    what: 'An FM synth with four oscillators. In most algorithms some oscillators bend the pitch of others very fast, which makes new harmonics. It can also add waves together, additively.',
    first:
      'Start from a bell or electric piano preset and turn the level of oscillator B up and down. That one control is FM: from pure to metallic.',
  },
  {
    name: 'Meld',
    kind: 'Instrument',
    job: 'New synth sounds',
    what: 'A synth with two engines, each with its own oscillator types and filter, that you can layer or blend. It responds to MPE and can lock to a scale.',
    first:
      'Load a preset, then play with the two macro knobs on each engine. Each oscillator type has its own pair, so the same knobs do different things.',
  },
  {
    name: 'Sampler',
    kind: 'Instrument',
    job: 'Samples and textures',
    what: "Simpler's big brother. It can hold many samples at once, each on its own key and velocity range, and has more filters and modulation.",
    first:
      'Drag several samples of one instrument in, one per note. Every key now plays a real recording at its own pitch, not one sample stretched.',
  },
  {
    name: 'Granulator III',
    kind: 'Instrument',
    job: 'Samples and textures',
    what: 'A granular instrument. It plays a sample as thousands of tiny grains, so a short sound becomes a long texture or a cloud.',
    first:
      'Drop a vocal or a chord into it and hold one note. Move the playback position slowly: the sample becomes a pad.',
  },
  {
    name: 'Roar',
    kind: 'Effect',
    job: 'Dirt and character',
    what: 'A saturation and distortion effect with up to three stages, which can run one after another, side by side, or split by frequency. It has its own modulation and a feedback path.',
    first:
      'On a bass, use one stage and turn the drive up slowly. Then split it by frequency so the lows stay clean and only the mids and highs get dirty.',
  },
  {
    name: 'Pedal',
    kind: 'Effect',
    job: 'Dirt and character',
    what: 'A guitar pedal: Overdrive, Distortion and Fuzz, with a simple tone control.',
    first: 'On a synth lead or a drum loop, try Overdrive at low gain for a warm edge.',
  },
  {
    name: 'Echo',
    kind: 'Effect',
    job: 'Space and echo',
    what: 'A tape-style delay with two channels, a filter, modulation that wobbles the repeats, and a built-in reverb. Ducking turns the repeats down while the dry sound plays.',
    first:
      'Put it on a return, set the time to 1/8 dotted, and turn on ducking. The repeats fill the gaps without blurring the vocal.',
  },
  {
    name: 'Hybrid Reverb',
    kind: 'Effect',
    job: 'Space and echo',
    what: 'Two reverbs in one: a convolution reverb that uses recordings of real spaces, and an algorithmic one. You can use either or blend both.',
    first:
      'Pick a real room in the convolution side, then blend in the algorithmic side for a longer, smoother tail.',
  },
  {
    name: 'Spectral Resonator',
    kind: 'Effect',
    job: 'Strange and spectral',
    what: 'It splits the sound into its frequencies and makes them ring at a pitch you set. With MIDI, you can play the pitch from a keyboard.',
    first:
      'Put it on a drum loop and play chords into it from a MIDI track. The drums start to ring in your key.',
  },
  {
    name: 'Spectral Time',
    kind: 'Effect',
    job: 'Strange and spectral',
    what: 'A freezer and a delay that work on the frequencies of the sound. It can hold one moment of sound still, and delay high and low frequencies by different amounts.',
    first: 'Freeze the last beat of a vocal before a drop: it holds as a pad under the build.',
  },
];

/** Each guide entry with its Live Standard alternative, from `editions.ts`. */
export const SUITE_GUIDE_WITH_STANDARD = SUITE_GUIDE.map((g) => ({
  ...g,
  standard: suiteOnly(g.name)?.standard ?? '',
}));

/** True when every Suite-only device the site knows about has a guide entry, and no extras. */
export const coversEverySuiteDevice = () =>
  SUITE_ONLY.every((d) => SUITE_GUIDE.some((g) => g.name === d.name)) &&
  SUITE_GUIDE.every((g) => suiteOnly(g.name) !== undefined);
