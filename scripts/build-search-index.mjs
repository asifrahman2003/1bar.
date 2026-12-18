/**
 * @file scripts/build-search-index.mjs
 * @author Asifur Rahman
 * @description Writes the search index, `src/content/searchIndex.generated.json`, from the pages,
 * notes and device data. Run it with `npm run search:index` after changing any of them; the test
 * in `src/lib/searchIndex.test.ts` fails when the committed file is out of date.
 *
 * The readers are TypeScript and use the `@/` alias, so they are loaded through Vite with the
 * same config the unit tests use. The output goes through Prettier, so `format:check` accepts it.
 */

import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import prettier from 'prettier';
import { createViteServer } from 'vitest/node';

const root = fileURLToPath(new URL('..', import.meta.url));
const out = `${root}src/content/searchIndex.generated.json`;

const server = await createViteServer({
  root,
  configFile: `${root}vitest.config.ts`,
  logLevel: 'error',
  appType: 'custom',
  // Only used to load modules: no dev server, no file watching, no dependency scan.
  server: { middlewareMode: true, watch: null, hmr: false, ws: false },
  optimizeDeps: { noDiscovery: true, include: [] },
});

try {
  const { readSearchSources } = await server.ssrLoadModule('/src/lib/searchSources.ts');
  const { buildSearchIndex } = await server.ssrLoadModule('/src/lib/searchIndex.ts');
  const index = buildSearchIndex(await readSearchSources());
  const options = (await prettier.resolveConfig(out)) ?? {};
  const json = await prettier.format(JSON.stringify(index), { ...options, parser: 'json' });
  await writeFile(out, json);
  const counts = {};
  for (const e of index.entries) counts[e.kind] = (counts[e.kind] ?? 0) + 1;
  const summary = Object.entries(counts)
    .map(([kind, n]) => `${n} ${kind}`)
    .join(', ');
  console.log(`Wrote ${index.entries.length} entries (${summary}), ${json.length} characters.`);
} finally {
  await server.close();
}
