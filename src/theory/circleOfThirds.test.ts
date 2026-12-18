/**
 * @file src/theory/circleOfThirds.test.ts
 * @author Asifur Rahman
 * @description Unit tests for `theory/circleOfThirds.ts`: the order round the circle, spelling,
 * and every claim the Chords page makes about it (neighbours make the key's chords, a chord
 * grows by taking the next note round up to the 13th, a sus swaps the 3rd for the 2nd or 4th,
 * neighbouring chords share notes), checked in every seven-note scale and all 12 keys.
 */

import { describe, expect, it } from 'vitest';
import {
  CIRCLE_CHORD_TYPE,
  CIRCLE_DEGREES,
  CIRCLE_SIZES,
  circleChord,
  circleDegree,
  circleNeighbours,
  circleOfThirds,
  circlePosition,
  circlePositionsOf,
  circleSwapBlock,
  sharedNotes,
  type CircleSize,
  type CircleSwap,
} from './circleOfThirds';
import { chordTypeAvailability, diatonicChord, diatonicChords } from './chords';
import { pc } from './notes';
import { SCALES, isHeptatonic, type Scale } from './scales';

const scale = (name: string) => SCALES.find((s) => s.name === name)!;
const major = scale('Major');
const minor = scale('Minor');
const C = 0;
const F = 5;
const A = 9;

const HEPTATONIC = SCALES.filter(isHeptatonic);
const ROOTS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
const PLACES = [0, 1, 2, 3, 4, 5, 6];

/** Runs `check` in every seven-note scale and all 12 keys. */
function everyKey(check: (root: number, s: Scale) => void) {
  for (const s of HEPTATONIC) for (const root of ROOTS) check(root, s);
}

const names = (root: number, s: Scale) => circleOfThirds(root, s).map((n) => n.name);
const LETTERS = 'CDEFGAB';
const letter = (name: string) => LETTERS.indexOf(name[0]!);

describe('the order round the circle', () => {
  it('steps two scale degrees at a time and visits all seven', () => {
    expect([...CIRCLE_DEGREES]).toEqual([0, 2, 4, 6, 1, 3, 5]);
    PLACES.forEach((p) => {
      expect(CIRCLE_DEGREES[(p + 1) % 7]).toBe((CIRCLE_DEGREES[p]! + 2) % 7);
    });
    expect([...CIRCLE_DEGREES].sort()).toEqual(PLACES);
  });

  it('converts between places and scale degrees, wrapping either way', () => {
    PLACES.forEach((p) => {
      expect(circleDegree(p)).toBe(CIRCLE_DEGREES[p]);
      expect(circlePosition(circleDegree(p))).toBe(p);
    });
    expect(circleDegree(7)).toBe(0);
    expect(circleDegree(-1)).toBe(5);
    expect(circlePosition(-1)).toBe(circlePosition(6));
  });

  it('is C E G B D F A in C major and A C E G B D F in A minor', () => {
    expect(names(C, major)).toEqual(['C', 'E', 'G', 'B', 'D', 'F', 'A']);
    expect(names(A, minor)).toEqual(['A', 'C', 'E', 'G', 'B', 'D', 'F']);
  });

  it('spells for the key: B♭ in F major, not A♯', () => {
    expect(names(F, major)).toEqual(['F', 'A', 'C', 'E', 'G', 'B♭', 'D']);
    expect(names(6, major)).toEqual(['G♭', 'B♭', 'D♭', 'F', 'A♭', 'C♭', 'E♭']);
  });

  it('has seven notes only for seven-note scales', () => {
    for (const s of SCALES) {
      expect(circleOfThirds(C, s)).toHaveLength(isHeptatonic(s) ? 7 : 0);
    }
    expect(() => circleChord(C, scale('Major Pentatonic'), 0)).toThrow();
  });

  it('starts on the key root and every step is a third: the letter name moves on by two', () => {
    everyKey((root, s) => {
      const circle = circleOfThirds(root, s);
      expect(circle[0]!.pc).toBe(root);
      expect(new Set(circle.map((n) => n.pc)).size).toBe(7);
      circle.forEach((n, p) => {
        const next = circle[(p + 1) % 7]!;
        expect((letter(next.name) - letter(n.name) + 7) % 7).toBe(2);
        expect(n.position).toBe(p);
        expect(n.pc).toBe(pc(root + s.intervals[n.degree]!));
      });
    });
  });

  it('climbs two octaves in one lap, a major or minor third at a time in the usual scales', () => {
    /** Scales with a step that is neither: a diminished third, two semitones wide. */
    const odd: string[] = [];
    for (const s of HEPTATONIC) {
      const circle = circleOfThirds(C, s);
      const sizes = circle.map((n, p) => pc(circle[(p + 1) % 7]!.pc - n.pc));
      expect(sizes.reduce((a, b) => a + b, 0)).toBe(24);
      if (sizes.some((x) => x !== 3 && x !== 4)) {
        odd.push(s.name);
        expect(sizes.every((x) => x >= 2 && x <= 4)).toBe(true);
      }
    }
    // The page says "a third up", never "a major or minor third", because of these two.
    expect(odd).toEqual(['Bhairav', 'Hungarian Minor']);
  });
});

