import { describe, expect, it } from 'vitest';
import { BUILD_CURVES, TECHNIQUES, TENSION_ROWS } from './arrange';

describe('what creates tension', () => {
  it("has the six techniques from the owner's notes, each with what it does", () => {
    expect(TENSION_ROWS.map((r) => r.technique)).toEqual([
      'Riser',
      'Filter automation',
      'Drum rolls',
      'Repeating melody',
      'Removing bass/kick',
      'Brief silence',
    ]);
    for (const r of TENSION_ROWS) expect(r.what.length).toBeGreaterThan(10);
  });

  it('only points at lanes the build demo draws', () => {
    const lanes = ['Kick', 'Snare roll', ...BUILD_CURVES.map((c) => c.name)];
    for (const r of TENSION_ROWS)
      if (r.demoLane)
        expect(
          lanes.some((l) => r.demoLane!.startsWith(l)),
          r.demoLane,
        ).toBe(true);
  });
});

it('has one phrasing card, not two', () => {
  expect(TECHNIQUES.filter((c) => /every 8 bars/i.test(c.title))).toHaveLength(1);
});
