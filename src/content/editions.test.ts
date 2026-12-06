/**
 * @file src/content/editions.test.ts
 * @author Asifur Rahman
 * @description Unit tests for `src/content/editions.ts`: tagging Suite-only device names inside
 * text (whole words only) and a Standard alternative for every Suite device.
 */

import { describe, expect, it } from 'vitest';
import { SUITE_ONLY, splitBySuiteDevices, suiteOnly } from './editions';

const names = (text: string) =>
  splitBySuiteDevices(text).map((p) => (typeof p === 'string' ? p : `[${p.name}]`));

describe('editions', () => {
  it('tags Suite-only devices inside a list', () => {
    expect(names('Analog, Operator, or a sampled chord in Simpler')).toEqual([
      'Analog, ',
      '[Operator]',
      ', or a sampled chord in Simpler',
    ]);
  });

  it('leaves Standard devices alone', () => {
    expect(names('Simpler, Drift, Analog')).toEqual(['Simpler, Drift, Analog']);
  });

  it('matches whole words only', () => {
    // "Sampler" is Suite-only, "Simpler" is not; a device name inside another word must not match.
    expect(names('Simpler, Sampler')).toEqual(['Simpler, ', '[Sampler]']);
    expect(names('Echoes and the Echo')).toEqual(['Echoes and the ', '[Echo]']);
  });

  it('gives every Suite device a Standard alternative', () => {
    for (const d of SUITE_ONLY) expect(d.standard.length).toBeGreaterThan(3);
    expect(suiteOnly('Wavetable')?.standard).toMatch(/Drift/);
    expect(suiteOnly('Drift')).toBeUndefined();
  });
});
