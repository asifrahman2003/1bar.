/**
 * @file src/lib/analysis/compare.ts
 * @author Asifur Rahman
 * @description Compares your bounce with the reference after matching loudness, band by band,
 * and turns the differences into plain rules with a Live move for each.
 */
import { isRelative, type KeyGuess } from './key';

/** What compare() needs from each track. */
export interface CompareSide {
  /** Integrated loudness in LUFS. */
  lufs: number;
  /** True peak in dBTP. */
  truePeak: number;
  /** Power per frequency-map band in dB, in FREQ_BANDS order (Sub … Air). */
  bands: readonly number[];
  /** Smoothed spectrum on a shared log grid, in dB. */
  spectrum: { freqs: readonly number[]; db: readonly number[] };
  bpm: number;
  key: Omit<KeyGuess, 'score'> | null;
}

/** Below this many dB (or LU) a difference counts as close. */
export const CLOSE_DB = 1.5;

/** Groups of frequency-map bands that the rules talk about. Indices into FREQ_BANDS. */
export const GROUPS = [
  { id: 'low', bands: [0, 1], range: '20–250 Hz' },
  { id: 'lowMids', bands: [2], range: '250–500 Hz' },
  { id: 'mids', bands: [3], range: '500 Hz–2 kHz' },
  { id: 'upperMids', bands: [4, 5], range: '2–6 kHz' },
  { id: 'air', bands: [6], range: '6–20 kHz' },
] as const;

/** One of the band groups in `GROUPS`. */
export type GroupId = (typeof GROUPS)[number]['id'];

/** One finding, as data; the page turns each kind into plain words and a Live move. */
export type Rule =
  | { kind: 'loudness'; diff: number }
  | { kind: 'band'; group: GroupId; range: string; diff: number }
  | { kind: 'rolloff'; hz: number }
  | { kind: 'truePeak'; dbtp: number }
  | { kind: 'tempo'; reference: number; bounce: number }
  | {
      kind: 'key';
      reference: Omit<KeyGuess, 'score'>;
      bounce: Omit<KeyGuess, 'score'>;
      relative: boolean;
    };

/** The result of `compare()`. */
export interface Comparison {
  /** Bounce minus reference per band, in dB, after loudness matching. */
  bandDiffs: number[];
  rules: Rule[];
}

/** Adds levels in dB as powers (not as dB), then converts back: two equal bands sum to +3 dB. */
const powerSum = (dbs: readonly number[]): number =>
  10 * Math.log10(dbs.reduce((a, d) => a + Math.pow(10, d / 10), 0));

/** True when the difference is too small to mention. */
export const isClose = (diff: number): boolean => Math.abs(diff) < CLOSE_DB;

/**
 * Where your highs start to fall away compared with the reference: the lowest frequency
 * above 4 kHz from which your loudness-matched spectrum stays at least 3 dB under the
 * reference all the way up (where the reference still has content). Null if they do not.
 */
export function rolloffEarlier(
  ref: CompareSide['spectrum'],
  bounce: CompareSide['spectrum'],
  offset: number,
): number | null {
  const refPeak = Math.max(...ref.db);
  let from: number | null = null;
  // Walk down from the top; the first bin where the bounce is no longer 3 dB under ends the run.
  for (let i = ref.freqs.length - 1; i >= 0; i--) {
    const f = ref.freqs[i]!;
    if (f < 4000) break;
    const r = ref.db[i]!;
    if (r < refPeak - 70) continue; // nothing in the reference up here either
    const d = bounce.db[i]! - offset - r;
    if (d > -3) break;
    from = f;
  }
  // Only call it a roll-off if it covers a real stretch (more than a third of an octave below
  // 16 kHz).
  return from !== null && from < 16000 / Math.pow(2, 1 / 3) ? from : null;
}

/** Compares a bounce with a reference. */
export function compare(ref: CompareSide, bounce: CompareSide): Comparison {
  const rules: Rule[] = [];
  const canMatch = Number.isFinite(ref.lufs) && Number.isFinite(bounce.lufs);
  // How much louder the bounce is. Band levels are matched by taking this off.
  const offset = canMatch ? bounce.lufs - ref.lufs : 0;
  if (canMatch) rules.push({ kind: 'loudness', diff: offset });

  const bandDiffs = ref.bands.map((r, i) => (bounce.bands[i] ?? r) - offset - r);
  for (const g of GROUPS) {
    const r = powerSum(g.bands.map((i) => ref.bands[i] ?? -200));
    const b = powerSum(g.bands.map((i) => bounce.bands[i] ?? -200));
    rules.push({ kind: 'band', group: g.id, range: g.range, diff: b - offset - r });
  }

  const hz = rolloffEarlier(ref.spectrum, bounce.spectrum, offset);
  if (hz !== null) rules.push({ kind: 'rolloff', hz });

  // -1 dBTP is the usual ceiling for streaming, so lossy encoding does not clip.
  if (bounce.truePeak > -1) rules.push({ kind: 'truePeak', dbtp: bounce.truePeak });

  if (ref.bpm > 0 && bounce.bpm > 0 && Math.abs(ref.bpm - bounce.bpm) >= 0.5) {
    rules.push({ kind: 'tempo', reference: ref.bpm, bounce: bounce.bpm });
  }
  if (
    ref.key &&
    bounce.key &&
    (ref.key.root !== bounce.key.root || ref.key.mode !== bounce.key.mode)
  ) {
    rules.push({
      kind: 'key',
      reference: ref.key,
      bounce: bounce.key,
      relative: isRelative(ref.key, bounce.key),
    });
  }
  return { bandDiffs, rules };
}