describe('neighbours make the chords of the key', () => {
  it('three neighbours are a triad, four the 7th chord, five the 9th', () => {
    const at = (p: number, size: 3 | 4 | 5) => {
      const c = circleChord(C, major, p, size).chord;
      return `${c.name}: ${c.tones.join(' ')}`;
    };
    expect(at(0, 3)).toBe('C: C E G');
    expect(at(0, 4)).toBe('Cmaj7: C E G B');
    expect(at(0, 5)).toBe('Cmaj9: C E G B D');
    expect(at(1, 3)).toBe('Em: E G B');
    expect(at(6, 3)).toBe('Am: A C E');
    expect(at(6, 4)).toBe('Am7: A C E G');
    expect(circleChord(A, minor, 0, 3).chord.roman).toBe('i');
    expect(circleChord(A, minor, 1, 3).chord.roman).toBe('♭III');
  });

  it('every triad and 7th chord is a run of neighbours, in every seven-note key', () => {
    everyKey((root, s) => {
      const circle = circleOfThirds(root, s);
      for (const size of [3, 4] as const) {
        for (const p of PLACES) {
          const c = circleChord(root, s, p, size);
          // The same chord the chord grid shows for this degree.
          expect(c.chord).toEqual(
            diatonicChord(root, s, c.degree, { type: CIRCLE_CHORD_TYPE[size] }),
          );
          expect(c.chord.fallback).toBeNull();
          expect(c.positions).toEqual(Array.from({ length: size }, (_, i) => (p + i) % 7));
          expect(c.positions.map((q) => circle[q]!.name)).toEqual(c.chord.tones);
          expect(c.chord.root).toBe(circle[p]!.name);
        }
      }
    });
  });

  it('all seven triads of the key are on the circle, once each', () => {
    everyKey((root, s) => {
      const fromCircle = PLACES.map((p) => circleChord(root, s, p, 3).chord.name);
      const fromGrid = diatonicChords(root, s).map((c) => c.name);
      expect(new Set(fromCircle).size).toBe(7);
      expect([...fromCircle].sort()).toEqual([...fromGrid].sort());
    });
  });

  it('a chord grows by taking the next note round: the 7th then the 9th', () => {
    everyKey((root, s) => {
      for (const p of PLACES) {
        const [triad, seventh, ninth] = CIRCLE_SIZES.map((n) => circleChord(root, s, p, n));
        expect(seventh!.positions.slice(0, 3)).toEqual(triad!.positions);
        expect(seventh!.chord.tones.slice(0, 3)).toEqual(triad!.chord.tones);
        expect(ninth!.positions.slice(0, 4)).toEqual(seventh!.positions);
        expect(ninth!.chord.tones.slice(0, 4)).toEqual(seventh!.chord.tones);
      }
    });
  });

  it('the 9th takes five neighbours where the chord builder allows it, else stays a 7th', () => {
    everyKey((root, s) => {
      const circle = circleOfThirds(root, s);
      for (const p of PLACES) {
        const c = circleChord(root, s, p, 5);
        const blocked = chordTypeAvailability(s, c.degree, 'ninth', root);
        expect(c.chord).toEqual(diatonicChord(root, s, c.degree, { type: 'ninth' }));
        expect(c.positions).toHaveLength(blocked ? 4 : 5);
        expect(c.chord.type).toBe(blocked ? 'seventh' : 'ninth');
        expect(c.chord.fallback).toEqual(blocked ? { from: 'ninth', why: blocked } : null);
        // Whatever it ends up as, the lit places are still neighbours and still its notes.
        expect(c.positions).toEqual(c.positions.map((_, i) => (p + i) % 7));
        expect(c.positions.map((q) => circle[q]!.name)).toEqual(c.chord.tones);
      }
    });
    // C major: Em9 would put F a half step above E, and Bm7♭5 has no perfect 5th.
    const cMajor = PLACES.map((p) => circleChord(C, major, p, 5).chord.name);
    expect(cMajor).toEqual(['Cmaj9', 'Em7', 'G9', 'Bm7♭5', 'Dm9', 'Fmaj9', 'Am9']);
  });

  it('played low to high, the chord walks round the circle: an arpeggio', () => {
    const wrong: string[] = [];
    everyKey((root, s) => {
      const circle = circleOfThirds(root, s);
      for (const size of CIRCLE_SIZES) {
        for (const p of PLACES) {
          const c = circleChord(root, s, p, size);
          const { midi } = c.chord;
          const ok =
            midi.length === c.positions.length &&
            midi.every((m, i) => pc(m) === circle[c.positions[i]!]!.pc) &&
            midi.every((m, i) => i === 0 || m > midi[i - 1]!);
          if (!ok) wrong.push(`${s.name} ${root} ${p} ${size}: ${c.chord.name}`);
        }
      }
    });
    expect(wrong).toEqual([]);
  });
});

