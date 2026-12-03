/**
 * A tiny Standard MIDI File (format 0) writer, so a loop, melody or beat can
 * be dragged straight into a MIDI track in Live.
 *
 * Everything is measured in 16th steps (16 per 4/4 bar), like the rest of the
 * app. Pitches are MIDI numbers; Live labels MIDI 60 as C3.
 */

import { stepHits, type ActiveLoop } from '@/theory/loop';

/** Ticks per quarter note. 96 gives 24 ticks per 16th. */
export const PPQ = 96;
export const TICKS_PER_STEP = PPQ / 4;

/**
 * Drum notes. A Drum Rack's default pads start at C1 = 36, and every row lands on one of its
 * first sixteen pads. Kick, snare, clap and the hats are the General MIDI notes; perc is GM's
 * side stick (C#1). GM puts its shaker far above the pads (82), so the shaker uses G#1 (44),
 * between the two hats.
 */
export const GM_DRUMS = { k: 36, pc: 37, s: 38, cl: 39, c: 42, sh: 44, o: 46 } as const;

export interface MidiNote {
  pitch: number;
  /** Start, in 16th steps from the top of the clip. */
  start: number;
  /** Length in 16th steps. Fractions are allowed. */
  length: number;
  /** 1–127. */
  velocity?: number;
}

export interface MidiFileOptions {
  bpm: number;
  /** Track name shown in Live. */
  name?: string;
  /** 0-based channel. Drums are conventionally channel 10, i.e. 9. */
  channel?: number;
  /**
   * Clip length in 16th steps. The end of the track is placed there (or after
   * the last note, if later), so an empty last bar still counts.
   */
  lengthSteps?: number;
}

const clamp7 = (v: number) => Math.max(0, Math.min(127, Math.round(v)));

/** MIDI variable-length quantity. */
export function vlq(value: number): number[] {
  let v = Math.max(0, Math.floor(value));
  const bytes = [v & 0x7f];
  v >>= 7;
  while (v > 0) {
    bytes.unshift((v & 0x7f) | 0x80);
    v >>= 7;
  }
  return bytes;
}

const u32 = (n: number) => [(n >>> 24) & 0xff, (n >>> 16) & 0xff, (n >>> 8) & 0xff, n & 0xff];
const ascii = (s: string) => Array.from(s, (ch) => ch.charCodeAt(0) & 0x7f);

/** Encode notes as a format-0 .mid file. */
export function encodeMidi(notes: readonly MidiNote[], opts: MidiFileOptions): Uint8Array {
  const ch = (opts.channel ?? 0) & 0x0f;
  const events: { tick: number; order: number; bytes: number[] }[] = [];
  for (const n of notes) {
    if (n.length <= 0) continue;
    const on = Math.round(n.start * TICKS_PER_STEP);
    const off = Math.max(on + 1, Math.round((n.start + n.length) * TICKS_PER_STEP));
    const pitch = clamp7(n.pitch);
    // Note-offs sort before note-ons on the same tick so repeated notes retrigger.
    events.push({ tick: on, order: 1, bytes: [0x90 | ch, pitch, clamp7(n.velocity ?? 100) || 1] });
    events.push({ tick: off, order: 0, bytes: [0x80 | ch, pitch, 0] });
  }
  events.sort((a, b) => a.tick - b.tick || a.order - b.order);

  const usPerQuarter = Math.round(60_000_000 / opts.bpm);
  const track: number[] = [];
  if (opts.name) {
    const name = ascii(opts.name);
    track.push(0, 0xff, 0x03, ...vlq(name.length), ...name);
  }
  track.push(
    0,
    0xff,
    0x51,
    0x03,
    (usPerQuarter >> 16) & 0xff,
    (usPerQuarter >> 8) & 0xff,
    usPerQuarter & 0xff,
  );
  track.push(0, 0xff, 0x58, 0x04, 4, 2, 24, 8); // 4/4
  let last = 0;
  for (const e of events) {
    track.push(...vlq(e.tick - last), ...e.bytes);
    last = e.tick;
  }
  const end = Math.round((opts.lengthSteps ?? 0) * TICKS_PER_STEP);
  track.push(...vlq(Math.max(0, end - last)), 0xff, 0x2f, 0x00);

  const header = [...ascii('MThd'), ...u32(6), 0, 0, 0, 1, (PPQ >> 8) & 0xff, PPQ & 0xff];
  return new Uint8Array([...header, ...ascii('MTrk'), ...u32(track.length), ...track]);
}

