/**
 * @file src/audio/homePads.ts
 * @author Asifur Rahman
 * @description The 4×4 pads in the Home hero, ported from the prototype's renderVals():
 *
 * - row 1: scale notes 1, 3, 5 and the octave;
 * - row 2: four chords from the key (i VI III VII in minor, I V vi IV in major);
 * - row 3: hat, open hat, clap, rim;
 * - row 4: kick, then the bass note of the first three chords.
 *
 * Every pad is a one-shot, so nothing here claims playback.
 */
import { getAudioContext, masterBus } from './context';
import { chordStab, clap, closedHat, kick, noiseHit, openHat } from './voices';
import type { Chord } from '@/theory/chords';
import type { DrumRow } from '@/content/drumPatterns';

/** The drum sounds a pad can play. */
export type PadVoice = 'hat' | 'open' | 'clap' | 'rim' | 'kick';

/** What a pad plays: notes (a chord or one note), a drum hit, or nothing. */
export type PadSound =
  | { kind: 'notes'; midis: readonly number[]; dur: number }
  | { kind: 'drum'; voice: PadVoice }
  | { kind: 'none' };

/** One pad in the grid. */
export interface Pad {
  label: string;
  /** 0–3, top to bottom. Picks the pad colour. */
  row: number;
  sound: PadSound;
  /** The drum-machine row this pad lights up with while the beat plays. */
  lightsWith?: DrumRow;
}

/** Pad colours by row: violet notes, orange chords, blue tops, amber kick and bass. */
export const PAD_ROW_COLORS = ['#B79CF5', '#FF8A4C', '#7CC4F5', '#FFB32C'] as const;

/** Scale degrees of the chord pads. */
export const MAJOR_PAD_DEGREES = [0, 4, 5, 3] as const;
export const MINOR_PAD_DEGREES = [0, 5, 2, 6] as const;

/**
 * Builds the sixteen pads for a key.
 *
 * @param rootPc   key root as a pitch class, 0 = C
 * @param intervals the scale, in semitones above the root
 * @param names    scale note names, spelled for the key
 * @param chords   the seven diatonic chords (empty for scales that are not seven notes)
 */
export function buildPads(
  rootPc: number,
  intervals: readonly number[],
  names: readonly string[],
  chords: readonly Chord[],
): Pad[] {
  const n = intervals.length;
  const has = n === 7 && chords.length === 7;
  // A major third (4 semitones) from root to third marks a major key.
  const isMajor = has && intervals[2]! - intervals[0]! === 4;
  const degrees: readonly number[] = has
    ? isMajor
      ? MAJOR_PAD_DEGREES
      : MINOR_PAD_DEGREES
    : [0, 0, 0, 0];
  // Same register as the melody grid: MIDI 60 + root is the root in octave 3 (Live numbering).
  const noteMidi = (i: number) => 60 + rootPc + (i < n ? intervals[i]! : 12);

  const pads: Pad[] = [];
  // Degrees 1, 3, 5 and the octave (index n is one past the last scale note).
  for (const r of [0, 2, 4, n]) {
    const i = Math.min(r, n);
    pads.push({
      label: names[i % n] ?? '',
      row: 0,
      sound: { kind: 'notes', midis: [noteMidi(i)], dur: 0.45 },
    });
  }
  for (const d of degrees) {
    const c = has ? chords[d] : undefined;
    pads.push({
      label: c ? c.name : (names[0] ?? ''),
      row: 1,
      // The prototype leaves these silent when the scale has no chords.
      sound: c ? { kind: 'notes', midis: c.midi, dur: 0.9 } : { kind: 'none' },
    });
  }
  pads.push({ label: 'Hat', row: 2, sound: { kind: 'drum', voice: 'hat' }, lightsWith: 'c' });
  pads.push({ label: 'Open hat', row: 2, sound: { kind: 'drum', voice: 'open' }, lightsWith: 'o' });
  pads.push({ label: 'Clap', row: 2, sound: { kind: 'drum', voice: 'clap' }, lightsWith: 'cl' });
  pads.push({ label: 'Rim', row: 2, sound: { kind: 'drum', voice: 'rim' } });
  pads.push({ label: 'Kick', row: 3, sound: { kind: 'drum', voice: 'kick' }, lightsWith: 'k' });
  for (const d of degrees.slice(0, 3)) {
    const c = has ? chords[d] : undefined;
    // An octave below the chord's root.
    const midi = (c ? c.midi[0]! : 48 + rootPc) - 12;
    pads.push({
      label: `Bass ${c ? c.root : (names[0] ?? '')}`,
      row: 3,
      sound: { kind: 'notes', midis: [midi], dur: 0.5 },
    });
  }
  return pads;
}

/** Plays one pad now. Call from a user gesture. */
export function playPad(pad: Pad): void {
  const ac = getAudioContext();
  if (!ac) return;
  const out = masterBus(ac);
  const t = ac.currentTime + 0.01;
  const s = pad.sound;
  if (s.kind === 'notes') chordStab(ac, t + 0.02, s.midis, s.dur, 0.9, out);
  else if (s.kind === 'drum') {
    if (s.voice === 'kick') kick(ac, t, 1, out);
    else if (s.voice === 'hat') closedHat(ac, t, 1, out);
    else if (s.voice === 'open') openHat(ac, t, 1, out);
    else if (s.voice === 'clap') clap(ac, t, 1, out);
    // Rim: a very short, bright band of noise.
    else noiseHit(ac, t, 'bandpass', 3200, 0.04, 0.6, out);
  }
}
