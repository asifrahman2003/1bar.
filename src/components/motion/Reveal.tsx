/**
 * @file src/components/motion/Reveal.tsx
 * @author Asifur Rahman
 * @description Scroll-reveal for below-the-fold blocks: fades and lifts content into place as it
 * scrolls into view. Exports Reveal and the shared EASE_OUT curve.
 */
'use client';

import { animate, inView, stagger } from 'motion';
import { useLayoutEffect, useRef, type CSSProperties, type ReactNode } from 'react';

/** Ease-out with a soft landing, used for every reveal. */
export const EASE_OUT = [0.22, 1, 0.36, 1] as const;

const OFFSET = 24;
/** Grids with more items than this animate as one block. */
const MAX_ITEMS = 40;

interface RevealProps {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  /**
   * Render no box of its own (display: contents), so the children keep
   * their place in the parent's flex or grid layout.
   */
  contents?: boolean;
}

/** The elements to animate: each child, with any card grid split into its cards. */
function targetsOf(root: HTMLElement): HTMLElement[] {
  const out: HTMLElement[] = [];
  for (const child of Array.from(root.children)) {
    if (!(child instanceof HTMLElement)) continue;
    const grid = getComputedStyle(child).display.includes('grid');
    const items = Array.from(child.children).filter((c) => c instanceof HTMLElement);
    if (grid && items.length >= 3 && items.length <= MAX_ITEMS) out.push(...items);
    else out.push(child);
  }
  return out;
}

/**
 * Fades and lifts content into place as it scrolls into view, staggering
 * cards in a grid.
 *
 * Only content that starts below the viewport is hidden, and only after
 * hydration. The server HTML is fully visible, so first paint, no-JS
 * visitors and anything already on screen are never affected. Off under
 * prefers-reduced-motion.
 */
export function Reveal({ children, className, style, contents = false }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  // A layout effect, so content below the fold is hidden before the browser paints and never
  // flashes. The cleanup restores every inline style it set.
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const below = targetsOf(root).filter(
      (el) => el.getBoundingClientRect().top > window.innerHeight,
    );
    if (below.length === 0) return;
    for (const el of below) {
      el.style.opacity = '0';
      el.style.transform = `translateY(${OFFSET}px)`;
    }

    // Elements that come into view in the same frame animate as one staggered group.
    let queue: HTMLElement[] = [];
    let frame = 0;
    const flush = () => {
      frame = 0;
      const batch = queue;
      queue = [];
      void animate(
        batch,
        { opacity: [0, 1], transform: [`translateY(${OFFSET}px)`, 'translateY(0px)'] },
        { duration: 0.6, ease: EASE_OUT, delay: stagger(0.07) },
      ).then(() => {
        for (const el of batch) {
          el.style.removeProperty('opacity');
          el.style.removeProperty('transform');
        }
      });
    };
    const stops = below.map((el) =>
      inView(
        el,
        () => {
          queue.push(el);
          frame ||= requestAnimationFrame(flush);
        },
        { amount: 0.1, margin: '0px 0px -8% 0px' },
      ),
    );

    return () => {
      stops.forEach((stop) => stop());
      cancelAnimationFrame(frame);
      for (const el of below) {
        el.style.removeProperty('opacity');
        el.style.removeProperty('transform');
      }
    };
  }, []);

  return (
    <div
      ref={ref}
      className={className}
      style={contents ? { ...style, display: 'contents' } : style}
    >
      {children}
    </div>
  );
}