describe('shared notes', () => {
  it('lists the notes two chords have in common, in the first chord’s order', () => {
    const chord = (p: number) => circleChord(C, major, p, 3).chord;
    expect(sharedNotes(chord(0), chord(1))).toEqual(['E', 'G']);
    expect(sharedNotes(chord(0), chord(6))).toEqual(['C', 'E']);
    expect(sharedNotes(chord(0), chord(2))).toEqual(['G']);
    expect(sharedNotes(chord(0), chord(3))).toEqual([]);
    expect(sharedNotes(chord(0), chord(0))).toEqual(['C', 'E', 'G']);
  });

  it('triads one step apart share two notes, two steps apart one, further apart none', () => {
    everyKey((root, s) => {
      for (const p of PLACES) {
        const here = circleChord(root, s, p, 3).chord;
        const shared = (steps: number) =>
          sharedNotes(here, circleChord(root, s, p + steps, 3).chord).length;
        expect([1, 2, 3, 4, 5, 6].map(shared)).toEqual([2, 1, 0, 0, 1, 2]);
      }
    });
  });

  it('7th chords one step apart share three notes', () => {
    everyKey((root, s) => {
      for (const p of PLACES) {
        const here = circleChord(root, s, p, 4).chord;
        for (const step of [-1, 1]) {
          expect(sharedNotes(here, circleChord(root, s, p + step, 4).chord)).toHaveLength(3);
        }
      }
    });
  });
});

