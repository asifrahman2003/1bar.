/**
 * @file src/content/devices/batches/instruments.ts
 * @author Asifur Rahman
 * @description The guides for the other instruments: Bass, Poli, Simpler, Sampler, Drum Sampler, Impulse, the Drum Synths, Granulator III, Emit, Tree Tone and Vector FM. Each guide is its own file in src/content/devices/;
 * list it here. Its images' crops are in src/content/devices/images/instruments.json.
 */

import type { DeviceGuide } from '../types';
import { BASS } from '../bass';
import { DRUM_SAMPLER } from '../drum-sampler';
import { DS_CYMBAL } from '../ds-cymbal';
import { DS_FM } from '../ds-fm';
import { DS_HH } from '../ds-hh';
import { EMIT } from '../emit';
import { GRANULATOR_III } from '../granulator-iii';
import { IMPULSE } from '../impulse';
import { POLI } from '../poli';
import { SAMPLER } from '../sampler';
import { SIMPLER } from '../simpler';
import { TREE_TONE } from '../tree-tone';
import { VECTOR_FM } from '../vector-fm';
import { DS_KICK } from '../ds-kick';
import { DS_SNARE } from '../ds-snare';
import { DS_CLAP } from '../ds-clap';
import { DS_TOM } from '../ds-tom';
import { DS_CLANG } from '../ds-clang';
import { EXTERNAL_INSTRUMENT } from '../external-instrument';

export const GUIDES: readonly DeviceGuide[] = [
  BASS,
  POLI,
  SIMPLER,
  SAMPLER,
  DRUM_SAMPLER,
  IMPULSE,
  DS_HH,
  DS_FM,
  DS_CYMBAL,
  GRANULATOR_III,
  EMIT,
  TREE_TONE,
  VECTOR_FM,
  DS_KICK,
  DS_SNARE,
  DS_CLAP,
  DS_TOM,
  DS_CLANG,
  EXTERNAL_INSTRUMENT,
];
