/**
 * @file src/theory/position.ts
 * @author Asifur Rahman
 * @description Positions written the way Ableton Live's piano roll and arrangement ruler write
 * them: bar.beat for beats (1.1, 1.2, 1.3, 1.4, 2.1 …) and bar.beat.sixteenth for 16ths (1.1.1,
 * 1.1.2 …). Everything is 1-based. Bars are 16 sixteenth-steps in 4/4.
 */

/** "1.3" for the third beat of bar 1. `beat` is 0-based across the whole loop. */
export function beatLabel(beat: number): string {
  return `${Math.floor(beat / 4) + 1}.${(beat % 4) + 1}`;
}

/** "2.3.2" for the second 16th of beat 3 in bar 2. `step` is a 0-based 16th across the loop. */
export function stepLabel(step: number): string {
  const beat = Math.floor(step / 4);
  return `${beatLabel(beat)}.${(step % 4) + 1}`;
}

/**
 * A ruler label the way Live's piano roll writes it: the bar number alone on the
 * downbeat, then bar.beat — 1, 1.2, 1.3, 1.4, 2, 2.2 …
 */
export function rulerLabel(beat: number): string {
  return beat % 4 === 0 ? String(Math.floor(beat / 4) + 1) : beatLabel(beat);
}

/** Ruler labels for a number of bars, like Live: 1, 1.2, 1.3, 1.4, 2, 2.2 … */
export function beatLabels(bars: number): string[] {
  return Array.from({ length: bars * 4 }, (_, i) => rulerLabel(i));
}
