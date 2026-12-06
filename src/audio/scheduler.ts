/**
 * @file src/audio/scheduler.ts
 * @author Asifur Rahman
 * @description Look-ahead step scheduler (the "tale of two clocks" pattern). Exports
 * `StepScheduler` and the `sixteenth()` step-length helper.
 *
 * A coarse JS timer wakes up every `intervalMs` and schedules every step that
 * falls inside the next `lookahead` seconds on the precise audio clock. Tempo is
 * read on every step through `stepDuration()`, so BPM changes apply at once and
 * callbacks never act on stale settings.
 */

/** Options for `StepScheduler`. Times are in seconds except `intervalMs`. */
export interface StepSchedulerOptions {
  /** Current audio time in seconds, usually `() => ac.currentTime`. */
  now: () => number;
  /** Length of one step in seconds, read fresh for each step. */
  stepDuration: () => number;
  /** Called once per step with its exact start time. */
  onStep: (step: number, bar: number, time: number) => void;
  /** Steps in one bar. Default 16 (sixteenths in 4/4). */
  stepsPerBar?: number;
  /** How far ahead to schedule, in seconds. Default 0.12. */
  lookahead?: number;
  /** How often the JS timer wakes, in milliseconds. Default 25. */
  intervalMs?: number;
  /** Timer functions, swappable so tests can drive the clock by hand. */
  timers?: {
    setInterval: (fn: () => void, ms: number) => unknown;
    clearInterval: (id: unknown) => void;
  };
}

/** Calls `onStep` once per step, on time, while running. Steps wrap every bar. */
export class StepScheduler {
  private nextTime = 0;
  private step = 0;
  private bar = 0;
  private timer: unknown = null;
  private readonly o: Required<StepSchedulerOptions>;

  constructor(opts: StepSchedulerOptions) {
    this.o = {
      stepsPerBar: 16,
      lookahead: 0.12,
      intervalMs: 25,
      timers: {
        setInterval: (fn, ms) => setInterval(fn, ms),
        clearInterval: (id) => clearInterval(id as ReturnType<typeof setInterval>),
      },
      ...opts,
    };
  }

  get running(): boolean {
    return this.timer !== null;
  }

  /**
   * Starts at step 0 of bar 0, `delay` seconds from now. The small delay gives the first
   * notes time to be scheduled before they are due.
   */
  start(delay = 0.08): void {
    if (this.timer !== null) return;
    this.nextTime = this.o.now() + delay;
    this.step = 0;
    this.bar = 0;
    this.timer = this.o.timers.setInterval(() => this.tick(), this.o.intervalMs);
    // Schedule the first window now rather than waiting for the first timer tick.
    this.tick();
  }

  /** Stops scheduling. Notes already handed to the audio clock still play. */
  stop(): void {
    if (this.timer === null) return;
    this.o.timers.clearInterval(this.timer);
    this.timer = null;
  }

  /** Schedules everything inside the look-ahead window. Public for tests. */
  tick(): void {
    if (this.timer === null) return;
    // The window overlaps the next tick (120 ms vs 25 ms), so a late timer never drops a step.
    while (this.nextTime < this.o.now() + this.o.lookahead) {
      this.o.onStep(this.step, this.bar, this.nextTime);
      this.nextTime += this.o.stepDuration();
      this.step = (this.step + 1) % this.o.stepsPerBar;
      if (this.step === 0) this.bar++;
    }
  }
}

/** Seconds per 16th note at a tempo. */
export const sixteenth = (bpm: number): number => 60 / bpm / 4;
