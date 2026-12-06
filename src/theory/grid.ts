/**
 * @file src/theory/grid.ts
 * @author Asifur Rahman
 * @description Loop length and grid resolution for the step grids (drum sequencer, melody sketch).
 *
 * Everything is stored in 16th steps, 16 to a 4/4 bar. A loop is 1–4 bars, so
 * a row holds 16 × bars steps. The grid (1/8 or 1/16) is only the resolution
 * the user sees and edits: at 1/8 each cell edits the on-beat 16th (steps 0,
 * 2, 4 …), and notes on the other 16ths stay in the data and keep playing.
 */

/** 16th steps in one 4/4 bar. */
export const STEPS_PER_BAR = 16;

export const BAR_CHOICES = [1, 2, 3, 4] as const;
export type Bars = (typeof BAR_CHOICES)[number];

/** Grid resolution: 8 = 1/8 notes, 16 = 1/16 notes. */
export const GRID_CHOICES = [8, 16] as const;
export type GridRes = (typeof GRID_CHOICES)[number];

export const MAX_BARS: Bars = 4;

/** Whole bars between 1 and 4. */
export function clampBars(n: number): Bars {
  if (!Number.isFinite(n)) return 1;
  return Math.max(1, Math.min(MAX_BARS, Math.round(n))) as Bars;
}

/** 16th steps covered by one cell: 1 at 1/16, 2 at 1/8. */
export const stepsPerCell = (res: GridRes): number => STEPS_PER_BAR / res;

/**
 * Where a scheduler step lands in a loop of `bars` bars.
 * The scheduler counts `step` 0–15 and `bar` upwards from the start.
 */
export function loopIndex(bar: number, step: number, bars: number): number {
  const len = STEPS_PER_BAR * Math.max(1, Math.floor(bars));
  const abs = bar * STEPS_PER_BAR + step;
  // The double modulo keeps the index in range for negative steps too.
  return ((abs % len) + len) % len;
}

/** One bar repeated `bars` times. */
export function repeatBar<T>(bar: readonly T[], bars: number): T[] {
  const out: T[] = [];
  for (let b = 0; b < bars; b++) out.push(...bar.slice(0, STEPS_PER_BAR));
  return out;
}

/**
 * Change a row's length to `bars` bars, like Live's Duplicate Loop:
 * - shortening drops the bars past the new end;
 * - lengthening repeats the existing bars into the new ones (1 → 2 copies bar 1,
 *   2 → 4 copies bars 1–2, 2 → 3 copies bar 1 into bar 3).
 * Rows that are not a whole number of bars are padded with `fill` first.
 */
export function resizeLoop<T>(row: readonly T[], bars: number, fill: T): T[] {
  const len = STEPS_PER_BAR * clampBars(bars);
  const wholeBars = Math.max(1, Math.ceil(row.length / STEPS_PER_BAR));
  const src = Array.from({ length: wholeBars * STEPS_PER_BAR }, (_, i) =>
    i < row.length ? row[i]! : fill,
  );
  return Array.from({ length: len }, (_, i) => src[i % src.length]!);
}

/** The step each visible cell edits: every 16th at 1/16, every other one at 1/8. */
export function cellSteps(bars: number, res: GridRes): number[] {
  const per = stepsPerCell(res);
  const out: number[] = [];
  for (let s = 0; s < STEPS_PER_BAR * bars; s += per) out.push(s);
  return out;
}

/** Bar (from 0), beat (1–4) and 16th within the beat (1–4) of an absolute step. */
export function stepPosition(step: number): { bar: number; beat: number; sixteenth: number } {
  const inBar = step % STEPS_PER_BAR;
  return {
    bar: Math.floor(step / STEPS_PER_BAR),
    beat: Math.floor(inBar / 4) + 1,
    sixteenth: (inBar % 4) + 1,
  };
}

/**
 * Position of a step as Live's piano roll counts it: "bar.beat", or
 * "bar.beat.sixteenth" between the beats. "2.3" is bar 2 beat 3, "2.3.2" the
 * second 16th of that beat.
 */
export function positionName(step: number): string {
  const { bar, beat, sixteenth } = stepPosition(step);
  return `${bar + 1}.${beat}${sixteenth > 1 ? `.${sixteenth}` : ''}`;
}

/**
 * Steps inside a cell that the cell does not edit (the off-16th at 1/8).
 * Empty at 1/16.
 */
export function hiddenSteps(cellStep: number, res: GridRes): number[] {
  const per = stepsPerCell(res);
  return Array.from({ length: per - 1 }, (_, i) => cellStep + i + 1);
}
