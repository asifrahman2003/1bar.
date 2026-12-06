/**
 * @file src/lib/midi.test.ts
 * @author Asifur Rahman
 * @description Unit tests for `midi`: variable-length quantities, the file header, tempo
 * and note events, event order, drum, chord-loop and melody notes, multi-bar clips and file
 * names.
 *
 * Some tests read the bytes back, so they check the file format, not just the note lists.
 */
import { describe, expect, it } from 'vitest';
import {
  GM_DRUMS,
  PPQ,
  TICKS_PER_STEP,
  activeLoopNotes,
  barsTag,
  chordLoopNotes,
  drumHitNotes,
  drumNotes,
  encodeMidi,
  melodyNotes,
  vlq,
} from './midi';
import { diatonicChords } from '@/theory/chords';
import { loopChordNotes, rhythmSteps } from '@/theory/loop';
import { SCALES } from '@/theory/scales';
import { voiceLead } from '@/theory/voicing';

/** Minimal parser for the files we write: returns absolute-tick channel events. */
function parse(bytes: Uint8Array) {
  const text = (o: number, n: number) => String.fromCharCode(...bytes.slice(o, o + n));
  const u32 = (o: number) =>
    ((bytes[o]! << 24) | (bytes[o + 1]! << 16) | (bytes[o + 2]! << 8) | bytes[o + 3]!) >>> 0;
  expect(text(0, 4)).toBe('MThd');
  const ppq = (bytes[12]! << 8) | bytes[13]!;
  expect(text(14, 4)).toBe('MTrk');
  const end = 22 + u32(18);
  expect(end).toBe(bytes.length);
  let i = 22;
  let tick = 0;
  let tempo = 0;
  const notes: { tick: number; status: number; pitch: number; vel: number }[] = [];
  const readVlq = () => {
    let v = 0;
    let b: number;
    do {
      b = bytes[i++]!;
      v = (v << 7) | (b & 0x7f);
    } while (b & 0x80);
    return v;
  };
  while (i < end) {
    tick += readVlq();
    const status = bytes[i++]!;
    if (status === 0xff) {
      const type = bytes[i++]!;
      const len = readVlq();
      if (type === 0x51) tempo = (bytes[i]! << 16) | (bytes[i + 1]! << 8) | bytes[i + 2]!;
      i += len;
    } else {
      notes.push({ tick, status, pitch: bytes[i]!, vel: bytes[i + 1]! });
      i += 2;
    }
  }
  return { ppq, tempo, notes };
}

describe('vlq', () => {
  it('encodes variable-length quantities', () => {
    expect(vlq(0)).toEqual([0]);
    expect(vlq(127)).toEqual([0x7f]);
    expect(vlq(128)).toEqual([0x81, 0x00]);
    expect(vlq(0x3fff)).toEqual([0xff, 0x7f]);
  });
});

describe('encodeMidi', () => {
  it('writes a valid header, tempo and note events', () => {
    const f = parse(encodeMidi([{ pitch: 60, start: 4, length: 2 }], { bpm: 120, name: 'Test' }));
    expect(f.ppq).toBe(PPQ);
    expect(f.tempo).toBe(500_000);
    expect(f.notes).toEqual([
      { tick: 4 * TICKS_PER_STEP, status: 0x90, pitch: 60, vel: 100 },
      { tick: 6 * TICKS_PER_STEP, status: 0x80, pitch: 60, vel: 0 },
    ]);
  });

  it('puts note-offs before note-ons on the same tick', () => {
    const f = parse(
      encodeMidi(
        [
          { pitch: 36, start: 0, length: 1 },
          { pitch: 36, start: 1, length: 1 },
        ],
        { bpm: 124, channel: 9 },
      ),
    );
    const at24 = f.notes.filter((n) => n.tick === TICKS_PER_STEP).map((n) => n.status);
    expect(at24).toEqual([0x89, 0x99]);
  });
});