describe('the chords next door', () => {
  it('are the chords a third below and a third above', () => {
    const n = circleNeighbours(C, major, 0, 3);
    expect([n.below.chord.name, n.below.shared]).toEqual(['Am', ['C', 'E']]);
    expect([n.above.chord.name, n.above.shared]).toEqual(['Em', ['E', 'G']]);
    const m = circleNeighbours(A, minor, 0, 3);
    expect([m.below.chord.name, m.below.shared]).toEqual(['F', ['A', 'C']]);
    expect([m.above.chord.name, m.above.shared]).toEqual(['C', ['C', 'E']]);
    const sevenths = circleNeighbours(C, major, 0, 4);
    expect([sevenths.below.chord.name, sevenths.below.shared]).toEqual(['Am7', ['C', 'E', 'G']]);
    expect([sevenths.above.chord.name, sevenths.above.shared]).toEqual(['Em7', ['E', 'G', 'B']]);
  });

  it('sit one place either way and share all but one note with a triad or 7th chord', () => {
    // Collected and checked once: an expect per chord over every key is slow.
    const wrong: string[] = [];
    everyKey((root, s) => {
      for (const size of CIRCLE_SIZES) {
        for (const p of PLACES) {
          const here = circleChord(root, s, p, size);
          const { below, above } = circleNeighbours(root, s, p, size);
          if (below.position !== (p + 6) % 7 || above.position !== (p + 1) % 7) {
            wrong.push(`${s.name} ${root} ${p} ${size}: places`);
          }
          for (const n of [below, above]) {
            const same =
              JSON.stringify(n.chord) ===
                JSON.stringify(circleChord(root, s, n.position, size).chord) &&
              n.shared.join() === sharedNotes(here.chord, n.chord).join();
            // 9ths and up can stop short on either side, so they share fewer: never fewer
            // than a 7th chord's three, never more than the smaller chord holds.
            const count =
              size >= 5
                ? n.shared.length >= 3 &&
                  n.shared.length <= Math.min(here.chord.tones.length, n.chord.tones.length)
                : n.shared.length === size - 1;
            if (!same || !count) wrong.push(`${s.name} ${root} ${p} ${size}: ${n.chord.name}`);
          }
        }
      }
    });
    expect(wrong).toEqual([]);
  });

  it('keep their 3rd next to a sus chord, and share the notes you hear', () => {
    const n = circleNeighbours(C, major, 0, 3, 'sus4');
    expect([n.below.chord.name, n.below.shared]).toEqual(['Am', ['C']]);
    expect([n.above.chord.name, n.above.shared]).toEqual(['Em', ['G']]);
    expect(n.below.swap).toBe('third');
  });
});

describe('notes held on an instrument', () => {
  it('finds their places on the circle in any octave, ignoring notes outside the key', () => {
    const circle = circleOfThirds(A, minor);
    // A2 C3 E3, an A minor triad: the first three places.
    expect(circlePositionsOf(circle, [57, 60, 64])).toEqual([0, 1, 2]);
    expect(circlePositionsOf(circle, [29, 101])).toEqual([6]);
    expect(circlePositionsOf(circle, [61, 66])).toEqual([]);
    expect(circlePositionsOf(circle, [])).toEqual([]);
    expect(circlePositionsOf([], [60])).toEqual([]);
  });
});

/** "Cmaj9: C E G B D" for the chord built on a place at a size, with an optional swap. */
const chordAt = (root: number, s: Scale, p: number, size: CircleSize, swap?: CircleSwap) => {
  const c = circleChord(root, s, p, size, swap).chord;
  return `${c.name}: ${c.tones.join(' ')}`;
};
/** Every size of the chord on a place, triad to 13th. */
const allSizes = (root: number, s: Scale, p: number, swap?: CircleSwap) =>
  CIRCLE_SIZES.map((size) => circleChord(root, s, p, size, swap).chord.name);

