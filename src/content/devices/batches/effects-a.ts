/**
 * @file src/content/devices/batches/effects-a.ts
 * @author Asifur Rahman
 * @description The guides for dynamics, EQ and filter, reverb and delay effects. Each guide is its own file in src/content/devices/;
 * list it here. Its images' crops are in src/content/devices/images/effects-a.json.
 */

import type { DeviceGuide } from '../types';
import { COMPRESSOR } from '../compressor';
import { GLUE_COMPRESSOR } from '../glue-compressor';
import { LIMITER } from '../limiter';
import { MULTIBAND_DYNAMICS } from '../multiband-dynamics';
import { DRUM_BUSS } from '../drum-buss';
import { REVERB } from '../reverb';
import { HYBRID_REVERB } from '../hybrid-reverb';
import { DELAY } from '../delay';
import { ECHO } from '../echo';
import { CHANNEL_EQ } from '../channel-eq';
import { AUTO_FILTER } from '../auto-filter';
import { GRAIN_DELAY } from '../grain-delay';
import { BEAT_REPEAT } from '../beat-repeat';
import { EQ_EIGHT } from '../eq-eight';
import { EQ_THREE } from '../eq-three';
import { GATE } from '../gate';
import { FILTER_DELAY } from '../filter-delay';
import { LOOPER } from '../looper';
import { ALIGN_DELAY } from '../align-delay';

export const GUIDES: readonly DeviceGuide[] = [
  COMPRESSOR,
  GLUE_COMPRESSOR,
  LIMITER,
  MULTIBAND_DYNAMICS,
  DRUM_BUSS,
  REVERB,
  HYBRID_REVERB,
  DELAY,
  ECHO,
  CHANNEL_EQ,
  AUTO_FILTER,
  GRAIN_DELAY,
  BEAT_REPEAT,
  EQ_EIGHT,
  EQ_THREE,
  GATE,
  FILTER_DELAY,
  LOOPER,
  ALIGN_DELAY,
];
