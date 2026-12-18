/**
 * @file src/components/v3/HashToView.tsx
 * @author Asifur Rahman
 * @description HashToView: keeps old links to a page's sections working after the page was split
 * into views. A link such as /arrange#automation opens /arrange?view=automation instead.
 * Exports HashToView.
 */
'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { navItemFor } from '@/content/site';
import { viewHref } from '@/hooks/useView';

/**
 * Maps old `#section` anchors to view ids. On load, and when the hash changes on the same page,
 * a known hash is swapped for its view. Renders nothing.
 *
 *   <HashToView map={{ sections: 'tension-and-drops', callresponse: 'call-and-response' }} />
 */
export function HashToView({ map }: { map: Readonly<Record<string, string>> }) {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const views = navItemFor(pathname)?.views ?? [];
    const go = () => {
      const id = map[window.location.hash.slice(1)];
      if (!id || !views.some((v) => v.id === id)) return;
      router.replace(viewHref(pathname, views, id), { scroll: false });
    };
    go();
    window.addEventListener('hashchange', go);
    return () => window.removeEventListener('hashchange', go);
  }, [map, pathname, router]);

  return null;
}
