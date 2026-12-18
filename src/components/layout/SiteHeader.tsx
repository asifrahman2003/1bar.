/**
 * @file src/components/layout/SiteHeader.tsx
 * @author Asifur Rahman
 * @description The header of the landing and info pages, which sit outside the app shell: the
 * animated wordmark and version, search and "Open the studio": the studio's own sidebar is the
 * navigation. Exports SiteHeader.
 *
 * It publishes its own height as the `--header-h` CSS variable, which sticky panels and anchor
 * offsets use instead of a guessed number.
 */
'use client';

import Link from 'next/link';
import { Arrow } from '@/components/v3/Arrow';
import { useEffect, useRef } from 'react';
import { SearchTrigger } from '@/components/search/SearchTrigger';
import { HERO } from '@/content/landing';
import { NAV_ITEMS } from '@/content/site';
import { SITE_WRAP } from './siteWrap';
import { Wordmark } from './Wordmark';

export function SiteHeader() {
  const ref = useRef<HTMLElement>(null);

  // The exact height, not offsetHeight: that rounds to whole pixels, which left sticky panels up
  // to half a pixel off.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () =>
      document.documentElement.style.setProperty(
        '--header-h',
        `${el.getBoundingClientRect().height}px`,
      );
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <header ref={ref} className="sticky top-0 z-30 bg-bg">
      <div className={SITE_WRAP}>
        <div className="flex h-[70px] items-center gap-7 border-b border-line max-[820px]:h-14 max-[820px]:gap-3">
          <Wordmark size={22} className="min-h-11" />
          {/* Phones get the studio button, and the landing page lists every tool. */}
          <span className="flex-1" />
          <div className="flex flex-none items-center gap-2">
            <SearchTrigger variant="icon" />
            <Link
              href={NAV_ITEMS[0]!.href}
              className="v3-btn flex h-11 items-center gap-1.5 rounded bg-amber px-4 text-[14px] font-semibold text-on-amber min-[821px]:h-8 min-[821px]:px-3 min-[821px]:text-[13px]"
            >
              <span className="max-[419px]:hidden">{HERO.studio}</span>
              <span className="min-[420px]:hidden">{HERO.studioShort}</span>
              <Arrow />
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
