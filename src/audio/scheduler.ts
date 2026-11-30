/**
 * Look-ahead step scheduler (the "tale of two clocks" pattern).
 *
 * A coarse JS timer wakes up every `intervalMs` and schedules every step that
 * falls inside the next `lookahead` seconds on the precise audio clock. Tempo is
 * read on every step through `stepDuration()`, so BPM changes apply at once and
 * callbacks never act on stale settings.
 */
export interface StepSchedulerOptions {
  /** Current audio time in seconds, usually `() => ac.currentTime`. */
  now: () => number;
  /** Length of one step in seconds, read fresh for each step. */
  stepDuration: () => number;
  /** Called once per step with its exact start time. */
  onStep: (step: number, bar: number, time: number) => void;
  stepsPerBar?: number;
  lookahead?: number;
  intervalMs?: number;
  timers?: {
    setInterval: (fn: () => void, ms: number) => unknown;
    clearInterval: (id: unknown) => void;
  };
}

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

  start(delay = 0.08): void {
    if (this.timer !== null) return;
    this.nextTime = this.o.now() + delay;
    this.step = 0;
    this.bar = 0;
    this.timer = this.o.timers.setInterval(() => this.tick(), this.o.intervalMs);
    this.tick();
  }

  stop(): void {
    if (this.timer === null) return;
    this.o.timers.clearInterval(this.timer);
    this.timer = null;
  }

  /** Schedules everything inside the look-ahead window. Public for tests. */
  tick(): void {
    if (this.timer === null) return;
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
