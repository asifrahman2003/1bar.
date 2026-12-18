/**
 * @file src/content/devices/batches/effects-b.ts
 * @author Asifur Rahman
 * @description The guides for distortion, modulation, spectral, resonance and utility effects, and the modulators. Each guide is its own file in src/content/devices/;
 * list it here. Its images' crops are in src/content/devices/images/effects-b.json.
 */

import type { DeviceGuide } from '../types';
import { AMP } from '../amp';
import { AUTO_PAN_TREMOLO } from '../auto-pan-tremolo';
import { AUTO_SHIFT } from '../auto-shift';
import { CHORUS_ENSEMBLE } from '../chorus-ensemble';
import { CORPUS } from '../corpus';
import { DYNAMIC_TUBE } from '../dynamic-tube';
import { EROSION } from '../erosion';
import { LFO } from '../lfo';
import { PEDAL } from '../pedal';
import { REDUX } from '../redux';
import { RESONATORS } from '../resonators';
import { ROAR } from '../roar';
import { SATURATOR } from '../saturator';
import { SHAPER } from '../shaper';
import { SHIFTER } from '../shifter';
import { SPECTRAL_RESONATOR } from '../spectral-resonator';
import { SPECTRUM } from '../spectrum';
import { TUNER } from '../tuner';
import { UTILITY } from '../utility';
import { VINYL_DISTORTION } from '../vinyl-distortion';
import { VOCODER } from '../vocoder';
import { CABINET } from '../cabinet';
import { OVERDRIVE } from '../overdrive';
import { PHASER_FLANGER } from '../phaser-flanger';
import { SPECTRAL_TIME } from '../spectral-time';
import { EXTERNAL_AUDIO_EFFECT } from '../external-audio-effect';
import { ENVELOPE_FOLLOWER } from '../envelope-follower';

export const GUIDES: readonly DeviceGuide[] = [
  SATURATOR,
  ROAR,
  PEDAL,
  AMP,
  DYNAMIC_TUBE,
  REDUX,
  EROSION,
  VINYL_DISTORTION,
  CHORUS_ENSEMBLE,
  AUTO_PAN_TREMOLO,
  AUTO_SHIFT,
  CORPUS,
  RESONATORS,
  SPECTRAL_RESONATOR,
  SHIFTER,
  VOCODER,
  UTILITY,
  SPECTRUM,
  TUNER,
  LFO,
  SHAPER,
  CABINET,
  OVERDRIVE,
  PHASER_FLANGER,
  SPECTRAL_TIME,
  EXTERNAL_AUDIO_EFFECT,
  ENVELOPE_FOLLOWER,
];
