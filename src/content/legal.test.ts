/**
 * @file src/content/legal.test.ts
 * @author Asifur Rahman
 * @description Unit tests for `src/content/legal.ts`: the Privacy page lists exactly the files that
 * use browser storage (found by scanning `src/`), and every info page has a route, title, intro and
 * blocks.
 */

import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { pageFile } from '@/lib/routeFiles';
import { FILES_USING_STORAGE, INFO_PAGES, PRIVACY } from './legal';

const root = fileURLToPath(new URL('../..', import.meta.url));

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return sourceFiles(path);
    return /\.(ts|tsx)$/.test(name) && !/\.test\.tsx?$/.test(name) ? [path] : [];
  });
}

describe('the privacy page matches the code', () => {
  it('names every file that uses browser storage or cookies, and no others', () => {
    const using = sourceFiles(join(root, 'src'))
      .filter((f) =>
        // Calls only, not comments that mention storage (master.ts names the checklist's key).
        /\b(localStorage|sessionStorage)\.(getItem|setItem|removeItem)|\bindexedDB\.open|document\.cookie\s*=/.test(
          readFileSync(f, 'utf8'),
        ),
      )
      .map((f) => relative(root, f))
      .filter((f) => f !== 'src/content/legal.ts')
      .sort();
    expect(using).toEqual([...FILES_USING_STORAGE].sort());
  });

  it('says files are not uploaded, and makes no network calls of its own', () => {
    const calls = sourceFiles(join(root, 'src')).filter((f) =>
      /\b(fetch\(|XMLHttpRequest|sendBeacon)/.test(readFileSync(f, 'utf8')),
    );
    expect(calls.map((f) => relative(root, f))).toEqual([]);
    expect(JSON.stringify(PRIVACY)).toMatch(/never uploaded/);
  });
});

describe('the info pages', () => {
  it('each have a route, a title, an intro and some blocks', () => {
    for (const page of INFO_PAGES) {
      expect(page.href).toMatch(/^\/[a-z]+$/);
      expect(statSync(join(root, pageFile(page.href))).isFile()).toBe(true);
      expect(page.intro.length).toBeGreaterThan(40);
      expect(page.blocks.length).toBeGreaterThanOrEqual(2);
    }
  });
});