/**
 * Drums: each row lists the steps that hit, counted in 16ths from the top of a
 * loop of `loopBars` bars (0–15 for one bar, up to 63 for four). The loop is
 * played `repeats` times.
 */
export function drumNotes(
  rows: Partial<Record<keyof typeof GM_DRUMS, readonly number[]>>,
  repeats = 1,
  loopBars = 1,
): MidiNote[] {
  const out: MidiNote[] = [];
  const loopSteps = 16 * Math.max(1, loopBars);
  for (let r = 0; r < repeats; r++) {
    for (const [row, steps] of Object.entries(rows) as [
      keyof typeof GM_DRUMS,
      readonly number[],
    ][]) {
      for (const s of steps)
        out.push({ pitch: GM_DRUMS[row], start: r * loopSteps + s, length: 1, velocity: 110 });
    }
  }
  return out;
}

/** Drums from the sequencer's on/off rows (16 steps per bar, any number of bars). */
export function drumHitNotes(
  hits: Partial<Record<keyof typeof GM_DRUMS, readonly boolean[]>>,
): MidiNote[] {
  const rows: Partial<Record<keyof typeof GM_DRUMS, number[]>> = {};
  let len = 16;
  for (const [row, on] of Object.entries(hits) as [keyof typeof GM_DRUMS, readonly boolean[]][]) {
    rows[row] = on.flatMap((hit, i) => (hit ? [i] : []));
    len = Math.max(len, on.length);
  }
  return drumNotes(rows, 1, Math.ceil(len / 16));
}

export interface ChordLoopInput {
  /** The progression as MIDI chords. */
  chords: readonly (readonly number[])[];
  /** Steps within each bar where chords are struck. */
  hits: readonly number[];
  /** How long each hit is held, in steps: one length for every hit, or one per hit (same order as `hits`). */
  holdSteps: number | readonly number[];
  /** "Change chord every", in steps. */
  changeEvery: number;
  bars: number;
}

/** The chord loop as it plays in the loop builder. */
export function chordLoopNotes(input: ChordLoopInput): MidiNote[] {
  const { chords, hits, holdSteps, changeEvery, bars } = input;
  if (chords.length === 0 || changeEvery <= 0) return [];
  const out: MidiNote[] = [];
  for (let bar = 0; bar < bars; bar++) {
    for (const [i, step] of hits.entries()) {
      const abs = bar * 16 + step;
      const chord = chords[Math.floor(abs / changeEvery) % chords.length]!;
      const hold = typeof holdSteps === 'number' ? holdSteps : (holdSteps[i] ?? 1);
      const length = Math.min(hold, bars * 16 - abs);
      for (const pitch of chord) out.push({ pitch, start: abs, length, velocity: 96 });
    }
  }
  return out;
}

/**
 * The active chord loop (see theory/loop.ts) as one full pass of the
 * progression, at least one bar: the clip "Download loop .mid" makes.
 */
export function activeLoopNotes(
  chords: readonly (readonly number[])[],
  loop: Pick<ActiveLoop, 'rhythm' | 'changeEvery'>,
): { notes: MidiNote[]; bars: number } {
  const bars = Math.max(1, Math.ceil((chords.length * loop.changeEvery) / 16));
  const hits = stepHits(loop.rhythm);
  const notes = chordLoopNotes({
    chords,
    hits,
    holdSteps: hits.map((h) => loop.rhythm[h] ?? 1),
    changeEvery: loop.changeEvery,
    bars,
  });
  return { notes, bars };
}

/**
 * A melody of 16 steps per bar (any number of bars): each step is a MIDI note or
 * null for a rest. Notes last until the next one, capped at `maxHold` steps.
 */
export function melodyNotes(steps: readonly (number | null)[], maxHold = 2.2): MidiNote[] {
  const out: MidiNote[] = [];
  steps.forEach((pitch, i) => {
    if (pitch === null) return;
    let next = i + 1;
    while (next < steps.length && steps[next] === null) next++;
    // A trailing note can ring to the end of the clip.
    if (next >= steps.length) next = Math.max(16, steps.length);
    out.push({ pitch, start: i, length: Math.min(maxHold, next - i), velocity: 100 });
  });
  return out;
}

/** "1bar", "2bars" … for file names. */
export const barsTag = (bars: number): string => `${bars}${bars === 1 ? 'bar' : 'bars'}`;

/** Trigger a browser download of a .mid file. */
export function downloadMidi(bytes: Uint8Array, filename: string): void {
  const blob = new Blob([bytes as BlobPart], { type: 'audio/midi' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename.endsWith('.mid') ? filename : `${filename}.mid`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
