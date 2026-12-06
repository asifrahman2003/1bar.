/**
 * @file src/lib/analysis/key.ts
 * @author Asifur Rahman
 * @description Key estimation: a chromagram (energy per pitch class, A4 = 440 Hz) summed over
 * the track, correlated with the Krumhansl–Kessler major and minor profiles in all 24 keys.
 *
 * "A4 = 440 Hz" is the scientific name for MIDI 69; Live labels the same note A3.
 */
import { ROOT_NAMES, scaleNoteNames } from '@/theory/notes';
import { SCALES } from '@/theory/scales';

/** The two modes the profiles cover. */
export type KeyMode = 'major' | 'minor';

/** One candidate key and how well it fits. */
export interface KeyGuess {
  /** Tonic pitch class, 0 = C. */
  root: number;
  mode: KeyMode;
  /** Pearson correlation with the key profile, −1 to 1. */
  score: number;
}

/** Krumhansl & Kessler (1982) probe-tone ratings, tonic first. */
export const MAJOR_PROFILE = [
  6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88,
] as const;
export const MINOR_PROFILE = [
  6.33, 2.68, 3.52, 5.38, 2.6, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17,
] as const;

/** Only peaks between these frequencies (Hz) count: below is mostly kick, above mostly noise. */
const CHROMA_LO = 50;
const CHROMA_HI = 5000;

/**
 * Adds one frame's power spectrum to a 12-bin chroma (index 0 = C). Only spectral peaks
 * count, placed by parabolic interpolation, so drums and noise add little. Each peak's
 * magnitude goes to its nearest pitch class, less the further it is from the note.
 */
export function addChroma(chroma: Float64Array, power: Float64Array, binHz: number): void {
  // Leave room for the neighbour bins the peak test and interpolation read.
  const lo = Math.max(2, Math.ceil(CHROMA_LO / binHz));
  const hi = Math.min(power.length - 2, Math.floor(CHROMA_HI / binHz));
  let max = 0;
  for (let k = lo; k <= hi; k++) max = Math.max(max, power[k]!);
  if (max <= 0) return;
  const floor = max * 1e-4; // peaks within 40 dB of the loudest
  for (let k = lo; k <= hi; k++) {
    const p = power[k]!;
    if (p < floor || p <= power[k - 1]! || p < power[k + 1]!) continue;
    // Parabolic interpolation on log power gives the true peak frequency.
    const a = Math.log(power[k - 1]! + 1e-30);
    const b = Math.log(p);
    const c = Math.log(power[k + 1]! + 1e-30);
    const den = a - 2 * b + c;
    // Offset of the parabola's vertex from bin k, in bins (−0.5 to 0.5). With no downward
    // curvature (den ≥ 0) there is no vertex to find, so the peak stays at k.
    const delta = den < 0 ? (0.5 * (a - c)) / den : 0;
    const f = (k + delta) * binHz;
    // Fractional MIDI note: 69 is 440 Hz, 12 semitones per doubling.
    const midi = 69 + 12 * Math.log2(f / 440);
    const near = Math.round(midi);
    const weight = 1 - 2 * Math.abs(midi - near); // 1 on the note, 0 a quarter-tone away
    if (weight <= 0) continue;
    const pcIdx = ((near % 12) + 12) % 12;
    // Magnitude (√power), so a few very loud partials do not swamp the rest.
    chroma[pcIdx] = chroma[pcIdx]! + Math.sqrt(p) * weight;
  }
}

/** Pearson correlation of two equal-length lists: −1 to 1, or 0 when either is flat. */
function pearson(x: readonly number[], y: readonly number[]): number {
  const n = x.length;
  const mx = x.reduce((a, v) => a + v, 0) / n;
  const my = y.reduce((a, v) => a + v, 0) / n;
  let sxy = 0;
  let sxx = 0;
  let syy = 0;
  for (let i = 0; i < n; i++) {
    const dx = x[i]! - mx;
    const dy = y[i]! - my;
    sxy += dx * dy;
    sxx += dx * dx;
    syy += dy * dy;
  }
  return sxx > 0 && syy > 0 ? sxy / Math.sqrt(sxx * syy) : 0;
}

/** All 24 keys ranked by how well the chroma fits each profile, best first. */
export function estimateKey(chroma: ArrayLike<number>): KeyGuess[] {
  const c = Array.from({ length: 12 }, (_, i) => chroma[i] ?? 0);
  const out: KeyGuess[] = [];
  for (let root = 0; root < 12; root++) {
    // Rotate so the candidate tonic comes first.
    const rotated = c.map((_, i) => c[(i + root) % 12]!);
    out.push({ root, mode: 'major', score: pearson(rotated, MAJOR_PROFILE) });
    out.push({ root, mode: 'minor', score: pearson(rotated, MINOR_PROFILE) });
  }
  return out.sort((a, b) => b.score - a.score);
}

/** True when two keys share the same notes (A minor and C major). */
export const isRelative = (a: Omit<KeyGuess, 'score'>, b: Omit<KeyGuess, 'score'>): boolean =>
  a.mode !== b.mode &&
  // The relative major sits three semitones above the minor tonic.
  (a.mode === 'minor' ? (a.root + 3) % 12 === b.root : (b.root + 3) % 12 === a.root);

/** A rough confidence from the gap between the best and the next key. */
export function keyConfidence(guesses: readonly KeyGuess[]): 'High' | 'Medium' | 'Low' {
  const a = guesses[0]?.score ?? 0;
  const b = guesses[1]?.score ?? 0;
  if (a > 0.75 && a - b > 0.08) return 'High';
  if (a > 0.55) return 'Medium';
  return 'Low';
}

/** "A minor", "E♭ major": the tonic spelled for the key, as the Chords page spells it. */
export function keyName(k: Omit<KeyGuess, 'score'>): string {
  const scale = SCALES.find((s) => s.name === (k.mode === 'major' ? 'Major' : 'Minor'));
  const tonic = scale ? scaleNoteNames(k.root, scale.intervals)[0] : undefined;
  return `${tonic ?? ROOT_NAMES[k.root]} ${k.mode}`;
}

/** The index into SCALES for Live's Major or Minor scale. */
export const scaleIndexFor = (mode: KeyMode): number =>
  SCALES.findIndex((s) => s.name === (mode === 'major' ? 'Major' : 'Minor'));
