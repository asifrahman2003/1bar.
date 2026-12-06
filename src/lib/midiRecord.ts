/**
 * @file src/lib/midiRecord.ts
 * @author Asifur Rahman
 * @description Recording a take from a MIDI instrument, as pure functions: collect note-ons and
 * note-offs (with the sustain pedal) at positions in 16th steps, close the take to a whole number
 * of bars, and quantize it to a grid. The result is `MidiNote`s, ready for `encodeMidi`.
 *
 * Positions are fractional 16th steps from the first downbeat of the take, so a note played a
 * little early, during the count-in, has a small negative start.
 */

import type { MidiEvent } from './midiInput';
import type { MidiNote } from './midi';

/** A note as played: `end` is null while the key (or the pedal) still holds it. */
export interface TakeNote {
  pitch: number;
  velocity: number;
  start: number;
  end: number | null;
  /** The key is up but the sustain pedal is holding the note. */
  pedalled: boolean;
}

export interface TakeState {
  notes: readonly TakeNote[];
  pedal: boolean;
}

export const EMPTY_TAKE: TakeState = { notes: [], pedal: false };

/** Close notes matching `which` at `step`. */
function close(notes: readonly TakeNote[], step: number, which: (n: TakeNote) => boolean) {
  return notes.map((n) => (n.end === null && which(n) ? { ...n, end: step, pedalled: false } : n));
}

/** Add one instrument event, played at `step`, to the take. */
export function addToTake(s: TakeState, e: MidiEvent, step: number): TakeState {
  switch (e.type) {
    case 'noteon': {
      // Striking a key that is still sounding ends the old note there.
      const notes = close(s.notes, step, (n) => n.pitch === e.note);
      const note = { pitch: e.note, velocity: e.velocity, start: step, end: null, pedalled: false };
      return { ...s, notes: [...notes, note] };
    }
    case 'noteoff':
      if (s.pedal) {
        return {
          ...s,
          notes: s.notes.map((n) =>
            n.end === null && n.pitch === e.note ? { ...n, pedalled: true } : n,
          ),
        };
      }
      return { ...s, notes: close(s.notes, step, (n) => n.pitch === e.note) };
    case 'sustain':
      if (e.down) return { ...s, pedal: true };
      return { pedal: false, notes: close(s.notes, step, (n) => n.pedalled) };
    case 'allnotesoff':
      return { pedal: false, notes: close(s.notes, step, () => true) };
  }
}

/** How early a note can be and still count as on the first downbeat: half a 16th. */
export const EARLY_GRACE = 0.5;
/** The shortest note written: a 64th, so a very short tap is not lost. */
const MIN_LENGTH = 0.25;

/**
 * The finished take as MIDI notes, inside `lengthSteps`: notes still held end there, a note up
 * to `earlyGrace` steps early moves to the downbeat, and earlier notes (played during the
 * count-in) and notes after the end are left out. Without a count-in, pass Infinity: anything
 * played after Record counts, even in the moment before the first downbeat. Sorted by start,
 * then pitch.
 */
export function finishTake(
  s: TakeState,
  lengthSteps: number,
  earlyGrace = EARLY_GRACE,
): MidiNote[] {
  const out: MidiNote[] = [];
  for (const n of s.notes) {
    if (n.start < -earlyGrace || n.start >= lengthSteps) continue;
    const start = Math.max(0, n.start);
    const end = Math.min(lengthSteps, n.end ?? lengthSteps);
    out.push({
      pitch: n.pitch,
      start,
      length: Math.max(MIN_LENGTH, end - start),
      velocity: n.velocity,
    });
  }
  return out.sort((a, b) => a.start - b.start || a.pitch - b.pitch);
}

/**
 * The take so far, for the piano roll while recording: notes still held are drawn up to `now`
 * (in steps from the downbeat), the way Live grows a note as you hold it.
 */
export function previewTake(
  s: TakeState,
  now: number,
  lengthSteps: number,
  earlyGrace = EARLY_GRACE,
): MidiNote[] {
  const upTo = Math.max(0, Math.min(lengthSteps, now));
  const closed = s.notes.map((n) => (n.end === null ? { ...n, end: Math.max(n.start, upTo) } : n));
  return finishTake({ ...s, notes: closed }, lengthSteps, earlyGrace);
}

/**
 * Snap each note's start to the nearest `grid` steps (1 = 16ths, 2 = 8ths; 0 leaves it as
 * played), keeping its length, the way Live quantizes note starts. A note that would land on the
 * end of the take stays on the last grid line. Two notes of the same pitch that land together
 * become one, the longer.
 */
export function quantizeTake(
  notes: readonly MidiNote[],
  grid: number,
  lengthSteps: number,
): MidiNote[] {
  if (grid <= 0) return [...notes];
  const byKey = new Map<string, MidiNote>();
  for (const n of notes) {
    const start = Math.min(lengthSteps - grid, Math.round(n.start / grid) * grid);
    const length = Math.max(MIN_LENGTH, Math.min(n.length, lengthSteps - start));
    const key = `${n.pitch}@${start}`;
    const prev = byKey.get(key);
    if (!prev || prev.length < length) byKey.set(key, { ...n, start, length });
  }
  return [...byKey.values()].sort((a, b) => a.start - b.start || a.pitch - b.pitch);
}

/** The position of a moment in the take, in 16th steps from its first downbeat. */
export const stepAt = (time: number, downbeat: number, stepSeconds: number): number =>
  (time - downbeat) / stepSeconds;

/** File name for a take: "onebar-take-124bpm-2bars.mid". */
export const takeFileName = (bpm: number, bars: number): string =>
  `onebar-take-${Math.round(bpm)}bpm-${bars}${bars === 1 ? 'bar' : 'bars'}.mid`;
