/**
 * @file src/lib/routeFiles.ts
 * @author Asifur Rahman
 * @description `pageFile(href)`: the `page.tsx` behind a URL. The routes sit in route groups
 * (`src/app/(app)` for the app shell, `src/app/(site)` for the home and info pages), which the URL
 * does not show, so readers of the page sources (the search index, tests) look them up here.
 * Node only.
 */

import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../..', import.meta.url));

/** Route groups under src/app, searched in order. '' is src/app itself. */
export const ROUTE_GROUPS = ['(app)', '(site)', ''] as const;

/**
 * The page file for `href`, relative to the repo root, e.g. `/chords` →
 * `src/app/(app)/chords/page.tsx`. Throws when no route group has it.
 */
export function pageFile(href: string): string {
  for (const group of ROUTE_GROUPS) {
    const file = join('src/app', group, href, 'page.tsx');
    if (existsSync(join(ROOT, file))) return file;
  }
  throw new Error(`No page.tsx for ${href} under src/app or its route groups.`);
}
