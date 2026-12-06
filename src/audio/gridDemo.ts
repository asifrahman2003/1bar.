/**
 * @file src/audio/gridDemo.ts
 * @author Asifur Rahman
 * @description The "Beats, bars and the grid" demos on the Drums page: two bars of a grid
 * (1/4, 1/8, 1/16, 1/32 or a triplet grid) over a kick on every beat, or a chord
 * rhythm on the 1/16 grid over the same kick.
 *
 * The timing maths is pure and exported for tests. The player uses the shared
 * look-ahead StepScheduler and reads the tempo, key and chord settings from the
 * stores on every step.
 */
import { getAudioContext, masterBus } from './context';
import { StepScheduler } from './scheduler';
import { chordStab, clap, kick, noiseHit } from './voices';
import { claimPlayback, releasePlayback } from './exclusive';
import { diatonicChords } from '@/theory/chords';
import { SCALES } from '@/theory/scales';
import { useTransport } from '@/store/transport';
import { useChords } from '@/store/chords';

// ---------------------------------------------------------------------------
// Pure timing maths
// ---------------------------------------------------------------------------

/** What a demo plays. */
export type GridDemo =
  /** A tick on every step of a grid with `steps` steps per bar. */
  | { kind: 'grid'; steps: number }
  /** A chord on these 16th steps, held for `len` 16ths (default 1). */
  | { kind: 'rhythm'; hits: readonly number[]; len?: number }
  /** A clap on these 16th steps, over a kick on every beat and quiet 8th-note hats. */
  | { kind: 'perc'; hits: readonly number[] };

/** Every demo plays two bars and stops. */
export const DEMO_BARS = 2;

/** Beats in a bar of 4/4. */
export const BEATS_PER_BAR = 4;

/** Fallback chord (A minor, A2 C3 E3 A3 in Live's octave numbers). */
export const FALLBACK_CHORD: readonly number[] = [57, 60, 64, 69];

/** Seconds in one bar of 4/4. */
export const barSeconds = (bpm: number): number => (BEATS_PER_BAR * 60) / bpm;

/** Seconds per step on a grid with `stepsPerBar` steps. */
export const gridStepDuration = (bpm: number, stepsPerBar: number): number =>
  barSeconds(bpm) / stepsPerBar;

/** Steps per beat: 1/4 = 1, 1/8 = 2, 1/16 = 4, 1/8 triplet = 3, 1/16 triplet = 6. */
export const stepsPerBeat = (stepsPerBar: number): number => stepsPerBar / BEATS_PER_BAR;

/** Steps per bar the demo runs on. Chord rhythms always use the 1/16 grid. */
export const demoSteps = (demo: GridDemo): number => (demo.kind === 'grid' ? demo.steps : 16);

/** True when a step lands on a beat (where the kick is). */
export const isBeatStep = (step: number, stepsPerBar: number): boolean =>
  step % stepsPerBeat(stepsPerBar) === 0;

/** Start of a step, in seconds from the start of the bar. */
export const stepOffset = (step: number, bpm: number, stepsPerBar: number): number =>
  step * gridStepDuration(bpm, stepsPerBar);

/** A step's place in the bar as beat (1–4) and subdivision within the beat (1-based). */
export function beatPosition(step: number, stepsPerBar: number): { beat: number; sub: number } {
  const per = stepsPerBeat(stepsPerBar);
  return { beat: Math.floor(step / per) + 1, sub: (step % per) + 1 };
}

/** What sounds on one step of a demo. */
export interface StepEvents {
  kick: boolean;
  /** Hat level, or null for no hat. Louder on the beat. */
  hat: number | null;
  /** Chord length in seconds, or null for no chord. */
  chord: number | null;
  /** Clap level, or null for no clap. */
  clap: number | null;
}

/**
 * Events for one step. Ported from the prototype's playGrid: the grid ticks
 * every step (accented on the beat), chord rhythms play 92% of their length
 * with a 0.14 s minimum, and the kick plays every beat in both.
 */
export function gridStepEvents(demo: GridDemo, step: number, bpm: number): StepEvents {
  const steps = demoSteps(demo);
  const onBeat = isBeatStep(step, steps);
  if (demo.kind === 'grid') {
    return { kick: onBeat, hat: onBeat ? 0.45 : 0.22, chord: null, clap: null };
  }
  if (demo.kind === 'perc') {
    return {
      kick: onBeat,
      hat: step % 2 === 0 ? 0.16 : null,
      chord: null,
      clap: demo.hits.includes(step) ? 0.75 : null,
    };
  }
  const hit = demo.hits.includes(step);
  const len = demo.len ?? 1;
  return {
    kick: onBeat,
    hat: null,
    chord: hit ? Math.max(0.14, len * gridStepDuration(bpm, 16) * 0.92) : null,
    clap: null,
  };
}