describe('builders', () => {
  it('maps drum rows to GM notes', () => {
    const notes = drumNotes({ k: [0, 4, 8, 12], s: [4, 12] }, 2);
    expect(notes.filter((n) => n.pitch === GM_DRUMS.k)).toHaveLength(8);
    expect(notes.filter((n) => n.pitch === GM_DRUMS.s).map((n) => n.start)).toEqual([
      4, 12, 20, 28,
    ]);
  });

  it('keeps the existing drum notes and puts the new rows on free Drum Rack pads', () => {
    // Kick C1, snare D1, closed hat F#1, open hat A#1: unchanged.
    expect(GM_DRUMS).toMatchObject({ k: 36, s: 38, c: 42, o: 46 });
    // Clap D#1 (GM hand clap), perc C#1 (GM side stick), shaker G#1.
    expect(GM_DRUMS).toMatchObject({ cl: 39, pc: 37, sh: 44 });
    const pitches = Object.values(GM_DRUMS);
    expect(new Set(pitches).size).toBe(pitches.length);
    // Every row lands on one of a Drum Rack's first sixteen pads (C1 to D#2).
    for (const p of pitches) {
      expect(p).toBeGreaterThanOrEqual(36);
      expect(p).toBeLessThanOrEqual(51);
    }
  });

  it('exports clap, shaker and perc hits on their own notes', () => {
    const notes = drumNotes({ k: [0], cl: [4, 12], sh: [1, 3], pc: [7] });
    const starts = (pitch: number) => notes.filter((n) => n.pitch === pitch).map((n) => n.start);
    expect(starts(GM_DRUMS.cl)).toEqual([4, 12]);
    expect(starts(GM_DRUMS.sh)).toEqual([1, 3]);
    expect(starts(GM_DRUMS.pc)).toEqual([7]);
    expect(starts(GM_DRUMS.s)).toEqual([]);
    expect(notes).toHaveLength(6);
  });

  it('follows "change chord every" for the chord loop', () => {
    const chords = [
      [57, 60, 64],
      [53, 57, 60],
    ];
    const notes = chordLoopNotes({ chords, hits: [0, 8], holdSteps: 8, changeEvery: 16, bars: 2 });
    const roots = notes.filter((_, i) => i % 3 === 0).map((n) => [n.start, n.pitch]);
    expect(roots).toEqual([
      [0, 57],
      [8, 57],
      [16, 53],
      [24, 53],
    ]);
  });

  it('exports a custom loop: its own chords, hits and per-hit lengths', () => {
    const chords = [
      [57, 60, 64],
      [53, 57, 60],
      [55, 59, 62],
    ];
    const rhythm = Array<number>(16).fill(0);
    rhythm[0] = 3;
    rhythm[6] = 1;
    rhythm[10] = 6;
    const { notes, bars } = activeLoopNotes(chords, { rhythm, changeEvery: 8 });
    // Three chords at half a bar each: one pass is 1.5 bars, rounded up to 2.
    expect(bars).toBe(2);
    const roots = notes.filter((_, i) => i % 3 === 0).map((n) => [n.start, n.pitch, n.length]);
    expect(roots).toEqual([
      [0, 57, 3],
      [6, 57, 1],
      [10, 53, 6],
      [16, 55, 3],
      [22, 55, 1],
      [26, 57, 6],
    ]);
  });

  it('holds melody notes until the next note, capped', () => {
    const notes = melodyNotes([60, null, 62, null, null, null, 64]);
    expect(notes.map((n) => n.length)).toEqual([2, 2.2, 2.2]);
  });
});

