/**
 * @file src/hooks/useView.ts
 * @author Asifur Rahman
 * @description `useView()`, the current view of a page from ?view=<id>, and `viewHref()`, the
 * link to a view.
 */
'use client';

import { usePathname } from 'next/navigation';
import { useQueryParam } from './useQuery';
import { navItemFor, type PageView } from '@/content/site';

/**
 * The current view of a page, read from ?view=<id>.
 * Views are links, so the back button, reloads and shared links all work.
 *
 *   const view = useView();            // views from src/content/site.ts
 *   if (view === 'kick-and-bass') …
 */
export function useView(views?: readonly PageView[]): string {
  const pathname = usePathname();
  const list = views ?? navItemFor(pathname)?.views ?? [];
  const wanted = useQueryParam('view');
  const found = list.find((x) => x.id === wanted);
  return found?.id ?? list[0]?.id ?? '';
}

/** The href for a view. The first view is the page's own URL, with no ?view. */
export function viewHref(pathname: string, views: readonly PageView[], id: string): string {
  return views[0]?.id === id ? pathname : `${pathname}?view=${encodeURIComponent(id)}`;
}
