/**
 * @file src/components/search/loadSearchIndex.ts
 * @author Asifur Rahman
 * @description Loads the search index the first time it is needed, and keeps it. Exports
 * `loadSearchIndex`.
 *
 * A dynamic import, so the index is its own chunk and no page pays for it until someone opens
 * the search. The site makes no network calls of its own; this is just more of its own code.
 */

import { prepareIndex, type PreparedIndex, type SearchIndexFile } from '@/lib/search';

let cached: Promise<PreparedIndex> | null = null;

/** The index, normalised and ready to search. Safe to call often: it loads once. */
export function loadSearchIndex(): Promise<PreparedIndex> {
  cached ??= import('@/content/searchIndex.generated.json')
    // The JSON's `kind` is typed as a plain string; the index test checks the real shape.
    .then((file) => prepareIndex((file.default as unknown as SearchIndexFile).entries))
    .catch((error: unknown) => {
      // Forget a failed load, so opening the search again retries it.
      cached = null;
      throw error;
    });
  return cached;
}
