/**
 * @file src/theory/melody.test.ts
 * @author Asifur Rahman
 * @description Unit tests for `theory/melody.ts`: the chord under each step, melody lengths, every
 * idea in general and one by one, re-pitching and re-timing, fitting to the chords, the modifiers,
 * row MIDI notes and quantizing.
 */

import { describe, expect, it } from 'vitest';
import {
  COUNTER_MELODY,
  MELODY_GENERATORS,
  MELODY_GROUPS,
  MELODY_MODIFIERS,
  REST,
  SCALES,
  chordTonesAt,
  commonTone,
  generateMelody,
  landOnChords,
  lastNote,
  melodyBarsForLoop,
  melodyChordAt,
  melodyContext,
  melodyOnsets,
  melodyPitches,
  melodyRowMidis,
  newRhythm,
  quantizeMelody,
  repitchMelody,
  retimeMelody,
  rootRowsAt,
  type MelodyContext,
} from './index';

const scale = (name: string) => SCALES.find((s) => s.name === name)!;
const minor = scale('Minor');
const major = scale('Major');

/** Deterministic pseudo-random numbers so generator tests are repeatable. */
function seeded(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

const byName = (name: string) => MELODY_GENERATORS.find((g) => g.name === name)!;

/** Loops to test against: [scale, degrees, change chord every]. */
const LOOPS = [
  ['Minor', [0, 5, 2, 6], 16], // Am F C G, one chord a bar
  ['Minor', [0, 3], 32], // Am Dm, two bars each
  ['Major', [0, 4, 5, 3], 16], // C G Am F
  ['Major', [1, 4, 0], 8], // ii V I, half a bar each
  ['Dorian', [0, 3], 16],
  ['Harmonic Minor', [0, 5, 4], 16],
] as const;

const contexts = (): { label: string; ctx: MelodyContext; bars: number }[] =>
  LOOPS.map(([name, degrees, every]) => ({
    label: `${name} ${degrees.join('-')} every ${every}`,
    ctx: melodyContext(scale(name).intervals, degrees, every),
    bars: melodyBarsForLoop(degrees.length, every),
  }));

describe('the chord under each step', () => {
  const ctx = melodyContext(minor.intervals, [0, 5, 2, 6], 16);

  it('follows the loop one chord per bar, like the player', () => {
    expect(melodyChordAt(ctx, 0)).toEqual([0, 2, 4]); // Am: A C E
    expect(melodyChordAt(ctx, 16)).toEqual([5, 0, 2]); // F: F A C
    expect(melodyChordAt(ctx, 40)).toEqual([2, 4, 6]); // C: C E G
    expect(melodyChordAt(ctx, 63)).toEqual([6, 1, 3]); // G: G B D
    // A fifth bar is the loop again.
    expect(melodyChordAt(ctx, 64)).toEqual([0, 2, 4]);
  });

  it('changes chord every half bar when asked', () => {
    const half = melodyContext(major.intervals, [1, 4, 0], 8);
    expect(melodyChordAt(half, 7)[0]).toBe(1);
    expect(melodyChordAt(half, 8)[0]).toBe(4);
    expect(melodyChordAt(half, 16)[0]).toBe(0);
    expect(melodyChordAt(half, 24)[0]).toBe(1);
  });

  it('lists chord rows in the grid, with the key root at both ends', () => {
    expect(chordTonesAt(ctx, 0)).toEqual([0, 2, 4, 7]);
    expect(chordTonesAt(ctx, 16)).toEqual([0, 2, 5, 7]);
    expect(chordTonesAt(ctx, 48)).toEqual([1, 3, 6]);
    expect(rootRowsAt(ctx, 0)).toEqual([0, 7]);
    expect(rootRowsAt(ctx, 48)).toEqual([6]);
  });

  it('finds the note most chords share', () => {
    // C is in Am, F and C.
    expect(commonTone(ctx)).toBe(2);
    // One chord: the row nearest the middle, the fifth (as before).
    expect(commonTone(melodyContext(minor.intervals, 0))).toBe(4);
  });

  it('falls back to a home chord for scales without seven notes', () => {
    const pent = melodyContext(scale('Minor Pentatonic').intervals, [0, 5, 2, 6]);
    // A C E in A minor pentatonic (A C D E G): rows 0, 1 and 3.
    expect(pent.chords).toEqual([[0, 1, 3]]);
    expect(chordTonesAt(pent, 40)).toEqual([0, 1, 3, 5]);
    expect(pent.pentatonic).toBeNull();
    const whole = melodyContext(scale('Whole Tone').intervals, []);
    expect(whole.chords).toEqual([[0, 2, 4]]); // augmented: C E G#
  });
});

describe('melody lengths', () => {
  it('match the loop when it is one to four bars', () => {
    expect(melodyBarsForLoop(4, 16)).toBe(4);
    expect(melodyBarsForLoop(2, 16)).toBe(2);
    expect(melodyBarsForLoop(2, 8)).toBe(1);
    expect(melodyBarsForLoop(2, 32)).toBe(4);
    expect(melodyBarsForLoop(3, 16)).toBe(3);
    // Three chords of half a bar: 1.5 bars, so three bars hold two whole passes.
    expect(melodyBarsForLoop(3, 8)).toBe(3);
    // Longer loops: the first four bars.
    expect(melodyBarsForLoop(8, 16)).toBe(4);
    expect(melodyBarsForLoop(4, 64)).toBe(4);
  });
});

describe('every idea', () => {
  it('is grouped by what it is for, groups kept together', () => {
    const groups = MELODY_GENERATORS.map((g) => g.group);
    expect([...new Set(groups)]).toEqual([...MELODY_GROUPS]);
    for (const g of MELODY_GENERATORS) expect(g.explain.startsWith(`${g.name}:`)).toBe(true);
    expect(MELODY_GENERATORS[0]!.name).toBe('Chord tones');
    expect(MELODY_GENERATORS[COUNTER_MELODY]!.name).toBe('Counter-melody');
  });

  it('stays in the grid, fits the length, and lands on the chord at every chord change', () => {
    for (const { label, ctx, bars } of contexts()) {
      for (const g of MELODY_GENERATORS) {
        for (const res of [16, 8] as const) {
          // Counter-melody answers a melody: give it one written by another idea on this grid.
          const current = generateMelody(byName('Repeat and vary'), ctx, seeded(99), bars, res);
          const withCurrent = { ...ctx, current };
          for (let seed = 1; seed < 13; seed++) {
            const m = generateMelody(g, withCurrent, seeded(seed), bars, res);
            const where = `${g.name}, ${label}, 1/${res}, seed ${seed}`;
            expect(m, where).toHaveLength(bars * 16);
            for (const r of m)
              expect(r === REST || (r >= 0 && r <= ctx.scaleSize), where).toBe(true);
            expect(
              m.some((r) => r >= 0),
              where,
            ).toBe(true);
            for (let s = 0; s < m.length; s += ctx.changeEvery) {
              if (m[s]! >= 0) expect(chordTonesAt(ctx, s), `${where}, step ${s}`).toContain(m[s]);
            }
            // Beats 1 and 3 of every bar too.
            for (let s = 0; s < m.length; s += 8) {
              if (m[s]! >= 0) expect(chordTonesAt(ctx, s), `${where}, step ${s}`).toContain(m[s]);
            }
            // The phrase ends on a note of the chord under it.
            const last = lastNote(m);
            expect(chordTonesAt(ctx, last), where).toContain(m[last]);
            if (res === 8) m.forEach((r, i) => i % 2 === 1 && expect(r, where).toBe(REST));
          }
        }
      }
    }
  }, 20_000);

  it('is the same for the same seed', () => {
    for (const { ctx, bars } of contexts()) {
      for (const g of MELODY_GENERATORS) {
        expect(generateMelody(g, ctx, seeded(42), bars)).toEqual(
          generateMelody(g, ctx, seeded(42), bars),
        );
      }
    }
  });

  it('writes every bar for every length', () => {
    const ctx = melodyContext(minor.intervals, [0, 5, 2, 6], 16);
    for (const g of MELODY_GENERATORS) {
      for (const bars of [1, 2, 3, 4]) {
        const m = generateMelody(g, ctx, seeded(bars * 7), bars);
        expect(m).toHaveLength(16 * bars);
        for (let b = 0; b < bars; b++)
          expect(
            m.slice(b * 16, b * 16 + 16).some((r) => r >= 0),
            `${g.name} bar ${b}`,
          ).toBe(true);
      }
    }
  });

  it('works on scales without chords', () => {
    for (const name of ['Minor Pentatonic', 'Whole Tone', 'Hirajoshi', 'Half-whole Dim.']) {
      const ctx = melodyContext(scale(name).intervals, []);
      for (const g of MELODY_GENERATORS) {
        const m = generateMelody(g, ctx, seeded(3), 2);
        expect(m).toHaveLength(32);
        for (const r of m) expect(r === REST || (r >= 0 && r <= ctx.scaleSize)).toBe(true);
        expect(m.some((r) => r >= 0)).toBe(true);
      }
    }
  });
});

describe('the ideas, one by one', () => {
  const loop = melodyContext(minor.intervals, [0, 5, 2, 6], 16);
  const one = melodyContext(minor.intervals, 0);

  it('Chord tones: only notes of the chord playing', () => {
    for (let seed = 1; seed < 20; seed++) {
      const m = generateMelody(byName('Chord tones'), loop, seeded(seed), 4);
      m.forEach((r, s) => r >= 0 && expect(chordTonesAt(loop, s)).toContain(r));
    }
  });

  it('Chord tones and Step by step end on the root of the last chord', () => {
    for (const name of ['Chord tones', 'Step by step']) {
      for (let seed = 1; seed < 20; seed++) {
        const m = generateMelody(byName(name), loop, seeded(seed), 4);
        const last = lastNote(m);
        expect(rootRowsAt(loop, last), `${name} ${seed}`).toContain(m[last]);
      }
    }
  });

  it('Rise and fall and Vocal-style line end on the root, unless it is above the high point', () => {
    for (const name of ['Rise and fall', 'Vocal-style line']) {
      for (let seed = 1; seed < 30; seed++) {
        const m = generateMelody(byName(name), loop, seeded(seed), 4);
        const last = lastNote(m);
        const top = Math.max(...m);
        const roots = rootRowsAt(loop, last).filter((r) => r < top);
        if (roots.length) expect(roots, `${name} ${seed}`).toContain(m[last]);
        else expect(chordTonesAt(loop, last)).toContain(m[last]);
      }
    }
  });

  it('Rise and fall and Vocal-style line have a single high point', () => {
    for (const name of ['Rise and fall', 'Vocal-style line']) {
      for (let seed = 1; seed < 30; seed++) {
        const m = generateMelody(byName(name), loop, seeded(seed), 4);
        const top = Math.max(...m);
        expect(
          m.filter((r) => r === top),
          `${name} ${seed}`,
        ).toHaveLength(1);
      }
    }
  });

  it('Vocal-style line uses few notes', () => {
    const m = generateMelody(byName('Vocal-style line'), loop, seeded(4), 4);
    expect(melodyPitches(m).length).toBeLessThanOrEqual(12);
  });

  it('Five notes only keeps to the pentatonic notes', () => {
    for (let seed = 1; seed < 20; seed++) {
      const m = generateMelody(byName('Five notes only'), loop, seeded(seed), 4);
      for (const r of melodyPitches(m)) expect(loop.pentatonic).toContain(r);
    }
  });

  it('Rhythm on one note and One-note techno use one or two pitches over one chord', () => {
    for (const name of ['Rhythm on one note', 'One-note techno']) {
      for (let seed = 1; seed < 20; seed++) {
        const m = generateMelody(byName(name), one, seeded(seed), 2);
        expect(new Set(melodyPitches(m)).size, name).toBeLessThanOrEqual(2);
      }
    }
  });

  it('Rhythm on one note holds the shared note, moving only where a chord needs it', () => {
    const m = generateMelody(byName('Rhythm on one note'), loop, seeded(1), 4);
    // C over Am, F and C; on the G chord's downbeats it moves to the nearest G note.
    expect(
      m
        .slice(0, 48)
        .filter((r) => r >= 0)
        .every((r) => r === 2),
    ).toBe(true);
    expect(m[48]).toBe(1);
    expect(m[51]).toBe(2);
  });

  it('Off the beat leaves beats 1 and 3 empty', () => {
    for (let seed = 1; seed < 20; seed++) {
      const m = generateMelody(byName('Off the beat'), loop, seeded(seed), 4);
      for (let s = 0; s < 64; s += 8) expect(m[s]).toBe(REST);
    }
  });

  it('Arpeggio and Trance 16ths play only chord notes, every 8th and every 16th', () => {
    const arp = generateMelody(byName('Arpeggio'), loop, seeded(1), 4);
    const trance = generateMelody(byName('Trance 16ths'), loop, seeded(1), 4);
    arp.forEach((r, s) => {
      expect(r >= 0).toBe(s % 2 === 0);
      if (r >= 0) expect(chordTonesAt(loop, s)).toContain(r);
    });
    trance.forEach((r, s) => expect(chordTonesAt(loop, s)).toContain(r));
  });

  it('Piano-house riff pushes the last 8th into the next chord', () => {
    for (let seed = 1; seed < 30; seed++) {
      const m = generateMelody(byName('Piano-house riff'), loop, seeded(seed), 4);
      for (let bar = 0; bar < 3; bar++) {
        const s = bar * 16 + 14;
        if (m[s]! >= 0) expect(chordTonesAt(loop, s + 2)).toContain(m[s]);
      }
    }
  });

  it('Garage skip changes the rhythm in the second bar', () => {
    const m = generateMelody(byName('Garage skip'), loop, seeded(2), 2);
    const bar = (b: number) => melodyOnsets(m.slice(b * 16, b * 16 + 16)).join();
    expect(bar(0)).not.toBe(bar(1));
  });

  it('Repeat and vary changes only the very last note over one chord', () => {
    const m = generateMelody(byName('Repeat and vary'), one, seeded(5), 2);
    const [bar1, bar2] = [m.slice(0, 16), m.slice(16)];
    expect(bar1.slice(0, 15)).toEqual(bar2.slice(0, 15));
    expect(bar1[15]).toBe(bar1[11]);
    expect(rootRowsAt(one, 31)).toContain(bar2[15]);
  });

  it('Counter-melody keeps your notes and answers in the gaps with fewer, other-register notes', () => {
    const current = Array<number>(64).fill(REST);
    // A high call on beats 1 and 2 of every bar.
    for (let b = 0; b < 4; b++) {
      current[b * 16] = 7;
      current[b * 16 + 2] = 6;
      current[b * 16 + 4] = 7;
      current[b * 16 + 6] = 4;
    }
    const ctx = melodyContext(minor.intervals, [0, 5, 2, 6], 16, landOnChords(current, loop));
    const call = ctx.current!;
    for (let seed = 1; seed < 20; seed++) {
      const m = generateMelody(MELODY_GENERATORS[COUNTER_MELODY]!, ctx, seeded(seed), 4);
      call.forEach((r, i) => r >= 0 && expect(m[i]).toBe(r));
      const answer = m.map((r, i) => (call[i]! >= 0 ? REST : r));
      const notes = melodyPitches(answer);
      expect(notes.length).toBeGreaterThan(0);
      expect(notes.length).toBeLessThan(melodyPitches(call).length);
      // The call sits high, so the answer sits in the lower half.
      for (const r of notes) expect(r).toBeLessThanOrEqual(4);
      // Only in beats where the call is silent.
      for (const s of melodyOnsets(answer)) {
        const beat = s - (s % 4);
        expect(call.slice(beat, beat + 4).every((r) => r < 0)).toBe(true);
      }
    }
  });

  it('Counter-melody keeps every other bar of a busy melody and answers in the rest', () => {
    const busy = generateMelody(byName('Trance 16ths'), loop, seeded(1), 4);
    const ctx = { ...loop, current: busy };
    const m = generateMelody(MELODY_GENERATORS[COUNTER_MELODY]!, ctx, seeded(2), 4);
    expect(m.slice(0, 16)).toEqual(busy.slice(0, 16));
    expect(m.slice(32, 48)).toEqual(busy.slice(32, 48));
    const answer = [...m.slice(16, 32), ...m.slice(48)];
    expect(melodyPitches(answer).length).toBeGreaterThan(0);
    expect(melodyPitches(answer).length).toBeLessThan(32);
  });

  it('Counter-melody writes a call and an answer when the grid is empty', () => {
    const ctx = melodyContext(minor.intervals, [0, 5, 2, 6], 16, Array<number>(64).fill(REST));
    const m = generateMelody(MELODY_GENERATORS[COUNTER_MELODY]!, ctx, seeded(1), 4);
    expect(melodyPitches(m).length).toBeGreaterThan(2);
  });
});

describe('keeping one half of an idea', () => {
  const loop = melodyContext(minor.intervals, [0, 5, 2, 6], 16);
  const m = generateMelody(byName('Step by step'), loop, seeded(8), 4);

  it('reads the rhythm and the notes', () => {
    expect(melodyOnsets([0, -1, 3, -1, -1, 2])).toEqual([0, 2, 5]);
    expect(melodyPitches([0, -1, 3, -1, -1, 2])).toEqual([0, 3, 2]);
  });

  it('New notes, same rhythm keeps every onset and follows the chords', () => {
    for (let seed = 1; seed < 20; seed++) {
      const out = repitchMelody(m, loop, seeded(seed));
      expect(melodyOnsets(out)).toEqual(melodyOnsets(m));
      for (let s = 0; s < 64; s += 8)
        if (out[s]! >= 0) expect(chordTonesAt(loop, s)).toContain(out[s]);
      expect(rootRowsAt(loop, lastNote(out))).toContain(out[lastNote(out)]);
      for (const r of out) expect(r >= -1 && r <= 7).toBe(true);
    }
    expect(repitchMelody(m, loop, seeded(1))).toEqual(repitchMelody(m, loop, seeded(1)));
  });

  it('New rhythm, same notes keeps the notes in order on a new rhythm', () => {
    // Over one chord with chord notes only, nothing needs to move.
    const one = melodyContext(minor.intervals, 0);
    const chordy = generateMelody(byName('Chord tones'), one, seeded(3), 2);
    for (let seed = 1; seed < 20; seed++) {
      const out = retimeMelody(chordy, one, seeded(seed));
      expect(melodyPitches(out)).toEqual(melodyPitches(chordy));
      expect(melodyOnsets(out)).not.toEqual(melodyOnsets(chordy));
    }
  });

  it('New rhythm, same notes fits the chords and the 1/8 grid', () => {
    for (let seed = 1; seed < 20; seed++) {
      const out = retimeMelody(m, loop, seeded(seed), 2);
      expect(out).toHaveLength(64);
      expect(melodyPitches(out)).toHaveLength(melodyPitches(m).length);
      out.forEach((r, s) => s % 2 === 1 && expect(r).toBe(REST));
      for (let s = 0; s < 64; s += 8)
        if (out[s]! >= 0) expect(chordTonesAt(loop, s)).toContain(out[s]);
    }
  });

  it('makes rhythms with the asked number of notes, repeated bar by bar', () => {
    const r = newRhythm(10, 2, seeded(5));
    expect(r).toHaveLength(10);
    expect(r.slice(5).map((s) => s - 16)).toEqual(r.slice(0, 5));
    expect(newRhythm(40, 2, seeded(5), 2)).toHaveLength(16);
  });
});

describe('fitting to the chords', () => {
  const loop = melodyContext(minor.intervals, [0, 5, 2, 6], 16);

  it('moves clashing notes on beats 1 and 3 and leaves passing notes alone', () => {
    const m = Array<number>(64).fill(REST);
    m[16] = 4; // E on the F chord's downbeat: moves to F
    m[17] = 4; // a passing E stays
    m[56] = 0; // A on beat 3 of the G chord: moves to G
    const out = landOnChords(m, loop);
    expect(out[16]).toBe(5);
    expect(out[17]).toBe(4);
    expect(out[56]).toBe(1);
  });
});

describe('melody modifiers', () => {
  const m = [0, -1, 2, -1, 4, -1, -1, -1, 3, -1, -1, -1, -1, -1, 7, -1];

  it('reverses', () => {
    expect(MELODY_MODIFIERS[0]!.run(m, 7)).toEqual([...m].reverse());
  });

  it('flips upside down around the octave', () => {
    expect(MELODY_MODIFIERS[1]!.run(m, 7)[0]).toBe(7);
    expect(MELODY_MODIFIERS[1]!.run(m, 7)[14]).toBe(0);
  });

  it('shifts by one step and wraps', () => {
    const out = MELODY_MODIFIERS[2]!.run(m, 7);
    expect(out[0]).toBe(-1);
    expect(out[1]).toBe(0);
  });
});

describe('row midis', () => {
  it('starts at the root above middle C and ends an octave up', () => {
    expect(melodyRowMidis(9, minor.intervals)).toEqual([69, 71, 72, 74, 76, 77, 79, 81]);
  });
});

describe('quantizing', () => {
  it('quantizes to the 8th before, or after when that is taken', () => {
    const m = [0, 1, -1, 2, ...Array<number>(12).fill(-1)];
    expect(quantizeMelody(m, 2).slice(0, 4)).toEqual([0, -1, 1, -1]);
    // Step 3 had nowhere free before it (2 now holds step 1's note), so it moves to 4.
    expect(quantizeMelody(m, 2)[4]).toBe(2);
  });
});

describe('modifiers over several bars', () => {
  const two = [
    ...[0, -1, 2, -1, 4, -1, -1, -1, 3, -1, -1, -1, -1, -1, 7, -1],
    ...[1, -1, -1, -1, 5, -1, -1, -1, -1, -1, -1, -1, 6, -1, -1, 3],
  ];
  const mod = (name: string) => MELODY_MODIFIERS.find((m) => m.name === name)!;

  it('reverse the whole length', () => {
    expect(mod('Play it backwards').run(two, 7)).toEqual([...two].reverse());
  });

  it('reverse 8th by 8th on the 1/8 grid, keeping notes on the grid', () => {
    const out = mod('Play it backwards').run(two, 7, 2);
    expect(out).toHaveLength(32);
    expect(out[30]).toBe(0); // the first 8th becomes the last 8th
    expect(out[0]).toBe(-1); // the last 8th (step 30) was a rest
    expect(out[31]).toBe(3); // the off-16th at step 31 stays off the grid (wraps to 31)
  });

  it('shift across the bar line and wrap', () => {
    const later = mod('Start one step later').run(two, 7);
    expect(later[16]).toBe(-1);
    expect(later[17]).toBe(1);
    expect(later[0]).toBe(3);
    const later8 = mod('Start one step later').run(two, 7, 2);
    expect(later8[18]).toBe(1);
    expect(later8[1]).toBe(3);
  });

  it('clear every bar', () => {
    expect(mod('Clear').run(two, 7)).toEqual(Array(32).fill(-1));
  });

  it('flip and move up every bar', () => {
    expect(mod('Flip upside down').run(two, 7)[16]).toBe(6);
    expect(mod('Move it up a note').run(two, 7)[28]).toBe(7);
  });

  it('thin out every other note', () => {
    expect(melodyPitches(mod('Thin it out').run(two, 7))).toEqual([0, 4, 7, 5, 3]);
  });
});
