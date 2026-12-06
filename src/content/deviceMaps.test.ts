/**
 * @file src/content/deviceMaps.test.ts
 * @author Asifur Rahman
 * @description Unit tests for `src/content/deviceMaps.ts`: one map per Live synth, which maps were
 * checked against the device, a sound grid in which every area is one rectangle, and the what, why
 * and when of each section.
 */

import { describe, expect, it } from 'vitest';
import { DEVICE_MAPS, deviceMap } from './deviceMaps';
import { LIVE_SYNTHS } from './liveSynths';

describe('the device maps', () => {
  it('has one map for every Live synth', () => {
    expect(DEVICE_MAPS.map((m) => m.synth).sort()).toEqual(LIVE_SYNTHS.map((s) => s.name).sort());
    expect(() => deviceMap('Nope')).toThrow();
  });

  it('says which maps were checked against the device', () => {
    const checked = DEVICE_MAPS.filter((m) => m.checked === 'device').map((m) => m.synth);
    expect(checked.sort()).toEqual(['Analog', 'Meld', 'Wavetable']);
    for (const m of DEVICE_MAPS) {
      expect(m.note, m.synth).toMatch(m.checked === 'device' ? /^Checked against/ : /manual/);
    }
  });

  it.each(DEVICE_MAPS.map((m) => [m.synth, m] as const))('%s has a sound grid', (_, m) => {
    const columns = m.cols.split(' ').length;
    const cells = m.areas.map((row) => row.split(' '));
    for (const row of cells) expect(row).toHaveLength(columns);
    const used = new Set(cells.flat());
    const areas = m.sections.map((s) => s.area);
    expect(new Set(areas).size).toBe(areas.length);
    expect([...used].sort()).toEqual([...areas].sort());
    // Every area is one rectangle.
    for (const area of areas) {
      const at = cells.flatMap((row, r) => row.flatMap((c, col) => (c === area ? [[r, col]] : [])));
      const rows = at.map(([r]) => r!);
      const cols = at.map(([, c]) => c!);
      const size =
        (Math.max(...rows) - Math.min(...rows) + 1) * (Math.max(...cols) - Math.min(...cols) + 1);
      expect(at.length, `${m.synth} ${area}`).toBe(size);
    }
  });

  it('answers what, why and when for every section', () => {
    for (const m of DEVICE_MAPS) {
      expect(m.sections.length, m.synth).toBeGreaterThanOrEqual(4);
      for (const s of m.sections) {
        expect(s.controls.length, `${m.synth} ${s.title}`).toBeGreaterThan(0);
        for (const text of [s.what, s.why, s.when]) {
          expect(text.length, `${m.synth} ${s.title}`).toBeGreaterThan(10);
          expect(text, `${m.synth} ${s.title}`).toMatch(/[.!?]$/);
        }
      }
    }
  });
});
