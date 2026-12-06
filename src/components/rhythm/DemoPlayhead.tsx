/**
 * @file src/components/rhythm/DemoPlayhead.tsx
 * @author Asifur Rahman
 * @description Shared pieces for the Rhythm page's grid demos: a hook for which demo is playing,
 * the sweeping playhead line and the Hear button. Exports useGridDemoId, DemoPlayhead and
 * DemoButton.
 */
'use client';

import { useEffect, useRef, useSyncExternalStore } from 'react';
import { gridDemoId, gridDemoPlayhead, subscribeGridDemo } from '@/audio/gridDemo';

/** Id of the grid demo that is playing, or null. Null on the server, where nothing plays. */
export function useGridDemoId(): string | null {
  return useSyncExternalStore(subscribeGridDemo, gridDemoId, () => null);
}

/**
 * A white line that sweeps across one bar while demo `id` plays. One rAF loop
 * writes a transform to a ref; React does not re-render per frame. With reduced
 * motion the line is not shown.
 */
export function DemoPlayhead({ id }: { id: string }) {
  const running = useGridDemoId() === id;
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!running) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    const frame = () => {
      const el = ref.current;
      const f = gridDemoPlayhead();
      if (el) {
        el.style.opacity = f === null ? '0' : '1';
        if (f !== null) el.style.transform = `translateX(${(f * 100).toFixed(3)}%)`;
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [running]);

  if (!running) return null;
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div ref={ref} className="absolute inset-0 opacity-0 will-change-transform">
        <div className="absolute inset-y-0 -left-px w-0.5 bg-white shadow-[0_0_10px_2px_rgb(255_255_255/0.5)]" />
      </div>
    </div>
  );
}

/** The outlined amber "Hear …" button used by every grid demo. */
export function DemoButton({
  playing,
  onClick,
  children,
  small,
  label,
}: {
  playing: boolean;
  onClick: () => void;
  children: string;
  small?: boolean;
  label?: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={playing}
      aria-label={label}
      onClick={onClick}
      className={`opt border-amber bg-transparent font-semibold text-amber hover:border-amber ${small ? '' : 'h-11 px-4 text-[14px]'}`}
    >
      {playing ? 'Stop' : children}
    </button>
  );
}
