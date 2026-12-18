/**
 * @file src/components/chords/SpareRoom.tsx
 * @author Asifur Rahman
 * @description A slot under a column's fixed-height panel that takes the column's spare height.
 * When the spare height is big enough for a panel, the slot shows one (a guide topic moved out of
 * the guide column); when it is not, the page keeps that topic where it was. Below 1180px the page
 * scrolls, so there are no holes to fill and every topic stays in its guide. Used on the Chords
 * and Drums views. Exports useSpareRoom and SpareSlot.
 */
'use client';

import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';

/** From this width the page fits the screen and its columns have a fixed height (v3.css). */
const FIXED_COLUMNS = '(min-width: 1180px)';

/**
 * Whether the slot has room for a panel, and how much: from 1180px, the slot's measured height,
 * which is the column's spare height under the panels above it. Below 1180px the columns have no
 * fixed height (the page scrolls), so the room is 0 and the slot stays empty.
 */
export function useSpareRoom(min: number): [RefObject<HTMLDivElement | null>, boolean, number] {
  const ref = useRef<HTMLDivElement | null>(null);
  const [height, setHeight] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mq = window.matchMedia(FIXED_COLUMNS);
    const check = () => setHeight(mq.matches ? Math.round(el.getBoundingClientRect().height) : 0);
    const ro = new ResizeObserver(check);
    ro.observe(el);
    mq.addEventListener('change', check);
    check();
    return () => {
      ro.disconnect();
      mq.removeEventListener('change', check);
    };
  }, []);
  return [ref, height >= min, height];
}

/**
 * The slot itself. It grows from zero into the spare height, and its -8px margin cancels the
 * column gap, so an empty slot takes no space and never pushes the panel above it into scrolling.
 * The panel inside should `grow`, so its body scrolls when its text is taller than the room.
 */
export function SpareSlot({
  slotRef,
  children,
}: {
  slotRef: RefObject<HTMLDivElement | null>;
  children?: ReactNode;
}) {
  return (
    <div ref={slotRef} className="-mt-2 flex min-h-0 min-w-0 flex-[1_1_0px] flex-col">
      {children ? (
        <div className="mt-2 flex min-h-0 min-w-0 flex-1 flex-col">{children}</div>
      ) : null}
    </div>
  );
}
