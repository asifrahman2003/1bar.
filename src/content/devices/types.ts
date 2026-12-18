/**
 * @file src/content/devices/types.ts
 * @author Asifur Rahman
 * @description Types for the device guides: one guide per Live device, built from the owner's own
 * screenshot of the device in Live 12 with numbered hotspots on it, and short text checked against
 * Ableton's Live 12 Reference Manual. This header is also the authoring guide.
 *
 * Adding a device:
 *  1. Screenshot: the owner's PNGs live in reference/notes-source/live-devices/ (git-ignored).
 *     Add one entry per image to your family's file in src/content/devices/images/: `id` ("<slug>/<view>"), `src`
 *     (the PNG's file name) and `crop` in that PNG's pixels. Crop to the device's own frame only:
 *     never include the browser, track names, file paths or anything else on the owner's screen.
 *     Then run `npm run devices:images`; it writes public/devices/<slug>/<view>.webp and the
 *     size the page needs.
 *  2. Facts: read the device's section in reference/notes-source/live12-manual-en.txt (chapter 30
 *     audio effects, 31 MIDI effects, 32 instruments; search for the device name). Write in the
 *     site's own words: plain, short, second person. Never copy the manual's sentences.
 *  3. Write src/content/devices/<slug>.ts exporting one `DeviceGuide`, add it to GUIDES in your
 *     family's file in src/content/devices/batches/, and run `npx vitest run src/content/devices`.
 *
 * Hotspots: x, y, w and h are in the ORIGINAL screenshot's pixels (as you read them off the PNG),
 * not the crop's; the page subtracts the crop. Give every section and every control the manual
 * describes a hotspot. A hotspot on a
 * section (a box round several controls) uses `kind: 'section'`; its controls get their own.
 * `name` is the label exactly as Live prints it on the device.
 *
 * Text limits (the content test enforces them): `does` and `start` up to 20 words, `what` up to
 * 30, each guide line up to 25, each "Try this" up to 30. Sentences end with a full stop.
 */

import type { RefTableData } from '@/components/v3/RefTable';

export type DeviceKind = 'instrument' | 'audio effect' | 'MIDI effect' | 'modulator';

/** The sub-group a device sits in on the Devices page, like the folders in Live's browser. */
export type DeviceFamily =
  | 'Synths'
  | 'Samplers and drums'
  | 'Physical models'
  | 'Dynamics'
  | 'EQ and filters'
  | 'Reverb and delay'
  | 'Distortion and colour'
  | 'Modulation and space'
  | 'Pitch, spectral and resonance'
  | 'Utility and analysis'
  | 'Notes and chords'
  | 'Rhythm and sequencing'
  | 'Expression and control'
  | 'Modulators';

export interface Hotspot {
  /** Unique inside its image. */
  id: string;
  /** Left, top, width and height in the original screenshot's pixels. */
  x: number;
  y: number;
  w: number;
  h: number;
  /** The label as Live shows it on the device. */
  name: string;
  /** What it does to the sound, in one line. */
  does: string;
  /** A good place to start, or the useful range, in one line. */
  start?: string;
  kind?: 'section' | 'control';
}

export interface GuideImage {
  /** The id in images/<family>.json: "<slug>/<view>". */
  id: string;
  /** The tab label when a device has several views ("Osc 1", "Matrix"); "Device" for one. */
  label: string;
  /** Read by screen readers instead of the image, so say what the view shows. */
  alt: string;
  /**
   * Where the picture comes from when it is not the owner's own screenshot: 'manual' for a figure
   * from Ableton's Live 12 Reference Manual, credited under the picture.
   */
  source?: 'manual';
  hotspots: readonly Hotspot[];
}

export interface DeviceGuide {
  /** URL-safe: /devices/<slug>. */
  slug: string;
  /** The device's name as Live shows it. */
  name: string;
  kind: DeviceKind;
  family: DeviceFamily;
  /** Which Live editions include it. */
  edition: 'Intro' | 'Standard' | 'Suite';
  /** For Suite-only devices: what does the job in Live Standard. */
  standardAlternative?: string;
  /** What it is and the job it does, in one or two sentences. */
  what: string;
  images: readonly GuideImage[];
  guide: {
    useFor: string;
    goodOn: readonly string[];
    startHere: readonly string[];
    watchOut: string;
    pairsWith?: readonly string[];
  };
  /** Concrete things to do in Live, each with what you should hear. */
  tryThis: readonly string[];
  /**
   * Every mode or chooser the manual lists, one table per menu (see RefTableData): `where` says
   * where the menu is on the device, long menus are split into labelled groups, variants go in
   * `variants` ("Sine · Triangle"), the knob names in each line are wrapped in **double
   * asterisks**, and scale-aware options carry the tag 'Scale aware'.
   */
  menus?: readonly RefTableData[];
  mistakes?: readonly string[];
  /** The note on this site that covers it, by note id. */
  note?: string;
  /** The device's section in Ableton's online manual. */
  manualUrl: string;
  /** The manual's section number, e.g. "32.1". */
  manualSection: string;
}
