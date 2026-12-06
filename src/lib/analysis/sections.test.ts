/**
 * @file src/lib/analysis/sections.test.ts
 * @author Asifur Rahman
 * @description Unit tests for `sections`: finding breakdowns, drops, builds and intros
 * from bar features, ignoring a track that barely changes, and averaging frames into bars.
 */
import { describe, expect, it } from 'vitest';
import { barFeatures, detectSections, type BarFeatures } from './sections';
import type { FrameFeatures } from './spectrum';

/** Bar features for a list of [bars, energy dB, low-end dB, centroid Hz] parts, with a little wobble. */
function bars(parts: [number, number, number, number][]): BarFeatures {
  const f: BarFeatures = { start: [], energy: [], low: [], bright: [] };
  let i = 0;
  for (const [n, e, l, c] of parts) {
    for (let b = 0; b < n; b++, i++) {
      const wobble = Math.sin(i * 1.7) * 0.4;
      f.start.push(i * 2);
      f.energy.push(e + wobble);
      f.low.push(l + wobble);
      f.bright.push(c * (1 + wobble * 0.02));
    }
  }
  return f;
}

describe('sections', () => {
  it('finds a breakdown (low-end dip) and the drop that returns', () => {
    const f = bars([
      [16, -18, -24, 1500], // intro: drums, little bass
      [32, -10, -12, 2200], // drop
      [16, -16, -30, 2500], // breakdown: no kick or bass
      [32, -10, -12, 2200], // drop
      [16, -18, -24, 1500], // outro
    ]);
    const s = detectSections(f);
    expect(s.map((x) => x.label)).toEqual(['Intro', 'Drop', 'Breakdown', 'Drop', 'Outro']);
    expect(s.map((x) => x.start)).toEqual([0, 16, 48, 64, 96]);
    expect(s[s.length - 1]!.end).toBe(112);
  });

  it('calls a rising dip before a drop a build', () => {
    const f = bars([
      [16, -10, -12, 2200],
      [8, -22, -30, 1800],
      [8, -14, -30, 3200], // energy and brightness climb
      [16, -10, -12, 2200],
    ]);
    // Make the second dip a steady rise.
    for (let b = 16; b < 32; b++) f.energy[b] = -24 + (b - 16) * 1.0;
    const labels = detectSections(f).map((x) => x.label);
    expect(labels).toContain('Build');
    expect(labels[labels.length - 1]).toBe('Drop');
  });

  it('calls a quieter opening with the kick already in an intro', () => {
    const labels = detectSections(
      bars([
        [16, -14, -14, 1800], // kick only: low end in, energy lower
        [32, -10, -12, 2200],
        [16, -16, -30, 2500],
        [32, -10, -12, 2200],
      ]),
    ).map((x) => x.label);
    expect(labels).toEqual(['Intro', 'Drop', 'Breakdown', 'Drop']);
  });

  it('does not invent sections in a track that barely changes', () => {
    const s = detectSections(bars([[64, -10, -12, 2000]]));
    expect(s).toHaveLength(1);
  });

  it('averages frames into bars on the beat grid', () => {
    const hop = 0.1;
    const n = 200; // 20 s
    const frames: FrameFeatures = {
      hop,
      window: hop,
      power: new Float32Array(n).fill(1),
      low: new Float32Array(n).map((_, i) => (i < 100 ? 0.01 : 1)),
      centroid: new Float32Array(n).fill(1000),
    };
    // 120 BPM: 2 s bars from the first beat at 0.5 s. The bar before it is mostly before 0, so it is skipped.
    const f = barFeatures(frames, 120, 0.5, 20);
    expect(f.start[0]).toBeCloseTo(0.5);
    expect(f.start).toHaveLength(10);
    expect(f.energy[0]).toBeCloseTo(0, 5);
    expect(f.low[0]).toBeCloseTo(-20, 1);
    expect(f.low[5]).toBeCloseTo(0, 5);
    // A first beat late in the bar keeps the pickup bar, clamped to 0.
    expect(barFeatures(frames, 120, 1.5, 20).start[0]).toBe(0);
  });
});
