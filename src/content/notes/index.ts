/**
 * @file src/content/notes/index.ts
 * @author Asifur Rahman
 * @description Every note, in reading order (shelf by shelf, see src/content/notesShelves.ts).
 * Server-only in practice: importing this pulls in every MDX body. Client components should import
 * from `./meta` instead.
 *
 * Exports `NOTES` (each note's parsed meta and MDX component) and `noteById`, and re-exports
 * everything in `./meta`.
 */

import type { MDXContent } from 'mdx/types';
import * as makeYourFirstBeat from './make-your-first-beat.mdx';
import * as houseChords from './house-chords.mdx';
import * as bassline from './bassline.mdx';
import * as samplingWithSimpler from './sampling-with-simpler.mdx';
import * as arrangingLoops from './arranging-loops.mdx';
import * as vocalsWithEffects from './vocals-with-effects.mdx';
import * as mixingAndAutomation from './mixing-and-automation.mdx';
import * as savingExportingPlayingLive from './saving-exporting-playing-live.mdx';
import * as synthBasics from './synth-basics.mdx';
import * as audioEffectsByJob from './audio-effects-by-job.mdx';
import * as phrasingAndProductionOrder from './phrasing-and-production-order.mdx';
import * as rebuildingAReferenceDrop from './rebuilding-a-reference-drop.mdx';
import * as robotVocals from './robot-vocals.mdx';
import * as whatSoundIs from './what-sound-is.mdx';
import * as harmonicsAndTimbre from './harmonics-and-timbre.mdx';
import * as decibelsAndHeadroom from './decibels-and-headroom.mdx';
import * as sampleRateAndBitDepth from './sample-rate-and-bit-depth.mdx';
import * as audioVsMidi from './audio-vs-midi.mdx';
import * as monoStereoAndPhase from './mono-stereo-and-phase.mdx';
import * as latencyAndBufferSize from './latency-and-buffer-size.mdx';
import * as audioFileFormats from './audio-file-formats.mdx';
import * as listeningAndMonitoring from './listening-and-monitoring.mdx';
import * as masterbarMeters from './masterbar-meters.mdx';
import * as makeYourOwnDrums from './make-your-own-drums.mdx';
import * as soundLayering from './sound-layering.mdx';
import * as edmGenres from './edm-genres.mdx';
import * as whenYouGetSuite from './when-you-get-suite.mdx';
import * as signalFlow from './signal-flow.mdx';
import * as eqInDepth from './eq-in-depth.mdx';
import * as compression from './compression.mdx';
import * as reverbAndDelay from './reverb-and-delay.mdx';
import * as saturationAndDistortion from './saturation-and-distortion.mdx';
import * as maskingAndSpace from './masking-and-space.mdx';
import * as recordingBasics from './recording-basics.mdx';
import * as suitePacks from './suite-packs.mdx';
import * as levelsAndLoudness from './levels-and-loudness.mdx';
import * as phaseMicsAndStereo from './phase-mics-and-stereo.mdx';
import * as recordingSessions from './recording-sessions.mdx';
import * as studioTerms from './studio-terms.mdx';
import * as live13 from './live-13.mdx';
import * as tensionAndDrops from './tension-and-drops.mdx';
import * as padsAndAtmosphere from './pads-and-atmosphere.mdx';
import * as speechAndFoundSound from './speech-and-found-sound.mdx';
import * as choosingALiveSynth from './choosing-a-live-synth.mdx';
import * as drift from './drift.mdx';
import * as analog from './analog.mdx';
import * as operator from './operator.mdx';
import * as wavetable from './wavetable.mdx';
import * as meld from './meld.mdx';
import * as collision from './collision.mdx';
import * as tensionStrings from './tension-strings.mdx';
import * as electric from './electric.mdx';
import * as synthWords from './synth-words.mdx';
import { NOTE_ORDER } from '../notesShelves';
import { parseNoteMeta, type NoteMeta } from './meta';

export * from './meta';

export interface Note {
  meta: NoteMeta;
  Content: MDXContent;
}