describe('multi-bar clips', () => {
  it('writes bar-2 drum hits from 16 × 24 ticks on', () => {
    const one = (steps: number[]) => Array.from({ length: 32 }, (_, i) => steps.includes(i));
    const notes = drumHitNotes({ k: one([0, 16, 20]), s: one([28]) });
    expect(notes.filter((n) => n.pitch === GM_DRUMS.k).map((n) => n.start)).toEqual([0, 16, 20]);
    const f = parse(encodeMidi(notes, { bpm: 124, channel: 9, lengthSteps: 32 }));
    const kicks = f.notes.filter((n) => n.status === 0x99 && n.pitch === GM_DRUMS.k);
    expect(kicks.map((n) => n.tick)).toEqual([0, 16 * TICKS_PER_STEP, 20 * TICKS_PER_STEP]);
    expect(f.notes.find((n) => n.status === 0x99 && n.pitch === GM_DRUMS.s)?.tick).toBe(
      28 * TICKS_PER_STEP,
    );
  });

  it('repeats a multi-bar loop by its own length', () => {
    const notes = drumNotes({ k: [0, 20] }, 2, 2);
    expect(notes.map((n) => n.start)).toEqual([0, 20, 32, 52]);
  });

  it('ends the clip at the full length even when the last bar is empty', () => {
    const bytes = encodeMidi([{ pitch: 36, start: 0, length: 1 }], { bpm: 120, lengthSteps: 64 });
    // The end-of-track event is the last 4 bytes: delta, FF 2F 00.
    expect([...bytes.slice(-3)]).toEqual([0xff, 0x2f, 0x00]);
    const delta = bytes.slice(-6, -3);
    // 64 steps × 24 ticks = 1536; the note ends at 24, so the delta is 1512 = vlq [0x8b, 0x68].
    expect([...delta.slice(-2)]).toEqual(vlq(64 * TICKS_PER_STEP - TICKS_PER_STEP));
  });

  it('holds melody notes across the bar line in a two-bar melody', () => {
    const steps: (number | null)[] = Array(32).fill(null);
    steps[15] = 60;
    steps[16] = 62;
    steps[30] = 64;
    const notes = melodyNotes(steps);
    expect(notes.map((n) => [n.start, n.length])).toEqual([
      [15, 1],
      [16, 2.2],
      [30, 2],
    ]);
  });

  it('names files by bar count', () => {
    expect(barsTag(1)).toBe('1bar');
    expect(barsTag(2)).toBe('2bars');
  });
});

describe('smooth voicing in the loop .mid', () => {
  it('exports the voiced notes of Am–F–C–G', () => {
    const minor = SCALES.find((s) => s.name === 'Minor')!;
    const chords = diatonicChords(9, minor);
    const plain = [0, 5, 2, 6].map((d) => chords[d]!.midi);
    // One held chord per bar, so each bar's notes are one chord.
    const rhythm = rhythmSteps({ hits: [0], length: 16 });
    const pitchesByBar = (cs: number[][]) => {
      const { notes, bars } = activeLoopNotes(cs, { rhythm, changeEvery: 16 });
      expect(bars).toBe(4);
      return [0, 1, 2, 3].map((b) => notes.filter((n) => n.start === b * 16).map((n) => n.pitch));
    };
    expect(pitchesByBar(voiceLead(plain))).toEqual([
      [57, 60, 64], // A2 C3 E3
      [57, 60, 65], // A2 C3 F3
      [55, 60, 64], // G2 C3 E3
      [55, 59, 62], // G2 B2 D3
    ]);
    // Root position for comparison: F2 A2 C3, C2 E2 G2.
    expect(pitchesByBar(plain)[1]).toEqual([53, 57, 60]);
    expect(pitchesByBar(plain)[2]).toEqual([48, 52, 55]);
  });
});

describe('chord types in the loop .mid', () => {
  it('exports the chosen type: Am9 Fmaj9 Cmaj9 G9, with the 9th on top', () => {
    const minor = SCALES.find((s) => s.name === 'Minor')!;
    const rhythm = rhythmSteps({ hits: [0], length: 16 });
    const bars = (smoothVoicing: boolean) => {
      const chords = loopChordNotes([0, 5, 2, 6], 9, minor, {
        chordType: 'ninth',
        doubleRoot: false,
        smoothVoicing,
      });
      const { notes } = activeLoopNotes(chords, { rhythm, changeEvery: 16 });
      return [0, 1, 2, 3].map((b) => notes.filter((n) => n.start === b * 16).map((n) => n.pitch));
    };
    expect(bars(false)).toEqual([
      [57, 60, 64, 67, 71], // A2 C3 E3 G3 B3
      [53, 57, 60, 64, 67], // F2 A2 C3 E3 G3
      [48, 52, 55, 59, 62], // C2 E2 G2 B2 D3
      [55, 59, 62, 65, 69], // G2 B2 D3 F3 A3
    ]);
    // Voiced, each chord keeps its five notes and its 9th on top.
    const ninths = [11, 7, 2, 9]; // B, G, D, A
    bars(true).forEach((pitches, i) => {
      expect(pitches).toHaveLength(5);
      expect(Math.max(...pitches) % 12).toBe(ninths[i]);
    });
  });
});
