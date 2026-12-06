/**
 * @file src/theory/automation.ts
 * @author Asifur Rahman
 * @description Automation shapes as pure functions of time.
 *
 * A shape takes a position from 0 (the start) to 1 (the end) and returns a
 * level from 0 (the bottom of the lane) to 1 (the top). The drawings on the
 * Arrange page and the "Hear it" player are both made from these functions,
 * so what you see is what you hear.
 *
 * The page plays every shape across two bars of 4/4, so a quarter of the
 * shape is two beats and an eighth is one beat.
 */

export type ShapeFn = (t: number) => number;

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));

/** Guards against float error when a position sits right on an edge. */
const EDGE = 1e-9;

/** Which of `count` equal slices a position falls in, 0-based. The end belongs to the last slice. */
const slice = (t: number, count: number): number =>
  Math.min(count - 1, Math.floor(clamp01(t) * count + EDGE));

/** How far through its slice a position is, 0–1. */
const within = (t: number, count: number): number => {
  const x = clamp01(t) * count;
  return clamp01(x - slice(t, count));
};

// ---------------------------------------------------------------------------
// Builds
// ---------------------------------------------------------------------------

/** A straight line from the bottom to the top. */
export const ramp: ShapeFn = (t) => clamp01(t);

/** Stays low, then climbs steeply at the end. */
export const lateRush: ShapeFn = (t) => clamp01(t) ** 3;

/** Climbs steeply at first, then levels off. */
export const earlyRush: ShapeFn = (t) => 1 - (1 - clamp01(t)) ** 3;

/** Slow, fast in the middle, slow again. */
export const sCurve: ShapeFn = (t) => {
  const x = clamp01(t);
  // Smootherstep, 6x⁵ − 15x⁴ + 10x³: flat at both ends.
  return x * x * x * (x * (x * 6 - 15) + 10);
};

/** How many flat steps the Steps shape has. */
export const STEP_COUNT = 4;

/** Four flat steps, each one higher than the last. */
export const steps: ShapeFn = (t) => slice(t, STEP_COUNT) / (STEP_COUNT - 1);

// ---------------------------------------------------------------------------
// Releases and throws
// ---------------------------------------------------------------------------

/** Where Snap back, Hold then drop and Spike make their move: the last two beats of two bars. */
export const SNAP_AT = 0.75;

/** Rises to the top, then falls straight to zero and stays there. */
export const snapBack: ShapeFn = (t) => {
  const x = clamp01(t);
  return x + EDGE >= SNAP_AT ? 0 : x / SNAP_AT;
};

/** A straight line from the top to the bottom. */
export const fall: ShapeFn = (t) => 1 - clamp01(t);

/** Stays at the top, then cuts to zero. */
export const holdThenDrop: ShapeFn = (t) => (clamp01(t) + EDGE >= SNAP_AT ? 0 : 1);

/** Stays at the top, dips to zero in the second half and comes back. */
export const dipAndReturn: ShapeFn = (t) => {
  const x = clamp01(t);
  if (x <= 0.5) return 1;
  return 1 - Math.sin(Math.PI * ((x - 0.5) / 0.5)) ** 2;
};

/** Up to the top at the halfway point, then back down. */
export const riseAndFall: ShapeFn = (t) => {
  const x = clamp01(t);
  return x <= 0.5 ? x * 2 : (1 - x) * 2;
};

/** How long the spike stays up: one beat of the two bars. */
export const SPIKE_LENGTH = 0.125;

/** Sits at zero, jumps to the top for one beat, then goes straight back. */
export const spike: ShapeFn = (t) => {
  const x = clamp01(t) + EDGE;
  return x >= SNAP_AT && x < SNAP_AT + SPIKE_LENGTH ? 1 : 0;
};

// ---------------------------------------------------------------------------
// Rhythmic
// ---------------------------------------------------------------------------

/** How many times the Wobble goes up and down: once every two beats. */
export const WOBBLE_CYCLES = 4;

/** A wave around the middle. */
export const wobble: ShapeFn = (t) =>
  clamp01(0.5 + 0.45 * Math.sin(2 * Math.PI * WOBBLE_CYCLES * clamp01(t)));

/** How many ramps the Sawtooth has: one per beat. */
export const SAW_CYCLES = 8;

/** A ramp that climbs and resets on every beat. */
export const sawtooth: ShapeFn = (t) => within(t, SAW_CYCLES);

/** How many on/off chops the Gate has: on for an 8th note, off for an 8th note. */
export const GATE_CYCLES = 8;

