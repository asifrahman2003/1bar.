/**
 * @file src/content/devices/index.ts
 * @author Asifur Rahman
 * @description Every device guide, and helpers to find one, group them for the Devices page and
 * read an image's crop. New guides go in a family's list in batches/ (see the authoring guide in
 * types.ts).
 */

import type { DeviceFamily, DeviceGuide, DeviceKind } from './types';
import { GUIDES as SYNTHS } from './batches/synths';
import { GUIDES as INSTRUMENTS } from './batches/instruments';
import { GUIDES as EFFECTS_A } from './batches/effects-a';
import { GUIDES as EFFECTS_B } from './batches/effects-b';
import { GUIDES as MIDI } from './batches/midi';
import SYNTH_IMAGES from './images/synths.json';
import INSTRUMENT_IMAGES from './images/instruments.json';
import EFFECT_A_IMAGES from './images/effects-a.json';
import EFFECT_B_IMAGES from './images/effects-b.json';
import MIDI_IMAGES from './images/midi.json';

export * from './types';

export const DEVICE_GUIDES: readonly DeviceGuide[] = [
  ...SYNTHS,
  ...INSTRUMENTS,
  ...EFFECTS_A,
  ...EFFECTS_B,
  ...MIDI,
];

/** The order kinds and families appear in on the Devices page, like Live's browser. */
export const KIND_ORDER: readonly DeviceKind[] = [
  'instrument',
  'audio effect',
  'MIDI effect',
  'modulator',
];
export const KIND_TITLES: Readonly<Record<DeviceKind, string>> = {
  instrument: 'Instruments',
  'audio effect': 'Audio Effects',
  'MIDI effect': 'MIDI Effects',
  modulator: 'Modulators',
};

export interface DeviceImage {
  id: string;
  src: string;
  crop: { left: number; top: number; width: number; height: number };
}

const IMAGES = [
  ...SYNTH_IMAGES,
  ...INSTRUMENT_IMAGES,
  ...EFFECT_A_IMAGES,
  ...EFFECT_B_IMAGES,
  ...MIDI_IMAGES,
] as DeviceImage[];
const imagesById = new Map(IMAGES.map((i) => [i.id, i]));

/** An image's entry in images.json. Throws for an unknown id, so a typo fails the build. */
export function deviceImage(id: string): DeviceImage {
  const img = imagesById.get(id);
  if (!img) throw new Error(`No device image "${id}" in images.json`);
  return img;
}

export function deviceGuide(slug: string): DeviceGuide | undefined {
  return DEVICE_GUIDES.find((d) => d.slug === slug);
}

/** Guides grouped by kind, then family, each list sorted by name. */
export function devicesByKind(): {
  kind: DeviceKind;
  title: string;
  families: { family: DeviceFamily; devices: DeviceGuide[] }[];
}[] {
  return KIND_ORDER.map((kind) => {
    const ofKind = DEVICE_GUIDES.filter((d) => d.kind === kind);
    const families = [...new Set(ofKind.map((d) => d.family))].map((family) => ({
      family,
      devices: ofKind
        .filter((d) => d.family === family)
        .sort((a, b) => a.name.localeCompare(b.name)),
    }));
    return { kind, title: KIND_TITLES[kind], families };
  }).filter((k) => k.families.length > 0);
}
