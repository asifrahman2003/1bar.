/**
 * @file src/content/stabs.test.ts
 * @author Asifur Rahman
 * @description Unit tests for `src/content/stabs.ts`: the stab rows stay inside one bar with unique
 * ids, the off-beat stabs fall between the kicks, and `stepPosition` writes positions as Live does
 * (1.1.1).
 */

import { describe, expect, it } from 'vitest';
import { STAB_ROWS, stepPosition } from './stabs';

describe('stab rows', () => {
  it('one held chord, then stabs one sixteenth long', () => {
    expect(STAB_ROWS[0]!.len).toBeGreaterThan(8);
    for (const r of STAB_ROWS.slice(1)) expect(r.len).toBe(1);
  });

  it('every hit is inside the bar and the rows have their own ids', () => {
    for (const r of STAB_ROWS)
      for (const h of r.hits) expect(h + r.len, r.name).toBeLessThanOrEqual(16);
    expect(new Set(STAB_ROWS.map((r) => r.id)).size).toBe(STAB_ROWS.length);
  });

  it('the off-beat stabs fall between the kicks', () => {
    const offbeat = STAB_ROWS.find((r) => r.name === 'Off-beat stabs')!;
    for (const h of offbeat.hits) expect(h % 4).toBe(2);
  });

  it('writes positions as Live does', () => {
    expect(stepPosition(0)).toBe('1.1.1');
    expect(stepPosition(2)).toBe('1.1.3');
    expect(stepPosition(14)).toBe('1.4.3');
  });
});