describe('11th and 13th chords', () => {
  it('names every size in C major, and stops where an extension does not fit', () => {
    // Place on the circle: C E G B D F A.
    expect(allSizes(C, major, 0)).toEqual(['C', 'Cmaj7', 'Cmaj9', 'Cmaj11', 'Cmaj13']);
    expect(allSizes(C, major, 4)).toEqual(['Dm', 'Dm7', 'Dm9', 'Dm11', 'Dm13']);
    expect(allSizes(C, major, 2)).toEqual(['G', 'G7', 'G9', 'G11', 'G13']);
    // Lydian's sharp 11th: B is a tritone above F, the usual name says so.
    expect(allSizes(C, major, 5)).toEqual(['F', 'Fmaj7', 'Fmaj9', 'Fmaj9♯11', 'Fmaj13♯11']);
    // F is a minor 13th above A, a half step above the 5th: it stays Am11.
    expect(allSizes(C, major, 6)).toEqual(['Am', 'Am7', 'Am9', 'Am11', 'Am11']);
    // No 9th on E (F is a half step above) or B (no perfect 5th), so nothing above it either.
    expect(allSizes(C, major, 1)).toEqual(['Em', 'Em7', 'Em7', 'Em7', 'Em7']);
    expect(allSizes(C, major, 3)).toEqual(['Bdim', 'Bm7♭5', 'Bm7♭5', 'Bm7♭5', 'Bm7♭5']);
  });

  it('stacks the 11th and 13th above the 9th, and a 13th uses all seven notes', () => {
    expect(chordAt(C, major, 0, 6)).toBe('Cmaj11: C E G B D F');
    expect(chordAt(C, major, 0, 7)).toBe('Cmaj13: C E G B D F A');
    expect(circleChord(C, major, 0, 7).chord.midi).toEqual([48, 52, 55, 59, 62, 65, 69]);
    expect(chordAt(C, major, 2, 7)).toBe('G13: G B D F A C E');
    const c13 = circleChord(C, major, 0, 7);
    expect(c13.positions).toEqual([0, 1, 2, 3, 4, 5, 6]);
    expect(c13.roles).toEqual(['root', '3rd', '5th', '7th', '9th', '11th', '13th']);
    expect(c13.size).toBe(7);
    expect(c13.fallback).toBeNull();
  });

  it('says why a chord stops short', () => {
    const am = circleChord(C, major, 6, 7);
    expect(am.size).toBe(6);
    expect(am.fallback).toEqual({ from: 'thirteenth', semis: 8, note: 'F' });
    const em = circleChord(C, major, 1, 6);
    expect(em.size).toBe(4);
    expect(em.fallback).toEqual({
      from: 'ninth',
      why: chordTypeAvailability(major, 2, 'ninth', C),
    });
  });

  it('flags the 3rd and 11th clash on major chords with a perfect 11th only', () => {
    const clash = (p: number, size: CircleSize) => circleChord(C, major, p, size).clash;
    expect([clash(0, 6), clash(0, 7), clash(2, 6), clash(2, 7)]).toEqual([true, true, true, true]);
    // A minor 3rd sits a whole step under the 11th; Lydian's sharp 11th is clear of the 3rd.
    expect([clash(4, 6), clash(6, 6), clash(5, 6), clash(5, 7)]).toEqual([
      false,
      false,
      false,
      false,
    ]);
    expect(clash(0, 5)).toBe(false);
  });

  it('names every size in A minor', () => {
    // A C E G B D F.
    expect(names(A, minor)).toEqual(['A', 'C', 'E', 'G', 'B', 'D', 'F']);
    expect(allSizes(A, minor, 0)).toEqual(['Am', 'Am7', 'Am9', 'Am11', 'Am11']);
    expect(allSizes(A, minor, 1)).toEqual(['C', 'Cmaj7', 'Cmaj9', 'Cmaj11', 'Cmaj13']);
    expect(allSizes(A, minor, 2)).toEqual(['Em', 'Em7', 'Em7', 'Em7', 'Em7']);
    expect(allSizes(A, minor, 3)).toEqual(['G', 'G7', 'G9', 'G11', 'G13']);
    expect(allSizes(A, minor, 4)).toEqual(['Bdim', 'Bm7♭5', 'Bm7♭5', 'Bm7♭5', 'Bm7♭5']);
    expect(allSizes(A, minor, 5)).toEqual(['Dm', 'Dm7', 'Dm9', 'Dm11', 'Dm13']);
    expect(allSizes(A, minor, 6)).toEqual(['F', 'Fmaj7', 'Fmaj9', 'Fmaj9♯11', 'Fmaj13♯11']);
    expect(chordAt(A, minor, 0, 6)).toBe('Am11: A C E G B D');
  });

  it('names every size in F major, spelled with B♭', () => {
    // F A C E G B♭ D.
    expect(allSizes(F, major, 0)).toEqual(['F', 'Fmaj7', 'Fmaj9', 'Fmaj11', 'Fmaj13']);
    expect(chordAt(F, major, 0, 7)).toBe('Fmaj13: F A C E G B♭ D');
    expect(allSizes(F, major, 5)).toEqual(['B♭', 'B♭maj7', 'B♭maj9', 'B♭maj9♯11', 'B♭maj13♯11']);
    expect(chordAt(F, major, 5, 7)).toBe('B♭maj13♯11: B♭ D F A C E G');
    expect(allSizes(F, major, 2)).toEqual(['C', 'C7', 'C9', 'C11', 'C13']);
    expect(chordAt(F, major, 2, 6)).toBe('C11: C E G B♭ D F');
    expect(allSizes(F, major, 4)).toEqual(['Gm', 'Gm7', 'Gm9', 'Gm11', 'Gm13']);
    expect(allSizes(F, major, 3)).toEqual(['Edim', 'Em7♭5', 'Em7♭5', 'Em7♭5', 'Em7♭5']);
  });

  it('in every key: a run of neighbours, low to high, growing out of the 9th chord', () => {
    everyKey((root, s) => {
      const circle = circleOfThirds(root, s);
      for (const p of PLACES) {
        const ninth = circleChord(root, s, p, 5);
        for (const size of [6, 7] as const) {
          const c = circleChord(root, s, p, size);
          expect(c.positions).toEqual(c.positions.map((_, i) => (p + i) % 7));
          expect(c.positions).toHaveLength(c.size);
          expect(c.positions.map((q) => circle[q]!.name)).toEqual(c.chord.tones);
          expect(c.chord.tones.slice(0, ninth.chord.tones.length)).toEqual(ninth.chord.tones);
          expect(c.chord.midi.slice(0, ninth.chord.midi.length)).toEqual(ninth.chord.midi);
          expect(c.chord.roman).toBe(ninth.chord.roman);
          // Only a chord that stopped short says why.
          expect(c.fallback === null).toBe(c.size === size);
        }
      }
    });
  });
});

