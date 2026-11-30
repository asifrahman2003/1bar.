import { describe, expect, it } from 'vitest';
import {
  MELODY_GENERATORS,
  MELODY_MODIFIERS,
  REST,
  SCALES,
  generateMelody,
  melodyContext,
  melodyRowMidis,
  quantizeMelody,
} from './index';

const minor = SCALES.find((s) => s.name === 'Minor')!;

/** Deterministic pseudo-random numbers so generator tests are repeatable. */
function seeded(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

describe('melody generators', () => {
  const ctx = melodyContext(minor.intervals, 0);

  it('always produce 16 steps inside the grid', () => {
    for (const g of MELODY_GENERATORS) {
      for (let seed = 1; seed < 50; seed++) {
        const m = g.run(ctx, seeded(seed));
        expect(m).toHaveLength(16);
        for (const r of m) expect(r === -1 || (r >= 0 && r <= ctx.scaleSize)).toBe(true);
        expect(m.some((r) => r >= 0)).toBe(true);
      }
    }
  });

  it('keeps chord-tone melodies on chord tones', () => {
    const m = MELODY_GENERATORS[0]!.run(ctx, seeded(7));
    for (const r of m) if (r >= 0) expect(ctx.chordTones).toContain(r);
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

describe('multi-bar melodies', () => {
  const ctx = melodyContext(minor.intervals, 0);
  const byName = (name: string) => MELODY_GENERATORS.find((g) => g.name === name)!;

  it('fill every bar for every generator and length', () => {
    for (const g of MELODY_GENERATORS) {
      for (const bars of [1, 2, 3, 4]) {
        const m = generateMelody(g, ctx, seeded(bars * 7), bars);
        expect(m).toHaveLength(16 * bars);
        for (let b = 0; b < bars; b++)
          expect(m.slice(b * 16, b * 16 + 16).some((r) => r >= 0)).toBe(true);
      }
    }
  });

  it('repeat one bar across the length, like Duplicate Loop', () => {
    const g = byName('Chord tones');
    const one = g.run(ctx, seeded(3));
    expect(generateMelody(g, ctx, seeded(3), 3)).toEqual([...one, ...one, ...one]);
  });

  it('match the one-bar output at one bar', () => {
    for (const g of MELODY_GENERATORS) {
      expect(generateMelody(g, ctx, seeded(11), 1)).toEqual(g.run(ctx, seeded(11)));
    }
  });

  it('vary only the very last note for Repeat and vary', () => {
    const m = generateMelody(byName('Repeat and vary'), ctx, seeded(5), 2);
    const [bar1, bar2] = [m.slice(0, 16), m.slice(16)];
    expect(bar1.slice(0, 15)).toEqual(bar2.slice(0, 15));
    expect(bar1[15]).toBe(bar1[11]);
    expect(bar2[15]).toBe(ctx.chordTones[0]);
  });

  it('put every note on an 8th on the 1/8 grid', () => {
    for (const g of MELODY_GENERATORS) {
      const m = generateMelody(g, ctx, seeded(2), 2, 8);
      expect(m).toHaveLength(32);
      m.forEach((r, i) => {
        if (i % 2 === 1) expect(r).toBe(REST);
      });
      expect(m.some((r) => r >= 0)).toBe(true);
    }
  });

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
});
