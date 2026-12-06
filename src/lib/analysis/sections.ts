/**
 * @file src/lib/analysis/sections.ts
 * @author Asifur Rahman
 * @description Section estimates: per-bar energy, low end and brightness, big changes between
 * them, and a heuristic label for each part.
 *
 * These are guesses from the audio, not markers.
 */
import type { FrameFeatures } from './spectrum';

/** The labels a section can get. */
export type SectionLabel = 'Intro' | 'Build' | 'Drop' | 'Breakdown' | 'Outro';

/** Per-bar features, one entry per bar in each array. */
export interface BarFeatures {
  /** Start time of each bar in seconds. */
  start: number[];
  /** Level of each bar in dB. */
  energy: number[];
  /** Level below 150 Hz in dB. */
  low: number[];
  /** Spectral centroid in Hz. */
  bright: number[];
}

/** One labelled section, in bars. */
export interface Segment {
  /** First bar, counted from 0. */
  start: number;
  /** One past the last bar. */
  end: number;
  label: SectionLabel;
}

/** Power to dB, floored at -120 dB so silence does not give -Infinity. */
const db = (p: number): number => 10 * Math.log10(Math.max(p, 1e-12));

/**
 * Averages frame features into 4/4 bars at `bpm`, starting from `firstBeat` seconds.
 * A bar counts if at least half of it is inside the track.
 */
export function barFeatures(
  frames: FrameFeatures,
  bpm: number,
  firstBeat: number,
  duration: number,
): BarFeatures {
  const out: BarFeatures = { start: [], energy: [], low: [], bright: [] };
  if (bpm <= 0) return out;
  const barLen = (4 * 60) / bpm;
  // Start on the earliest bar line of the beat grid whose bar is at least half inside the track.
  let first = firstBeat - Math.ceil(firstBeat / barLen) * barLen;
  if (first + barLen / 2 < 0) first += barLen;
  const n = frames.power.length;
  for (let t = first; t + barLen / 2 <= duration; t += barLen) {
    // Only frames that sit wholly inside the bar, so a loud neighbour doesn't leak in.
    const i0 = Math.max(0, Math.ceil(t / frames.hop - 1e-9));
    let i1 = Math.min(n, Math.floor((t + barLen - frames.window) / frames.hop + 1e-9) + 1);
    if (i1 <= i0) i1 = Math.min(n, i0 + 1);
    if (i0 >= n) break;
    let p = 0;
    let l = 0;
    let c = 0;
    for (let i = i0; i < i1; i++) {
      p += frames.power[i]!;
      l += frames.low[i]!;
      // Weight each frame's centroid by its power, so quiet frames barely move the brightness.
      c += frames.centroid[i]! * frames.power[i]!;
    }
    const k = i1 - i0;
    out.start.push(Math.max(0, t));
    out.energy.push(db(p / k));
    out.low.push(db(l / k));
    out.bright.push(p > 0 ? c / p : 0);
  }
  return out;
}

/**
 * Scales values to 0–1 between their 5th and 95th percentiles. `minRange` stops a track
 * that barely changes from having its small wobbles blown up into big changes.
 */
function normalise(v: readonly number[], minRange: number): number[] {
  const s = [...v].sort((a, b) => a - b);
  const lo = s[Math.floor((s.length - 1) * 0.05)] ?? 0;
  const hi = s[Math.floor((s.length - 1) * 0.95)] ?? 1;
  const r = Math.max(hi - lo, minRange);
  return v.map((x) => Math.max(0, Math.min(1, (x - lo) / r)));
}

/** Mean of `v` from index `a` up to (not including) `b`; 0 for an empty range. */
const mean = (v: readonly number[], a: number, b: number): number => {
  let s = 0;
  for (let i = a; i < b; i++) s += v[i]!;
  return b > a ? s / (b - a) : 0;
};

/** Normalised per-bar curves (0–1) for drawing and for the section finder. */
export function barCurves(f: BarFeatures): { energy: number[]; low: number[]; bright: number[] } {
  return {
    // Minimum ranges: 6 dB of energy, 9 dB of low end, half an octave of brightness.
    energy: normalise(f.energy, 6),
    low: normalise(f.low, 9),
    // Brightness in octaves (log2 Hz), so a move from 1 to 2 kHz counts like 4 to 8 kHz.
    bright: normalise(
      f.bright.map((h) => Math.log2(Math.max(h, 20))),
      0.5,
    ),
  };
}

/**
 * Picks which of the four beats starts the bar. Sections change on bar lines, so the right
 * choice puts each change between two bars instead of splitting it across one: the sum of
 * squared bar-to-bar jumps in energy and low end is largest. Returns the time of that beat.
 */