describe('sus chords', () => {
  it('offers sus2 and sus4 only where they are clean chords, in C major', () => {
    const offered = (swap: 'sus2' | 'sus4') =>
      PLACES.filter((p) => !circleSwapBlock(C, major, p, 3, swap)).map((p) => names(C, major)[p]);
    // E has no major 2nd (F), B no perfect 5th.
    expect(offered('sus2')).toEqual(['C', 'G', 'D', 'F', 'A']);
    // F has no perfect 4th (B is a tritone above), B no perfect 5th.
    expect(offered('sus4')).toEqual(['C', 'E', 'G', 'D', 'A']);
    expect(circleSwapBlock(C, major, 5, 3, 'sus4')).toEqual({
      reason: 'rule',
      swap: 'sus4',
      why: chordTypeAvailability(major, 3, 'sus4', C),
    });
    expect(circleSwapBlock(C, major, 0, 7, 'third')).toBeNull();
  });

  it('follows the chord grid’s rules on every note of every key', () => {
    everyKey((root, s) => {
      for (const p of PLACES) {
        for (const swap of ['sus2', 'sus4'] as const) {
          const rule = chordTypeAvailability(s, circleDegree(p), swap, root);
          const block = circleSwapBlock(root, s, p, 3, swap);
          expect(block).toEqual(rule ? { reason: 'rule', swap, why: rule } : null);
        }
      }
    });
  });

  it('names sus chords at each size, the way the chord grid does for the triads', () => {
    expect(chordAt(C, major, 0, 3, 'sus2')).toBe('Csus2: C D G');
    expect(chordAt(C, major, 0, 3, 'sus4')).toBe('Csus4: C F G');
    expect(chordAt(C, major, 2, 3, 'sus4')).toBe('Gsus4: G C D');
    expect(chordAt(C, major, 2, 4, 'sus4')).toBe('G7sus4: G C D F');
    expect(chordAt(C, major, 2, 5, 'sus4')).toBe('G9sus4: G C D F A');
    expect(chordAt(C, major, 2, 7, 'sus4')).toBe('G13sus4: G C D F A E');
    expect(chordAt(C, major, 2, 4, 'sus2')).toBe('G7sus2: G A D F');
    // The 3rd is gone, so Dm7's "m" goes with it: D7sus4.
    expect(chordAt(C, major, 4, 4, 'sus4')).toBe('D7sus4: D G A C');
    expect(chordAt(C, major, 4, 5, 'sus4')).toBe('D9sus4: D G A C E');
    expect(chordAt(C, major, 0, 4, 'sus4')).toBe('Cmaj7sus4: C F G B');
    expect(chordAt(C, major, 0, 4, 'sus2')).toBe('Cmaj7sus2: C D G B');
    // Esus4 is fine, but E has no 9th: E9sus4 stays E7sus4.
    expect(chordAt(C, major, 1, 5, 'sus4')).toBe('E7sus4: E A B D');
    // A has no 13th (F), so A13sus4 stays A9sus4.
    expect(chordAt(C, major, 6, 7, 'sus4')).toBe('A9sus4: A D E G B');
    // The triads match the chord grid's sus chords exactly.
    for (const swap of ['sus2', 'sus4'] as const) {
      for (const p of PLACES) {
        if (circleSwapBlock(C, major, p, 3, swap)) continue;
        expect(circleChord(C, major, p, 3, swap).chord).toEqual(
          diatonicChord(C, major, circleDegree(p), { type: swap }),
        );
      }
    }
  });

  it('names sus chords in A minor and F major', () => {
    expect(chordAt(A, minor, 0, 3, 'sus4')).toBe('Asus4: A D E');
    expect(chordAt(A, minor, 0, 4, 'sus2')).toBe('A7sus2: A B E G');
    expect(chordAt(F, major, 0, 3, 'sus2')).toBe('Fsus2: F G C');
    expect(chordAt(F, major, 2, 4, 'sus4')).toBe('C7sus4: C F G B♭');
    expect(chordAt(F, major, 5, 3, 'sus2')).toBe('B♭sus2: B♭ C F');
    // B♭ has no perfect 4th: E is a tritone above it.
    expect(circleSwapBlock(F, major, 5, 3, 'sus4')?.reason).toBe('rule');
  });

  it('draws the swap: the 3rd drops out, the 2nd or 4th steps in', () => {
    const sus4 = circleChord(C, major, 0, 3, 'sus4');
    expect(sus4.swap).toBe('sus4');
    expect(sus4.positions).toEqual([0, 5, 2]);
    expect(sus4.roles).toEqual(['root', '4th', '5th']);
    expect(sus4.dropped).toBe(1);
    expect(sus4.swapped).toBe(5);
    const sus2 = circleChord(C, major, 0, 4, 'sus2');
    expect(sus2.positions).toEqual([0, 4, 2, 3]);
    expect(sus2.roles).toEqual(['root', '2nd', '5th', '7th']);
    expect(sus2.swapped).toBe(4);
    // 13sus4: the 4th is the 11th, so it is not stacked twice.
    const g13 = circleChord(C, major, 2, 7, 'sus4');
    expect(g13.roles).toEqual(['root', '4th', '5th', '7th', '9th', '13th']);
    expect(g13.chord.midi).toEqual([55, 60, 62, 65, 69, 76]);
    expect(g13.clash).toBe(false);
  });

  it('keeps sus2 below the 9th and sus4 off the 11th: those sizes already hold the note', () => {
    for (const size of CIRCLE_SIZES) {
      expect(circleSwapBlock(C, major, 0, size, 'sus2')).toEqual(
        size >= 5 ? { reason: 'size', swap: 'sus2' } : null,
      );
      expect(circleSwapBlock(C, major, 0, size, 'sus4')).toEqual(
        size === 6 ? { reason: 'size', swap: 'sus4' } : null,
      );
    }
  });

  it('falls back to the 3rd where the swap is not offered', () => {
    const f = circleChord(C, major, 5, 3, 'sus4');
    expect(f.swap).toBe('third');
    expect(f.chord).toEqual(circleChord(C, major, 5, 3).chord);
    expect(f.dropped).toBeNull();
    expect(circleChord(C, major, 0, 5, 'sus2').chord.name).toBe('Cmaj9');
  });

  it('in every key: sus chords play low to high, and hold their 2nd or 4th but no 3rd', () => {
    // Collected and checked once: an expect per note over every key is slow.
    const wrong: string[] = [];
    everyKey((root, s) => {
      const circle = circleOfThirds(root, s);
      for (const p of PLACES) {
        for (const swap of ['sus2', 'sus4'] as const) {
          for (const size of CIRCLE_SIZES) {
            const c = circleChord(root, s, p, size, swap);
            const { midi, name } = c.chord;
            const ok =
              midi.every((m, i) => pc(m) === circle[c.positions[i]!]!.pc) &&
              midi.every((m, i) => i === 0 || m > midi[i - 1]!) &&
              new Set(c.positions).size === c.positions.length &&
              (c.swap === 'third' ||
                (!c.positions.includes((p + 1) % 7) &&
                  c.positions[1] === c.swapped &&
                  /sus[24]$/.test(name)));
            if (!ok) wrong.push(`${s.name} ${root} ${p} ${size} ${swap}: ${name}`);
          }
        }
      }
    });
    expect(wrong).toEqual([]);
  });
});
