/**
 * @file src/content/site.test.ts
 * @author Asifur Rahman
 * @description Unit tests for `src/content/site.ts`: the version shown on the site matches
 * package.json.
 */

import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SITE } from './site';

describe('the version shown on the site', () => {
  it('matches package.json', () => {
    const pkg = JSON.parse(readFileSync(new URL('../../package.json', import.meta.url), 'utf8'));
    expect(SITE.version).toBe(pkg.version);
  });
});
