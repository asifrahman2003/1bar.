/**
 * @file src/components/mix/eqCurve.test.ts
 * @author Asifur Rahman
 * @description Vitest tests for eqCurve.ts: gain at key frequencies and the shape and bounds of the
 * SVG path.
 */

import { describe, expect, it } from 'vitest';
import { eqCurvePath, eqGainAt } from './eqCurve';
import { EQ_TRACKS } from '@/content/mix';

describe('EQ curve', () => {
  const kick = EQ_TRACKS[0]!.bands;

  it('cuts below the high-pass and peaks at a bell', () => {
    expect(eqGainAt(kick, 20)).toBeLessThan(-5);
    expect(eqGainAt(kick, 300)).toBeLessThan(-3);
    expect(eqGainAt(kick, 3500)).toBeGreaterThan(2.5);
  });

  it('draws 101 points across the 400-wide box and stays inside it', () => {
    for (const t of EQ_TRACKS) {
      const d = eqCurvePath(t.bands);
      const pts = d.split(/[ML]/).filter(Boolean);
      expect(pts).toHaveLength(101);
      for (const p of pts) {
        const y = Number(p.trim().split(' ')[1]);
        expect(y).toBeGreaterThanOrEqual(4);
        expect(y).toBeLessThanOrEqual(116);
      }
      expect(d.startsWith('M0 ')).toBe(true);
      expect(d).toContain('L400 ');
    }
  });
});
