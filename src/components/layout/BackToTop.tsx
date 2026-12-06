/**
 * @file src/components/layout/BackToTop.tsx
 * @author Asifur Rahman
 * @description A floating Back to top button that appears once the page is scrolled down. Exports
 * BackToTop.
 *
 * A client component: it listens to window scroll to decide when to show itself.
 */
'use client';

import { useEffect, useState } from 'react';

/** Show the button once the visitor has scrolled this far. */
const SHOW_AFTER = 600;

/**
 * A small round button pinned to the right edge of the window, out of the content
 * column so it never covers text. It appears after you scroll down.
 */
export function BackToTop() {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    // React skips the re-render when the value is unchanged, so this only renders
    // when the threshold is crossed.
    const update = () => setShown(window.scrollY > SHOW_AFTER);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  return (
    <a
      href="#top"
      aria-label="Back to top"
      title="Back to top"
      tabIndex={shown ? 0 : -1}
      aria-hidden={!shown}
      onClick={(e) => {
        // Scroll without adding #top to the address bar. Without JS the link still works.
        e.preventDefault();
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({ top: 0, behavior: reduce ? 'instant' : 'smooth' });
      }}
      className={`fixed right-3 bottom-4 z-20 grid size-11 place-items-center rounded-full border border-line bg-raised text-ink shadow-lg transition-[opacity,transform,background-color,color] duration-200 hover:bg-amber hover:text-bg focus-visible:bg-amber focus-visible:text-bg min-[821px]:right-4 min-[821px]:bottom-6 ${
        shown ? 'opacity-100' : 'pointer-events-none translate-y-2 opacity-0'
      }`}
    >
      <svg aria-hidden="true" width="14" height="14" viewBox="0 0 12 12">
        <path d="M6 1l5 6H7.5v4h-3V7H1z" fill="currentColor" />
      </svg>
    </a>
  );
}
