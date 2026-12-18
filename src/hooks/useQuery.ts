/**
 * @file src/hooks/useQuery.ts
 * @author Asifur Rahman
 * @description The page's query string (`?view=`, `?shelf=`) without opting the page out of
 * server rendering. Exports `QueryBridge`, mounted once in the app shell, and `useQueryParam`.
 *
 * Calling Next's useSearchParams in a statically built page makes everything up to the nearest
 * Suspense boundary render only in the browser, so the server HTML of a page would be empty.
 * Instead one tiny bridge, in its own Suspense boundary, reads the query and copies it into a
 * store. Pages read the store: on the server and in the first browser render it is empty (the
 * page's first view), and it fills in as soon as the page has loaded.
 */
'use client';

import { useSearchParams } from 'next/navigation';
import { useLayoutEffect } from 'react';
import { create } from 'zustand';

const useQueryStore = create<{ search: string }>(() => ({ search: '' }));

/** Copies the current query string into the store. Renders nothing. */
export function QueryBridge() {
  const search = useSearchParams()?.toString() ?? '';
  // Before paint, so a page opened at ?view=… swaps to that view without a visible flash.
  useLayoutEffect(() => {
    useQueryStore.setState({ search });
    // The page now shows the view the address asks for: reveal it (see QUERY_PENDING in
    // src/app/layout.tsx).
    delete document.documentElement.dataset.query;
  }, [search]);
  return null;
}

/** One query parameter, or null. Null on the server and in the first render in the browser. */
export function useQueryParam(name: string): string | null {
  return useQueryStore((s) => new URLSearchParams(s.search).get(name));
}
