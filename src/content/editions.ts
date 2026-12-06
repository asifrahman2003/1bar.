/**
 * @file src/content/editions.ts
 * @author Asifur Rahman
 * @description Which Live 12 devices need Live Suite, and what to use in Live Standard instead.
 *
 * Source: Ableton's edition comparison. It now shows Live 13, but Ableton only ever moves
 * devices down from Suite into Standard, never up, so everything Suite-only in Live 13 was
 * Suite-only in Live 12 too.
 *
 * Not listed on purpose: LFO, Envelope Follower and Shaper. They are Max for Live devices
 * made by Ableton, and sources disagree on whether Live 12 Standard includes them, so the
 * site does not call them Suite-only. Copy that mentions them gives a fallback instead.
 */

export interface SuiteOnly {
  /** Device name exactly as Live shows it. */
  name: string;
  /** What to use in Live Standard instead. */
  standard: string;
}

export const SUITE_ONLY: readonly SuiteOnly[] = [
  {
    name: 'Operator',
    standard: 'Drift or Analog for basses and bells; a free FM synth such as Surge XT',
  },
  { name: 'Wavetable', standard: 'Drift or Analog; a free wavetable synth such as Vital' },
  { name: 'Sampler', standard: 'Simpler, or a Drum Rack with one sample per pad' },
  { name: 'Meld', standard: 'Drift, Analog or Collision' },
  { name: 'Granulator III', standard: 'Simpler in Texture warp mode' },
  { name: 'Roar', standard: 'Saturator, Overdrive or Redux' },
  { name: 'Hybrid Reverb', standard: 'Reverb' },
  { name: 'Echo', standard: 'Delay or Filter Delay' },
  { name: 'Pedal', standard: 'Overdrive or Saturator' },
  { name: 'Spectral Resonator', standard: 'Resonators or Corpus' },
  { name: 'Spectral Time', standard: 'Delay or Grain Delay' },
];

export const SUITE_NOTE =
  'Devices marked SUITE come with Live Suite only. Hover the tag for a Live Standard alternative, or see the cards below, which name one for each Suite instrument.';

const BY_NAME = new Map(SUITE_ONLY.map((d) => [d.name, d]));

export function suiteOnly(name: string): SuiteOnly | undefined {
  return BY_NAME.get(name);
}

// Longest names first, so "Spectral Time" wins over a shorter overlap.
const PATTERN = new RegExp(
  `\\b(${[...BY_NAME.keys()]
    .sort((a, b) => b.length - a.length)
    .map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .join('|')})\\b`,
  'g',
);

export type EditionPart = string | SuiteOnly;

/** Splits text so each Suite-only device name can be tagged. "LFO" only matches as a whole word. */
export function splitBySuiteDevices(text: string): EditionPart[] {
  const out: EditionPart[] = [];
  let last = 0;
  for (const m of text.matchAll(PATTERN)) {
    const device = BY_NAME.get(m[0]);
    if (!device || m.index === undefined) continue;
    if (m.index > last) out.push(text.slice(last, m.index));
    out.push(device);
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}
