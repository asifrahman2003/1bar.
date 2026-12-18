/**
 * @file src/components/layout/ScrollReset.tsx
 * @author Asifur Rahman
 * @description Scroll handling for client-side navigation: every page opens at the top after a link
 * click, Back and Forward restore the old position, and #hash links land just below the sticky
 * header. Exports ScrollReset.
 *
 * Mounted once in the root layout, before <main>. Pages should not add their own scroll code.
 */
'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useLayoutEffect, useRef } from 'react';

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const here = () => window.location.pathname + window.location.search;

/** How long a #hash landing is held in place while the page finishes laying out. */
const HOLD_MS = 2500;

/**
 * Land on the #hash target just below the sticky header, and keep it there while
 * content above it settles (grids measuring themselves, panels loading), which would
 * otherwise push it away. Stops when the visitor scrolls, taps or types, or after
 * HOLD_MS. A page can mark one element `data-hash-landing` as the target for hashes
 * that aren't element ids (Notes uses the hash to pick a note). Returns a cleanup.
 */
function holdHashLanding(fromLink = ''): () => void {
  const hash = decodeURIComponent(window.location.hash.slice(1) || fromLink);
  if (!hash) return () => {};
  const target = () =>
    document.getElementById(hash) ?? document.querySelector<HTMLElement>('[data-hash-landing]');
  let retry = 0;
  const align = () => {
    const el = target();
    // Moving between the two layouts (the studio and the site pages), the new page can render a
    // frame or two after the URL changes: keep looking until the target is there.
    if (!el) {
      if (!done) retry = requestAnimationFrame(align);
      return;
    }
    const pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - pad);
    if (Math.abs(window.scrollY - top) > 1) window.scrollTo({ top, behavior: 'instant' });
  };
  let done = false;
  const stop = () => {
    if (done) return;
    done = true;
    ro.disconnect();
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    cancelAnimationFrame(retry);
    cancelAnimationFrame(scrolled);
    window.removeEventListener('scroll', onScroll);
    for (const ev of STOP_EVENTS) window.removeEventListener(ev, stop, true);
  };
  const STOP_EVENTS = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const;
  const ro = new ResizeObserver(() => {
    if (!done) align();
  });
  ro.observe(document.body);
  // The router may scroll to the hash itself after this runs, ignoring the sticky header:
  // put it back. Your own scrolling (wheel, touch, keys) has already ended the hold by then.
  let scrolled = 0;
  const onScroll = () => {
    if (!done)
      scrolled ||= requestAnimationFrame(() => {
        scrolled = 0;
        align();
      });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  const frame = requestAnimationFrame(align);
  const timer = setTimeout(stop, HOLD_MS);
  for (const ev of STOP_EVENTS) window.addEventListener(ev, stop, { capture: true, passive: true });
  align();
  return stop;
}

/**
 * Every page opens at the top when you follow a link to it.
 *
 * Next.js only scrolls when the new page's top is out of view, so links from
 * the nav or footer could land mid-page. This scrolls to the top after each
 * route change, except:
 * - Back and Forward, which return to where you were on that page;
 * - links with a #hash, which land on their section just below the header and are
 *   held there while the page settles (see holdHashLanding).
 *
 * Clicking a link to the page you are already on scrolls back to the top.
 */
export function ScrollReset() {
  const pathname = usePathname();
  /** The pathname this effect last handled. Also makes Strict Mode's second run a no-op. */
  const lastPath = useRef<string | null>(null);
  /** The URL a Back/Forward is going to, until that page has rendered. */
  const popTo = useRef<string | null>(null);
  /** Last scroll position seen on each URL in this tab. */
  const positions = useRef(new Map<string, number>());
  /** Stops the current #hash landing hold, if any. */
  const stopHold = useRef<() => void>(() => {});
  /** The #hash of a link just followed to another page, before the URL shows it. */
  const pendingHash = useRef('');

  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      frame ||= requestAnimationFrame(() => {
        frame = 0;
        // While Back/Forward is pending, the old page is still on screen: don't record it.
        if (popTo.current === null) positions.current.set(here(), window.scrollY);
      });
    };
    const onPop = () => {
      popTo.current = here();
    };
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
        return;
      const a = (e.target as Element | null)?.closest?.('a[href]');
      if (!(a instanceof HTMLAnchorElement) || (a.target && a.target !== '_self')) return;
      const url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (url.hash) {
        // A #section link on this page: hold the landing once the browser has jumped.
        if (url.pathname === window.location.pathname) {
          setTimeout(() => {
            stopHold.current();
            stopHold.current = holdHashLanding();
          }, 0);
        } else {
          pendingHash.current = url.hash.slice(1);
        }
        return;
      }
      if (url.pathname === window.location.pathname) {
        window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'instant' : 'smooth' });
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('popstate', onPop);
    // Opening or refreshing a URL with a #section also lands on it.
    if (window.location.hash) stopHold.current = holdHashLanding();
    // Capture phase: Next's <Link> calls preventDefault in React's handler, which runs first otherwise.
    document.addEventListener('click', onClick, { capture: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('popstate', onPop);
      document.removeEventListener('click', onClick, { capture: true });
      stopHold.current();
    };
  }, []);

  // A layout effect, and this component sits before <main>, so the scroll position is
  // settled before the new page's reveals measure what is below the fold.
  useLayoutEffect(() => {
    const previous = lastPath.current;
    lastPath.current = pathname;
    if (previous === null || previous === pathname) return;
    const url = here();
    if (popTo.current === url) {
      popTo.current = null;
      const y = positions.current.get(url);
      if (y !== undefined) {
        window.scrollTo({ top: y, behavior: 'instant' });
        // Try once more after paint, in case the page grew after the first render.
        requestAnimationFrame(() => {
          if (Math.abs(window.scrollY - y) > 2) window.scrollTo({ top: y, behavior: 'instant' });
        });
      }
      return;
    }
    popTo.current = null;
    stopHold.current();
    const fromLink = pendingHash.current;
    pendingHash.current = '';
    if (window.location.hash || fromLink) {
      stopHold.current = holdHashLanding(fromLink);
      return;
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname]);

  return null;
}