type MdxModule = { default: MDXContent };

// Every .mdx note must be imported above, listed here and put on a shelf in notesShelves.ts.
// notes.test.ts counts the .mdx files, so update its count too.
const MODULES: Record<string, MdxModule> = {
  'make-your-first-beat.mdx': makeYourFirstBeat,
  'house-chords.mdx': houseChords,
  'bassline.mdx': bassline,
  'sampling-with-simpler.mdx': samplingWithSimpler,
  'arranging-loops.mdx': arrangingLoops,
  'vocals-with-effects.mdx': vocalsWithEffects,
  'mixing-and-automation.mdx': mixingAndAutomation,
  'saving-exporting-playing-live.mdx': savingExportingPlayingLive,
  'synth-basics.mdx': synthBasics,
  'audio-effects-by-job.mdx': audioEffectsByJob,
  'phrasing-and-production-order.mdx': phrasingAndProductionOrder,
  'rebuilding-a-reference-drop.mdx': rebuildingAReferenceDrop,
  'robot-vocals.mdx': robotVocals,
  'what-sound-is.mdx': whatSoundIs,
  'harmonics-and-timbre.mdx': harmonicsAndTimbre,
  'decibels-and-headroom.mdx': decibelsAndHeadroom,
  'sample-rate-and-bit-depth.mdx': sampleRateAndBitDepth,
  'audio-vs-midi.mdx': audioVsMidi,
  'mono-stereo-and-phase.mdx': monoStereoAndPhase,
  'latency-and-buffer-size.mdx': latencyAndBufferSize,
  'audio-file-formats.mdx': audioFileFormats,
  'listening-and-monitoring.mdx': listeningAndMonitoring,
  'masterbar-meters.mdx': masterbarMeters,
  'make-your-own-drums.mdx': makeYourOwnDrums,
  'sound-layering.mdx': soundLayering,
  'edm-genres.mdx': edmGenres,
  'when-you-get-suite.mdx': whenYouGetSuite,
  'signal-flow.mdx': signalFlow,
  'eq-in-depth.mdx': eqInDepth,
  'compression.mdx': compression,
  'reverb-and-delay.mdx': reverbAndDelay,
  'saturation-and-distortion.mdx': saturationAndDistortion,
  'masking-and-space.mdx': maskingAndSpace,
  'recording-basics.mdx': recordingBasics,
  'suite-packs.mdx': suitePacks,
  'levels-and-loudness.mdx': levelsAndLoudness,
  'phase-mics-and-stereo.mdx': phaseMicsAndStereo,
  'recording-sessions.mdx': recordingSessions,
  'studio-terms.mdx': studioTerms,
  'live-13.mdx': live13,
  'tension-and-drops.mdx': tensionAndDrops,
  'pads-and-atmosphere.mdx': padsAndAtmosphere,
  'speech-and-found-sound.mdx': speechAndFoundSound,
  'choosing-a-live-synth.mdx': choosingALiveSynth,
  'drift.mdx': drift,
  'analog.mdx': analog,
  'operator.mdx': operator,
  'wavetable.mdx': wavetable,
  'meld.mdx': meld,
  'collision.mdx': collision,
  'tension-strings.mdx': tensionStrings,
  'electric.mdx': electric,
  'synth-words.mdx': synthWords,
};

const rank = (id: string) => {
  const i = NOTE_ORDER.indexOf(id);
  if (i === -1) throw new Error(`The note "${id}" is not on any shelf in notesShelves.ts.`);
  return i;
};

export const NOTES: readonly Note[] = Object.entries(MODULES)
  .map(([file, mod]) => ({
    meta: parseNoteMeta((mod as Record<string, unknown>).meta, file),
    Content: mod.default,
  }))
  .sort((a, b) => rank(a.meta.id) - rank(b.meta.id));

const BY_ID = new Map(NOTES.map((n) => [n.meta.id, n]));

/** The note with this id, or undefined. */
export const noteById = (id: string): Note | undefined => BY_ID.get(id);
