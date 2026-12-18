/**
 * @file src/content/devices/batches/synths.ts
 * @author Asifur Rahman
 * @description The synth guides: Analog, Drift, Wavetable, Operator, Meld, Collision, Tension and
 * Electric. Each guide is its own file in src/content/devices/; list it here. Its images' crops
 * are in src/content/devices/images/synths.json.
 */

import type { DeviceGuide } from '../types';
import { ANALOG } from '../analog';
import { DRIFT } from '../drift';
import { WAVETABLE } from '../wavetable';
import { OPERATOR } from '../operator';
import { MELD } from '../meld';
import { COLLISION } from '../collision';
import { TENSION } from '../tension';
import { ELECTRIC } from '../electric';

export const GUIDES: readonly DeviceGuide[] = [
  ANALOG,
  DRIFT,
  WAVETABLE,
  OPERATOR,
  MELD,
  COLLISION,
  TENSION,
  ELECTRIC,
];
