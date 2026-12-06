/**
 * @file src/content/stepGrid.ts
 * @author Asifur Rahman
 * @description Copy for the Length and Grid options shared by the step grids: the drum sequencer
 * and the melody sketch.
 */

/** Copy for the Length and Grid options on the drum sequencer and the melody sketch. */
export const STEP_GRID_COPY = {
  length: 'Length',
  bars: 'bars',
  grid: 'Grid',
  /** Shown once the loop is longer than a bar, and as the Length tooltip. */
  copyHint: 'New bars start as a copy, like Duplicate Loop in Live.',
  /** Shown on the 1/8 grid when some notes sit on the 16ths in between. */
  hiddenHint:
    'Dots mark 1/16 notes between the 1/8 cells. They still play. Switch to 1/16 to edit them.',
  /** Added to a 1/8 cell's name when a 1/16 note follows it. */
  hiddenNote: 'plus a 1/16 note after it',
} as const;
