/**
 * @file src/content/suite.test.ts
 * @author Asifur Rahman
 * @description Unit tests for `src/content/suite.ts`: the Suite guide covers every Suite-only
 * device once, each with a job, a description, a first step and a Standard route.
 */

import { describe, expect, it } from 'vitest';
import { SUITE_ONLY } from './editions';
import {
  SUITE_GUIDE,
  SUITE_GUIDE_WITH_STANDARD,
  SUITE_JOBS,
  coversEverySuiteDevice,
} from './suite';

describe('the Suite guide', () => {
  it('covers every Suite-only device, once', () => {
    expect(coversEverySuiteDevice()).toBe(true);
    expect(SUITE_GUIDE).toHaveLength(SUITE_ONLY.length);
    expect(new Set(SUITE_GUIDE.map((g) => g.name)).size).toBe(SUITE_GUIDE.length);
  });

  it('gives each one a job from the list, a description, a first step and a Standard route', () => {
    for (const g of SUITE_GUIDE_WITH_STANDARD) {
      expect(SUITE_JOBS as readonly string[]).toContain(g.job);
      expect(g.what.length, g.name).toBeGreaterThan(40);
      expect(g.first.length, g.name).toBeGreaterThan(30);
      expect(g.standard.length, g.name).toBeGreaterThan(3);
    }
  });

  it('uses every job at least once', () => {
    for (const job of SUITE_JOBS)
      expect(
        SUITE_GUIDE.some((g) => g.job === job),
        job,
      ).toBe(true);
  });
});
