/**
 * @file src/content/devices/batches/midi.ts
 * @author Asifur Rahman
 * @description The guides for the MIDI effects. Each guide is its own file in src/content/devices/;
 * list it here. Its images' crops are in src/content/devices/images/midi.json.
 */

import type { DeviceGuide } from '../types';
import { ARPEGGIATOR } from '../arpeggiator';
import { CC_CONTROL } from '../cc-control';
import { CHORD } from '../chord';
import { ENVELOPE_MIDI } from '../envelope-midi';
import { EXPRESSION_CONTROL } from '../expression-control';
import { MIDI_MONITOR } from '../midi-monitor';
import { MPE_CONTROL } from '../mpe-control';
import { NOTE_ECHO } from '../note-echo';
import { NOTE_LENGTH } from '../note-length';
import { PITCH } from '../pitch';
import { RANDOM } from '../random';
import { SCALE } from '../scale';
import { SHAPER_MIDI } from '../shaper-midi';
import { VELOCITY } from '../velocity';

export const GUIDES: readonly DeviceGuide[] = [
  ARPEGGIATOR,
  CC_CONTROL,
  CHORD,
  ENVELOPE_MIDI,
  EXPRESSION_CONTROL,
  MIDI_MONITOR,
  MPE_CONTROL,
  NOTE_ECHO,
  NOTE_LENGTH,
  PITCH,
  RANDOM,
  SCALE,
  SHAPER_MIDI,
  VELOCITY,
];
