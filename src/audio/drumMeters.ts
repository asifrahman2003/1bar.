/**
 * @file src/audio/drumMeters.ts
 * @author Asifur Rahman
 * @description Meter data for the drum mixer: the engine notes each hit, and the mixer reads the
 * current level of every strip.
 *
 * The engine notes each hit with its AudioContext time and strip level. The
 * mixer's single rAF loop asks for the levels at the current audio time and
 * writes them to refs, so React never re-renders per frame.
 */

import { DRUM_ROW_IDS, type DrumRow } from '@/content/drumPatterns';

/** A mixer strip: one per drum row, plus 'ch' for Chords. */
export type MeterId = DrumRow | 'ch';
const METER_IDS: readonly MeterId[] = [...DRUM_ROW_IDS, 'ch'];

/** One sound on one strip, as the meters see it. */
export interface MeterHit {
  /** AudioContext time the sound starts. */
  at: number;
  /** Strip level after mute and solo, 0–1. */
  gain: number;
  /** Seconds for the meter to fall back to rest. */
  len: number;
}

/** How long a short drum hit keeps the meter up. */
export const HIT_DECAY = 0.26;
/** Hits older than this are dropped. */
const KEEP = 2;

const emptyHits = () =>
  Object.fromEntries(METER_IDS.map((id) => [id, [] as MeterHit[]])) as Record<MeterId, MeterHit[]>;
const hits = emptyHits();
let clock: (() => number) | null = null;

/** Set the clock the meters read (the engine passes `() => ac.currentTime`). */
export function setMeterClock(fn: (() => number) | null): void {
  clock = fn;
}

/** The current audio time, or null before any sound has played. */
export const meterNow = (): number | null => (clock ? clock() : null);

/** Note a sound for strip `id`. Silent hits are ignored. */
export function noteMeterHit(id: MeterId, at: number, gain: number, len = HIT_DECAY): void {
  if (gain <= 0) return;
  const list = hits[id];
  list.push({ at, gain, len: Math.max(0.05, len) });
  // Prune old hits as we go, so the lists stay short without a separate timer.
  const cutoff = at - KEEP;
  while (list.length && list[0]!.at + list[0]!.len < cutoff) list.shift();
}

/** Forget every hit, so the meters fall when playback stops. */
export function clearMeterHits(): void {
  for (const id of METER_IDS) hits[id] = [];
}

/**
 * Level of one hit at time `now`: full at the start, falling linearly to 0
 * after `len` seconds. Hits scheduled in the future do not show yet.
 */
export function hitLevel(hit: MeterHit, now: number): number {
  const age = now - hit.at;
  if (age < 0 || age >= hit.len) return 0;
  return hit.gain * (1 - age / hit.len);
}

/** Loudest current level among `list` at time `now`. */
export function peakLevel(list: readonly MeterHit[], now: number): number {
  let peak = 0;
  for (const h of list) peak = Math.max(peak, hitLevel(h, now));
  return peak;
}

/** Current level for each strip, plus Main (the loudest strip times the Main gain). */
export function meterLevels(now: number, main: number): Record<MeterId | 'm', number> {
  const out = { m: 0 } as Record<MeterId | 'm', number>;
  let loudest = 0;
  for (const id of METER_IDS) {
    out[id] = peakLevel(hits[id], now);
    loudest = Math.max(loudest, out[id]);
  }
  out.m = loudest * main;
  return out;
}

/** Meter height as a 0–1 scale: a thin line at rest, 20–100% while a sound plays. */
export const meterScale = (level: number): number =>
  level > 0.001 ? Math.min(1, 0.2 + 0.8 * level) : 0.03;
