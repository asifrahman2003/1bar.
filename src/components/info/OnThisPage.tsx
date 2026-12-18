/**
 * @file src/components/info/OnThisPage.tsx
 * @author Asifur Rahman
 * @description The "On this page" menu beside the About, Privacy and Terms sections: anchor links
 * to each section, with the one being read highlighted. Exports OnThisPage, a client component.
 */

'use client';

import { useEffect, useRef, useState } from 'react';
import { cx } from '@/components/v3';

export function OnThisPage({ items }: { items: readonly { id: string; title: string }[] }) {
  const [active, setActive] = useState(items[0]?.id);
  // The section a menu link was clicked for, held until the reader scrolls by hand: a short section
  // near the foot of the page cannot reach the top, so its position alone would pick another.
  const clicked = useRef<string | null>(null);

  useEffect(() => {
    const els = items
      .map((s) => document.getElementById(s.id))
      .filter((e): e is HTMLElement => !!e);
    if (!els.length || typeof IntersectionObserver === 'undefined') return;
    // The section being read is the last one whose top has passed a line 40% down the screen.
    // Over the last stretch of the page the line slides down to the bottom edge, so the short
    // sections at the foot, which never get that high, still take their turn.
    const pick = () => {
      if (clicked.current) return;
      const h = window.innerHeight;
      const left = document.documentElement.scrollHeight - h - window.scrollY;
      const line = h * 0.4 + Math.max(0, h * 0.6 - left);
      let current = els[0]!;
      for (const el of els) if (el.getBoundingClientRect().top <= line - 1) current = el;
      setActive(current.id);
    };
    // The jump a menu link starts scrolls without any input; scrolling by hand ends the hold.
    const byHand = () => {
      clicked.current = null;
    };
    const inputs = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const;
    // The observer fires as a section crosses into or out of the upper band under the header,
    // which is when the highlight usually changes; the scroll listener covers the foot of the page.
    const io = new IntersectionObserver(pick, { rootMargin: '-80px 0px -60% 0px' });
    els.forEach((e) => io.observe(e));
    window.addEventListener('scroll', pick, { passive: true });
    inputs.forEach((t) => window.addEventListener(t, byHand, { passive: true }));
    pick();
    return () => {
      io.disconnect();
      window.removeEventListener('scroll', pick);
      inputs.forEach((t) => window.removeEventListener(t, byHand));
    };
  }, [items]);

  return (
    <nav aria-label="On this page" className="flex flex-col gap-3">
      <span className="label">On this page</span>
      <ol className="m-0 flex list-none flex-col p-0">
        {items.map((s, i) => (
          <li key={s.id}>
            <a
              href={`#${s.id}`}
              onClick={() => {
                clicked.current = s.id;
                setActive(s.id);
              }}
              aria-current={active === s.id ? 'location' : undefined}
              className={cx(
                'flex gap-2.5 border-l-2 py-1.5 pl-3 text-[13.5px] leading-snug transition-colors',
                active === s.id
                  ? 'border-amber font-semibold text-ink'
                  : 'border-line-strong text-dim hover:text-ink',
              )}
            >
              <span aria-hidden="true" className="pt-0.5 font-mono text-[11px] text-faint">
                {String(i + 1).padStart(2, '0')}
              </span>
              {s.title}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
