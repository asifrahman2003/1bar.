/**
 * @file src/theory/voicing.test.ts
 * @author Asifur Rahman
 * @description Unit tests for `theory/voicing.ts`: voice leading through common progressions, the
 * voicing helpers, and `loopChordNotes` with smooth voicing on and off.
 */

import { describe, expect, it } from 'vitest';
import { diatonicChords, type ChordOptions } from './chords';
import { loopChordNotes } from './loop';
import { midiLabel, pc, scaleNoteNames } from './notes';
import { SCALES } from './scales';
import {
  VOICING_WINDOW,
  heldNotes,
  movement,
  rootPositionInWindow,
  voiceLead,
  voicingCandidates,
} from './voicing';

const scale = (name: string) => SCALES.find((s) => s.name === name)!;
const A = 9;
const C = 0;

/** Root-position chords for scale degrees, as the chord cards build them. */
function chordsFor(root: number, name: string, degrees: number[], opts: ChordOptions = {}) {
  const chords = diatonicChords(root, scale(name), opts);
  return degrees.map((d) => chords[d]!.midi);
}

/** "A2 C3 E3" in Live's numbering, spelled for the key. */
function labels(root: number, name: string, chord: readonly number[]) {
  const iv = scale(name).intervals;
  const names = scaleNoteNames(root, iv);
  const pcs = iv.map((i) => pc(root + i));
  return chord.map((m) => midiLabel(m, names[pcs.indexOf(pc(m))]!)).join(' ');
}

const voiced = (root: number, name: string, degrees: number[], opts: ChordOptions = {}) =>
  voiceLead(chordsFor(root, name, degrees, opts)).map((c) => labels(root, name, c));

const pcSet = (c: readonly number[]) => [...new Set(c.map(pc))].sort((a, b) => a - b);

describe('voiceLead', () => {
  it('voices Am–F–C–G in A minor with the smallest moves', () => {
    expect(voiced(A, 'Minor', [0, 5, 2, 6])).toEqual([
      'A2 C3 E3',
      'A2 C3 F3',
      'G2 C3 E3',
      'G2 B2 D3',
    ]);
  });

  it('keeps the House stack at four notes, framed in an octave', () => {
    expect(voiced(A, 'Minor', [0, 5, 2, 6], { doubleRoot: true })).toEqual([
      'A2 C3 E3 A3',
      'A2 C3 F3 A3',
      'G2 C3 E3 G3',
      'G2 B2 D3 G3',
    ]);
  });

  it('voices C–G–Am–F in C major, starting on C3', () => {
    expect(voiced(C, 'Major', [0, 4, 5, 3])).toEqual([
      'C3 E3 G3',
      'B2 D3 G3',
      'C3 E3 A3',
      'C3 F3 A3',
    ]);
  });

  it('voice-leads 7th chords with small moves: Am7–Dm7–G7–Cmaj7', () => {
    const src = chordsFor(A, 'Minor', [0, 3, 6, 2], { type: 'seventh' });
    const out = voiceLead(src);
    expect(out.map((c) => labels(A, 'Minor', c))).toEqual([
      'A2 C3 E3 G3',
      'A2 C3 D3 F3',
      'G2 B2 D3 F3',
      'G2 B2 C3 E3',
    ]);
    for (let i = 1; i < out.length; i++) {
      // No more than a few semitones in total, against 15+ for root position.
      expect(movement(out[i - 1]!, out[i]!)).toBeLessThanOrEqual(5);
      expect(movement(out[i - 1]!, out[i]!)).toBeLessThan(movement(src[i - 1]!, src[i]!));
    }
  });

  it('holds common tones', () => {
    const [am, f, c, g] = voiceLead(chordsFor(A, 'Minor', [0, 5, 2, 6]));
    expect(heldNotes(am!, f!)).toEqual([57, 60]); // A2 C3
    expect(heldNotes(f!, c!)).toEqual([60]); // C3
    expect(heldNotes(c!, g!)).toEqual([55]); // G2
  });

  it('keeps each chord’s notes and note count', () => {
    for (const opts of [
      {},
      { doubleRoot: true },
      { type: 'seventh' },
      { type: 'seventh', doubleRoot: true },
    ] satisfies ChordOptions[]) {
      const src = chordsFor(A, 'Minor', [0, 3, 6, 2, 5, 4, 1, 0], opts);
      voiceLead(src).forEach((v, i) => {
        expect(pcSet(v)).toEqual(pcSet(src[i]!));
        expect(v).toHaveLength(src[i]!.length);
      });
    }
  });

  it('never leaves the window', () => {
    const w = VOICING_WINDOW;
    for (const [root, name] of [
      [A, 'Minor'],
      [C, 'Major'],
      [6, 'Dorian'],
      [3, 'Harmonic Minor'],
    ] as const) {
      for (const opts of [
        {},
        { doubleRoot: true },
        { type: 'seventh', doubleRoot: true },
      ] satisfies ChordOptions[]) {
        for (const v of voiceLead(chordsFor(root, name, [0, 1, 2, 3, 4, 5, 6, 4, 0], opts))) {
          expect(v[0]!).toBeGreaterThanOrEqual(w.lowMin);
          expect(v[0]!).toBeLessThanOrEqual(w.lowMax);
          expect(v[v.length - 1]!).toBeLessThanOrEqual(w.topMax);
        }
      }
    }
  });

  it('does not drift over a long loop', () => {
    const loop = [0, 5, 2, 6, 0, 5, 2, 6];
    const out = voiceLead(chordsFor(A, 'Minor', loop));
    // The second pass is voiced exactly like the first.
    expect(out.slice(4)).toEqual(out.slice(0, 4));
    // A chain of rising fourths would climb in root position; here it stays put.
    const climb = voiceLead(chordsFor(C, 'Major', [0, 3, 6, 2, 5, 1, 4, 0]));
    for (const v of climb) {
      expect(v[0]!).toBeGreaterThanOrEqual(VOICING_WINDOW.lowMin);
      expect(v[0]!).toBeLessThanOrEqual(VOICING_WINDOW.lowMax);
    }
    expect(Math.abs(climb[7]![0]! - climb[0]![0]!)).toBeLessThanOrEqual(5);
  });

  it('keeps the 9th on top of add9 and 9th chords, with and without the House stack', () => {
    for (const opts of [
      { type: 'add9' },
      { type: 'ninth' },
      { type: 'add9', doubleRoot: true },
      { type: 'ninth', doubleRoot: true },
    ] satisfies ChordOptions[]) {
      for (const [root, name] of [
        [A, 'Minor'],
        [C, 'Major'],
      ] as const) {
        const src = chordsFor(root, name, [0, 5, 2, 6, 3, 4, 1, 0], opts);
        voiceLead(src).forEach((v, i) => {
          const chord = src[i]!;
          expect(pcSet(v)).toEqual(pcSet(chord));
          expect(v).toHaveLength(chord.length);
          expect(v).toEqual([...v].sort((a, b) => a - b));
          // A chord with a 9th (more than an octave above its root) keeps the 9th on top.
          if (chord.at(-1)! - chord[0]! > 12) expect(pc(v.at(-1)!)).toBe(pc(chord.at(-1)!));
          expect(v[0]!).toBeGreaterThanOrEqual(VOICING_WINDOW.lowMin);
          expect(v.at(-1)!).toBeLessThanOrEqual(VOICING_WINDOW.topMax);
        });
      }
    }
  });

  it('voice-leads Am9–Fmaj9–Cmaj9–G9 with no more movement than root position', () => {
    const src = chordsFor(A, 'Minor', [0, 5, 2, 6], { type: 'ninth' });
    const out = voiceLead(src);
    let voiced = 0;
    let plain = 0;
    for (let i = 1; i < out.length; i++) {
      expect(movement(out[i - 1]!, out[i]!)).toBeLessThanOrEqual(movement(src[i - 1]!, src[i]!));
      voiced += movement(out[i - 1]!, out[i]!);
      plain += movement(src[i - 1]!, src[i]!);
    }
    expect(voiced).toBeLessThan(plain);
  });

  it('does not put the 9th a step above the root without the House stack', () => {
    // F(add9) after Am(add9): A2 C3 F3 G3 would move least, but crams G against F.
    const [, f] = voiceLead(chordsFor(A, 'Minor', [0, 5], { type: 'add9' }));
    expect(labels(A, 'Minor', f!)).toBe('F2 A2 C3 G3');
  });

  it('is deterministic', () => {
    const src = chordsFor(A, 'Minor', [0, 3, 6, 2], { type: 'seventh', doubleRoot: true });
    expect(voiceLead(src)).toEqual(voiceLead(src));
  });

  it('handles an empty progression', () => {
    expect(voiceLead([])).toEqual([]);
  });
});

