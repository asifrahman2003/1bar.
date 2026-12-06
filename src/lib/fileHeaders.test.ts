/**
 * @file src/lib/fileHeaders.test.ts
 * @author Asifur Rahman
 * @description Unit tests for the code conventions: every source file opens with a header comment
 * that names its own path, its author and its purpose.
 *
 * Covers the TypeScript and CSS under `src/`, the Playwright specs under `tests/`, and the root
 * config files. Generated files (`next-env.d.ts`), JSON and the MDX notes are left out: MDX notes
 * must begin with their `meta` export, and JSON has no comments.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const ROOT = fileURLToPath(new URL('../..', import.meta.url));
const ROOT_CONFIGS = [
  'eslint.config.mjs',
  'mdx-components.tsx',
  'next.config.ts',
  'playwright.config.ts',
  'postcss.config.mjs',
  'vitest.config.ts',
];

/** Every file under `dir` (relative to the repo root, with `/` separators) that `keep` accepts. */
function walk(dir: string, keep: (path: string) => boolean): string[] {
  return readdirSync(join(ROOT, dir)).flatMap((name) => {
    const path = `${dir}/${name}`;
    if (statSync(join(ROOT, path)).isDirectory()) return walk(path, keep);
    return keep(path) ? [path] : [];
  });
}

const isSource = (path: string) => /\.(ts|tsx|mjs|css)$/.test(path) && !path.endsWith('.d.ts');

const FILES = [...walk('src', isSource), ...walk('tests', isSource), ...ROOT_CONFIGS].sort();

describe('file headers', () => {
  it('finds the source files', () => {
    expect(FILES.length).toBeGreaterThan(300);
  });

  it.each(FILES)('%s opens with its header', (file) => {
    const text = readFileSync(join(ROOT, file), 'utf8');
    // The header is the first thing in the file, even before a 'use client' directive.
    expect(text.startsWith('/**'), 'starts with the header').toBe(true);
    const header = text.slice(0, text.indexOf('*/') + 2);
    expect(header).toContain(` * @file ${file}\n`);
    expect(header).toContain(' * @author Asifur Rahman\n');
    expect(header).toMatch(/ \* @description \S/);
  });
});
