/**
 * @file src/content/live13.test.ts
 * @author Asifur Rahman
 * @description Unit tests for `src/content/live13.ts`: every Live 13 feature has a group, a
 * Standard route when it needs Suite, and a link to a note that exists, by its real title.
 */

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { LIVE13, LIVE13_FEATURES, LIVE13_KINDS, live13Status } from './live13';

const notesDir = fileURLToPath(new URL('./notes/', import.meta.url));
const titleOf = (id: string) =>
  /title:\s*'([^']+)'/.exec(readFileSync(`${notesDir}${id}.mdx`, 'utf8'))?.[1];

describe('Live 13', () => {
  it('every feature is in a group and says what it does', () => {
    expect(new Set(LIVE13_FEATURES.map((f) => f.name)).size).toBe(LIVE13_FEATURES.length);
    for (const kind of LIVE13_KINDS) {
      expect(
        LIVE13_FEATURES.some((f) => f.kind === kind),
        kind,
      ).toBe(true);
    }
    for (const f of LIVE13_FEATURES) expect(f.what.endsWith('.'), f.name).toBe(true);
  });

  it('every Suite feature names a Live Standard route', () => {
    for (const f of LIVE13_FEATURES.filter((x) => x.edition === 'suite')) {
      expect(f.standard, f.name).toBeTruthy();
    }
  });

  it('links each feature to a note that exists, by its real title', () => {
    for (const f of LIVE13_FEATURES) expect(titleOf(f.note.id), f.name).toBe(f.note.title);
  });

  it('describes each stage', () => {
    expect(live13Status()).toContain(LIVE13.window);
    expect(live13Status({ ...LIVE13, stage: 'announced' })).toContain('for release in');
    expect(live13Status({ ...LIVE13, stage: 'released', released: '3 March 2027' })).toBe(
      'Live 13 came out on 3 March 2027.',
    );
  });
});
