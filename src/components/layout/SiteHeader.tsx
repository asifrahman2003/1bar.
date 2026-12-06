/**
 * @file src/components/layout/SiteHeader.tsx
 * @author Asifur Rahman
 * @description The sticky site header: wordmark, the desktop or mobile nav, and the transport on
 * pages whose tempo and key drive the content, plus the MIDI instrument menu. Exports SiteHeader.
 *
 * It also publishes its own height as the `--header-h` CSS variable, which sticky panels and anchor
 * offsets use instead of a guessed number.
 */
'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { TRANSPORT_PAGES, currentPage } from '@/content/site';
import { Wordmark } from './Wordmark';
import { Transport } from './Transport';
import { MainNav } from './MainNav';
import { MobileMenu } from './MobileMenu';
import { InstrumentMenu } from './InstrumentMenu';

/** The sticky header on every page; a client component because it reads the current path. */
export function SiteHeader() {
  const pathname = usePathname();
  const ref = useRef<HTMLElement>(null);
  const page = currentPage(pathname);

  // Publish the real header height so sticky panels and anchor jumps clear it. The exact
  // height, not offsetHeight: that rounds to whole pixels, and the header is often a fraction
  // taller or shorter, which left sticky panels up to half a pixel off.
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
    <header ref={ref} className="sticky top-0 z-30 border-b border-line bg-bg/95 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-[1200px] items-center gap-3 px-4 min-[821px]:h-auto min-[821px]:justify-between min-[821px]:gap-6 min-[821px]:px-5 min-[821px]:py-2.5 min-[1240px]:px-0">
        <Wordmark />
        {/* Small screens: the current page's name, then the Menu button. */}
        {page && page.href !== '/' ? (
          <span className="min-w-0 truncate border-l border-line pl-3 font-mono text-[13px] text-dim min-[821px]:hidden">
            {page.label}
          </span>
        ) : null}
        <MainNav />
        <InstrumentMenu />
        <MobileMenu />
      </div>
      {/* The design shows the transport only where its tempo and key drive the page. */}
      {TRANSPORT_PAGES.some((p) => pathname.startsWith(p)) ? (
        <div className="border-t border-line bg-inset">
          <Transport />
        </div>
      ) : null}
    </header>
  );
}
