/**
 * @file src/audio/swing.ts
 * @author Asifur Rahman
 * @description 16th-note swing for the drum machine: how late each step plays for a given
 * swing amount.
 *
 * Swing is a percentage, like a groove's Amount in Live:
 * - 0% is straight: every 16th lands on the grid.
 * - 100% is a full triplet shuffle: each pair of 16ths becomes two-thirds and
 *   one-third of an 8th note, so the off-16th lands a third of a step late.
 *
 * Only the off-16ths move (steps 1, 3, 5 … counting from 0, the "e" and "a" of
 * each beat). The downbeats and the "and"s stay where they are.
 */

/** The largest swing amount, in percent: a full triplet shuffle. */
export const MAX_SWING = 100;

/** Clamp and round a swing amount to a whole percentage between 0 and 100. */
export const clampSwing = (amount: number): number =>
  Number.isFinite(amount) ? Math.max(0, Math.min(MAX_SWING, Math.round(amount))) : 0;

/** True for the off-16ths, the steps that swing delays. */
// Math.abs so a negative step (counting backwards) still reads correctly.
export const isOffSixteenth = (step: number): boolean => Math.abs(step) % 2 === 1;

/**
 * How late a step plays, in seconds.
 *
 * @param step 16th step in the bar (0–15).
 * @param stepDuration length of one 16th in seconds.
 * @param amount swing in percent, 0–100.
 */
export function swingDelay(step: number, stepDuration: number, amount: number): number {
  if (!isOffSixteenth(step)) return 0;
  // A full triplet shuffle puts the off-16th a third of a step late.
  return (clampSwing(amount) / MAX_SWING) * (stepDuration / 3);
}