export function chooseDownbeat(
  frames: FrameFeatures,
  bpm: number,
  firstBeat: number,
  duration: number,
): number {
  if (bpm <= 0) return firstBeat;
  const beat = 60 / bpm;
  let best = firstBeat;
  let bestScore = -1;
  for (let j = 0; j < 4; j++) {
    const t = firstBeat + j * beat;
    const { energy, low } = barCurves(barFeatures(frames, bpm, t, duration));
    let score = 0;
    for (let b = 1; b < energy.length; b++) {
      score += (energy[b]! - energy[b - 1]!) ** 2 + (low[b]! - low[b - 1]!) ** 2;
    }
    // Ties (a track that never changes) keep the first beat found.
    if (score > bestScore + 1e-6) {
      bestScore = score;
      best = t;
    }
  }
  return best;
}

/** How sharply the music changes at the start of each bar (0 = no change). */
export function novelty(f: BarFeatures, window = 4): number[] {
  const { energy, low, bright } = barCurves(f);
  const n = energy.length;
  const out = new Array<number>(n).fill(0);
  // Compare the mean of up to `window` bars after each bar line with the mean before it. The
  // low end counts most, since it marks drops and breakdowns best.
  for (let b = 2; b <= n - 2; b++) {
    const a0 = Math.max(0, b - window);
    const a1 = Math.min(n, b + window);
    const dE = mean(energy, b, a1) - mean(energy, a0, b);
    const dL = mean(low, b, a1) - mean(low, a0, b);
    const dB = mean(bright, b, a1) - mean(bright, a0, b);
    out[b] = Math.sqrt(dE * dE + 1.5 * dL * dL + 0.5 * dB * dB);
  }
  return out;
}

/**
 * Splits the track where the music changes most (at least 4 bars apart), then labels
 * each part. The low end is the main clue: a breakdown is a dip in the low end, a drop is
 * the low end coming back, a build is a dip that rises into a drop.
 */
export function detectSections(f: BarFeatures, threshold = 0.3): Segment[] {
  const n = f.energy.length;
  if (n === 0) return [];
  const nov = novelty(f);
  // Candidate cuts: local maxima of novelty above the threshold, not in the first 4 bars,
  // strongest first so the biggest changes win when two are too close.
  const peaks = nov
    .map((v, b) => ({ v, b }))
    .filter(
      ({ v, b }) => v >= threshold && v >= (nov[b - 1] ?? 0) && v >= (nov[b + 1] ?? 0) && b >= 4,
    )
    .sort((a, b) => b.v - a.v);
  const cuts: number[] = [];
  for (const { b } of peaks) {
    if (n - b < 4) continue;
    if (cuts.every((c) => Math.abs(c - b) >= 4)) cuts.push(b);
  }
  cuts.sort((a, b) => a - b);
  const bounds = [0, ...cuts, n];

  const { energy, low } = barCurves(f);
  const parts = bounds.slice(0, -1).map((start, i) => {
    const end = bounds[i + 1]!;
    const mid = Math.floor((start + end) / 2);
    return {
      start,
      end,
      energy: mean(energy, start, end),
      low: mean(low, start, end),
      rising: mean(energy, mid, end) - mean(energy, start, mid),
    };
  });
  const energies = parts.map((p) => p.energy).sort((a, b) => a - b);
  const medianEnergy = energies[Math.floor(energies.length / 2)] ?? 0;
  // Full: the low end is in and the energy is up. A riser can bring low rumble without the drop.
  const full = (i: number): boolean =>
    (parts[i]?.low ?? 0) >= 0.5 && (parts[i]?.energy ?? 0) >= 0.5;

  const labelled: Segment[] = parts.map((p, i) => {
    const last = parts.length - 1;
    let label: SectionLabel;
    if (parts.length === 1) label = 'Drop';
    // The first and last parts are an intro and outro unless they are as full as the part next
    // door.
    else if (i === 0)
      label =
        full(0) && p.energy >= Math.min(medianEnergy, parts[1]!.energy - 0.1) ? 'Drop' : 'Intro';
    else if (i === last)
      label =
        full(i) && p.energy >= Math.min(medianEnergy, parts[i - 1]!.energy - 0.1)
          ? 'Drop'
          : 'Outro';
    else if (full(i)) label = 'Drop';
    else label = full(i + 1) && p.rising > 0.05 ? 'Build' : 'Breakdown';
    return { start: p.start, end: p.end, label };
  });

  // Merge neighbours with the same label.
  const merged: Segment[] = [];
  for (const s of labelled) {
    const prev = merged[merged.length - 1];
    if (prev && prev.label === s.label) prev.end = s.end;
    else merged.push({ ...s });
  }
  return merged;
}