/** On and off in equal halves. */
export const gate: ShapeFn = (t) => (within(t, GATE_CYCLES) + EDGE < 0.5 ? 1 : 0);

/**
 * The Stutter's three stages: where each starts and how many on/off chops it
 * fits into a quarter of the shape. Over two bars that is quarter-note chops
 * for a bar, then 8ths for two beats, then 16ths for the last two beats.
 */
export const STUTTER_STAGES: readonly { from: number; to: number; chops: number }[] = [
  { from: 0, to: 0.5, chops: 4 },
  { from: 0.5, to: 0.75, chops: 4 },
  { from: 0.75, to: 1, chops: 8 },
];

/** On/off chops that get faster towards the end. */
export const stutter: ShapeFn = (t) => {
  const x = clamp01(t);
  const stage =
    STUTTER_STAGES.find((s) => x + EDGE >= s.from && x + EDGE < s.to) ?? STUTTER_STAGES.at(-1);
  if (!stage) return 0;
  const local = (x - stage.from) / (stage.to - stage.from);
  return within(local, stage.chops) + EDGE < 0.5 ? 1 : 0;
};

/** The levels Random steps holds, one per 8th note. Fixed, so the drawing and the sound never change. */
export const RANDOM_LEVELS: readonly number[] = [
  0.3, 0.8, 0.15, 0.6, 1, 0.4, 0.7, 0.1, 0.9, 0.5, 0.25, 0.75, 0, 0.65, 0.35, 0.95,
];

/** Jumps to a new level on every 8th note and holds it. */
export const randomSteps: ShapeFn = (t) => RANDOM_LEVELS[slice(t, RANDOM_LEVELS.length)] ?? 0;

// ---------------------------------------------------------------------------
// Sampling, drawing and describing
// ---------------------------------------------------------------------------

/** `count + 1` evenly spaced levels, from the start to the end of the shape. */
export function sampleShape(fn: ShapeFn, count: number): number[] {
  const n = Math.max(1, Math.floor(count));
  return Array.from({ length: n + 1 }, (_, i) => clamp01(fn(i / n)));
}

export interface PathBox {
  width: number;
  height: number;
  /** Space kept free above and below the line. */
  pad: number;
  /** How many slices the shape is cut into. Use a multiple of 64 so every jump lands on a slice. */
  samples: number;
}

/** The lane the Arrange page draws in. */
export const SHAPE_BOX: PathBox = { width: 200, height: 60, pad: 6, samples: 192 };

/** A level change this big between two samples is drawn as a vertical jump. */
const JUMP = 0.2;

const num = (v: number): string => String(Math.round(v * 100) / 100);

/**
 * An SVG path for a shape. Jumps are drawn as true vertical lines, and points
 * on a straight run are dropped so a ramp is one line.
 */
export function shapePath(fn: ShapeFn, box: PathBox = SHAPE_BOX): string {
  const levels = sampleShape(fn, box.samples);
  const n = levels.length - 1;
  const x = (i: number) => (i / n) * box.width;
  const y = (v: number) => box.height - box.pad - v * (box.height - 2 * box.pad);

  const points: [number, number][] = [];
  levels.forEach((v, i) => {
    const prev = levels[i - 1];
    // A jump: carry the line on to this position, then go straight up or down.
    if (prev !== undefined && Math.abs(v - prev) >= JUMP) {
      const before = levels[i - 2] ?? prev;
      const slope = Math.abs(prev - before) >= JUMP ? 0 : prev - before;
      points.push([x(i), y(clamp01(prev + slope))]);
    }
    points.push([x(i), y(v)]);
  });

  const kept = points.filter((p, i) => {
    const a = points[i - 1];
    const b = points[i + 1];
    if (!a || !b) return true;
    // Keep the point unless it sits on the straight line between its neighbours.
    const cross = (p[0] - a[0]) * (b[1] - a[1]) - (p[1] - a[1]) * (b[0] - a[0]);
    return Math.abs(cross) > 1e-4;
  });

  return kept.map(([px, py], i) => `${i === 0 ? 'M' : 'L'}${num(px)} ${num(py)}`).join(' ');
}

const levelName = (v: number): string => (v < 1 / 3 ? 'low' : v > 2 / 3 ? 'high' : 'in the middle');

/** Where a shape starts and ends, in words, for screen readers. */
export function describeEnds(fn: ShapeFn): string {
  return `Starts ${levelName(clamp01(fn(0)))}, ends ${levelName(clamp01(fn(1)))}.`;
}