describe('helpers', () => {
  it('puts the first chord in root position near the middle of the window', () => {
    expect(rootPositionInWindow([57, 60, 64])).toEqual([57, 60, 64]); // A2 stays
    expect(rootPositionInWindow([48, 52, 55])).toEqual([60, 64, 67]); // C2 moves to C3
  });

  it('lists every inversion in the window, lowest first', () => {
    const f = voicingCandidates([53, 57, 60]);
    expect(f).toContainEqual([53, 57, 60]); // F2 A2 C3
    expect(f).toContainEqual([57, 60, 65]); // A2 C3 F3
    expect(f).toContainEqual([60, 65, 69]); // C3 F3 A3
    expect(f.map((v) => v[0])).toEqual([...f.map((v) => v[0])].sort((a, b) => a! - b!));
  });

  it('measures movement note by note after sorting', () => {
    expect(movement([57, 60, 64], [57, 60, 65])).toBe(1);
    expect(movement([57, 60, 64], [53, 57, 60])).toBe(11);
  });
});

describe('loopChordNotes', () => {
  const minor = scale('Minor');
  it('voices the loop when smooth voicing is on, root position when off', () => {
    const opts = { chordType: 'triad', doubleRoot: false } as const;
    expect(loopChordNotes([0, 5, 2, 6], A, minor, { ...opts, smoothVoicing: true })).toEqual([
      [57, 60, 64],
      [57, 60, 65],
      [55, 60, 64],
      [55, 59, 62],
    ]);
    expect(loopChordNotes([0, 5, 2, 6], A, minor, { ...opts, smoothVoicing: false })).toEqual([
      [57, 60, 64],
      [53, 57, 60],
      [48, 52, 55],
      [55, 59, 62],
    ]);
  });

  it('gives nothing for a scale without chords', () => {
    expect(
      loopChordNotes([0, 1], A, scale('Minor Pentatonic'), {
        chordType: 'triad',
        doubleRoot: false,
        smoothVoicing: true,
      }),
    ).toEqual([]);
  });
});
