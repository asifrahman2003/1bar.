/**
 * @file src/audio/scheduler.test.ts
 * @author Asifur Rahman
 * @description Unit tests for `StepScheduler`: step spacing, the look-ahead window, bar
 * counting, live tempo changes and stopping.
 *
 * The clock and timers are driven by hand, so no real time passes.
 */
import { describe, expect, it } from 'vitest';
import { StepScheduler, sixteenth } from './scheduler';

function harness(bpm: { v: number }) {
  let time = 0;
  const steps: { step: number; bar: number; time: number }[] = [];
  const timers = { setInterval: () => 1, clearInterval: () => {} };
  const s = new StepScheduler({
    now: () => time,
    stepDuration: () => sixteenth(bpm.v),
    onStep: (step, bar, t) => steps.push({ step, bar, time: t }),
    timers,
  });
  return {
    s,
    steps,
    advance(to: number) {
      time = to;
      s.tick();
    },
  };
}

describe('StepScheduler', () => {
  it('schedules steps exactly one 16th apart at 120 BPM', () => {
    const h = harness({ v: 120 });
    h.s.start(0);
    h.advance(1);
    const gaps = h.steps.slice(1).map((x, i) => x.time - h.steps[i]!.time);
    for (const g of gaps) expect(g).toBeCloseTo(0.125, 6);
  });

  it('only schedules inside the look-ahead window', () => {
    const h = harness({ v: 120 });
    h.s.start(0);
    h.advance(0.5);
    const last = h.steps[h.steps.length - 1]!;
    expect(last.time).toBeLessThan(0.5 + 0.12);
  });

  it('counts bars every 16 steps', () => {
    const h = harness({ v: 120 });
    h.s.start(0);
    h.advance(2.1); // one bar at 120 BPM is 2 s
    const firstOfBar2 = h.steps.find((x) => x.bar === 1)!;
    expect(firstOfBar2.step).toBe(0);
    expect(firstOfBar2.time).toBeCloseTo(2, 6);
  });

  it('picks up a tempo change on the next step', () => {
    const bpm = { v: 120 };
    const h = harness(bpm);
    h.s.start(0);
    h.advance(0.5);
    const n = h.steps.length;
    bpm.v = 60;
    h.advance(2);
    const after = h.steps.slice(n);
    const gap = after[1]!.time - after[0]!.time;
    expect(gap).toBeCloseTo(0.25, 6);
  });

  it('stops scheduling after stop()', () => {
    const h = harness({ v: 120 });
    h.s.start(0);
    h.advance(0.5);
    h.s.stop();
    const n = h.steps.length;
    h.advance(5);
    expect(h.steps.length).toBe(n);
  });
});