/** A step as scheduled: when it starts on the audio clock and how long it lasts. */
export interface StepMark {
  step: number;
  time: number;
  dur: number;
}

/**
 * Where the playhead is, as a fraction of the bar (0–1), given the steps that
 * have been scheduled. Returns null before the first step starts or after the
 * last one ends.
 */
export function playheadFraction(
  now: number,
  marks: readonly StepMark[],
  stepsPerBar: number,
): number | null {
  // The latest step that has started. Marks can be ahead of `now`: they are scheduled early.
  let cur: StepMark | undefined;
  for (const m of marks) if (m.time <= now && (!cur || m.time >= cur.time)) cur = m;
  if (!cur) return null;
  const into = (now - cur.time) / cur.dur;
  const last = marks.every((m) => m.time <= cur.time);
  if (into >= 1 && last) return null;
  return Math.min(1, (cur.step + Math.min(1, into)) / stepsPerBar);
}

// ---------------------------------------------------------------------------
// Player
// ---------------------------------------------------------------------------

interface Run {
  id: string;
  demo: GridDemo;
  steps: number;
  marks: StepMark[];
  ac: AudioContext;
}

let scheduler: StepScheduler | null = null;
let run: Run | null = null;
let endTimer: ReturnType<typeof setTimeout> | null = null;
const listeners = new Set<() => void>();

const emit = () => listeners.forEach((l) => l());

/** The I chord of the current key, using the Chords page's chord type and House stack. */
function demoChord(): readonly number[] {
  const t = useTransport.getState();
  const c = useChords.getState();
  const scale = SCALES[t.scaleIndex];
  if (!scale) return FALLBACK_CHORD;
  const chord = diatonicChords(t.root, scale, { type: c.chordType, doubleRoot: c.doubleRoot })[0];
  return chord?.midi ?? FALLBACK_CHORD;
}

/** Stop the demo that is playing, if any. */
export function stopGridDemo(): void {
  releasePlayback('grid');
  scheduler?.stop();
  scheduler = null;
  if (endTimer) clearTimeout(endTimer);
  endTimer = null;
  const was = run;
  run = null;
  if (was) emit();
}

/** Play two bars of a demo. `id` tells the UI which demo is running. */
export function startGridDemo(id: string, demo: GridDemo): void {
  const ac = getAudioContext();
  if (!ac) return;
  stopGridDemo();
  claimPlayback('grid', stopGridDemo);
  const dest = masterBus(ac);
  const steps = demoSteps(demo);
  const current: Run = { id, demo, steps, marks: [], ac };
  run = current;

  const sched = new StepScheduler({
    now: () => ac.currentTime,
    stepsPerBar: steps,
    stepDuration: () => gridStepDuration(useTransport.getState().bpm, steps),
    onStep: (step, bar, time) => {
      if (run !== current) return;
      if (bar >= DEMO_BARS) {
        // Two bars are scheduled. Stop scheduling and end the run when they finish.
        sched.stop();
        if (!endTimer)
          endTimer = setTimeout(
            () => {
              endTimer = null;
              if (run === current) stopGridDemo();
            },
            // `time` is when bar 3 would start, i.e. when the last step ends; ms, plus a margin.
            Math.max(0, (time - ac.currentTime) * 1000) + 60,
          );
        return;
      }
      const bpm = useTransport.getState().bpm;
      const dur = gridStepDuration(bpm, steps);
      current.marks.push({ step, time, dur });
      // Keep the list short; the playhead only needs the recent steps.
      if (current.marks.length > 64) current.marks.shift();
      try {
        const ev = gridStepEvents(demo, step, bpm);
        if (ev.kick) kick(ac, time, 0.8, dest);
        if (ev.hat !== null) noiseHit(ac, time, 'highpass', 8000, 0.03, ev.hat, dest);
        if (ev.chord !== null) chordStab(ac, time, demoChord(), ev.chord, 0.9, dest);
        if (ev.clap !== null) clap(ac, time, ev.clap, dest);
      } catch (e) {
        console.error(e);
      }
    },
  });
  scheduler = sched;
  sched.start();
  emit();
}

/** Start the demo, or stop it if it is the one already playing. */
export function toggleGridDemo(id: string, demo: GridDemo): void {
  if (run?.id === id) stopGridDemo();
  else startGridDemo(id, demo);
}

/** Id of the running demo, or null. Stable between changes, for useSyncExternalStore. */
export function gridDemoId(): string | null {
  return run?.id ?? null;
}

/** Subscribe to start and stop. Returns an unsubscribe function. */
export function subscribeGridDemo(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Playhead position (0–1 across the bar) of the running demo, for a rAF loop. */
export function gridDemoPlayhead(): number | null {
  if (!run) return null;
  return playheadFraction(run.ac.currentTime, run.marks, run.steps);
}
