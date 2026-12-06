/**
 * @file src/components/arrange/AutomationShapes.tsx
 * @author Asifur Rahman
 * @description The automation shapes gallery on the Arrange page. Each shape is drawn as a small
 * automation lane and can be heard on a chosen control (filter, volume and so on) through the
 * automation demo in src/audio/automationDemo.ts.
 *
 * A client component: it subscribes to the demo with useSyncExternalStore and moves a playhead with
 * a rAF loop.
 */
'use client';

import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from 'react';
import {
  automationDemoId,
  automationDemoPlayhead,
  stopAutomationDemo,
  subscribeAutomationDemo,
  toggleAutomationDemo,
  type AutomationTarget,
} from '@/audio/automationDemo';
import {
  HEAR_SHAPE,
  SHAPE_GROUPS,
  SHAPE_TARGETS,
  SHAPE_TARGET_LABEL,
  type AutomationShape,
} from '@/content/arrange';

/** Server snapshot for useSyncExternalStore: nothing plays during server rendering. */
const noShape = () => null;

/**
 * A white line that crosses the drawing while its shape plays. One rAF loop
 * writes a transform to a ref; React does not re-render per frame. With reduced
 * motion the line is not shown.
 */
function ShapePlayhead() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    const frame = () => {
      const el = ref.current;
      const f = automationDemoPlayhead();
      if (el) {
        el.style.opacity = f === null ? '0' : '1';
        if (f !== null) el.style.transform = `translateX(${(f * 100).toFixed(3)}%)`;
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div ref={ref} className="absolute inset-0 opacity-0 will-change-transform">
        <div className="absolute inset-y-0 -left-px w-0.5 bg-white shadow-[0_0_10px_2px_rgb(255_255_255/0.5)]" />
      </div>
    </div>
  );
}

function ShapeCard({
  shape,
  color,
  playing,
  target,
}: {
  shape: AutomationShape;
  color: string;
  playing: boolean;
  target: AutomationTarget;
}) {
  return (
    <li className="flex min-w-0 flex-col gap-2 rounded-[4px] border border-line bg-panel p-3.5">
      <div className="rounded-[3px] bg-well p-1.5">
        <div className="relative">
          <svg
            role="img"
            aria-label={shape.ariaLabel}
            viewBox="0 0 200 60"
            preserveAspectRatio="none"
            className="block h-[60px] w-full"
          >
            <path
              d={shape.path}
              fill="none"
              stroke={color}
              strokeWidth={2.5}
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          {playing && <ShapePlayhead />}
        </div>
      </div>
      <div className="flex items-center justify-between gap-2">
        <span className="min-w-0 text-[16px] font-semibold">{shape.name}</span>
        <button
          type="button"
          aria-pressed={playing}
          aria-label={`${playing ? HEAR_SHAPE.stop : HEAR_SHAPE.play}: ${shape.name}`}
          onClick={() => toggleAutomationDemo(shape.name, shape.fn, target)}
          className="opt shrink-0 border-amber bg-transparent text-amber hover:border-amber"
        >
          {playing ? HEAR_SHAPE.stop : HEAR_SHAPE.play}
        </button>
      </div>
      <span className="text-[14px] text-dim">{shape.body}</span>
    </li>
  );
}

/** The automation shapes in groups. Each one is drawn as a small lane and can be heard. */
export function AutomationShapes() {
  const [target, setTarget] = useState<AutomationTarget>('filter');
  // The audio module owns which shape is playing; subscribing keeps every card's button in sync.
  const playingId = useSyncExternalStore(subscribeAutomationDemo, automationDemoId, noShape);
  const hint = SHAPE_TARGETS.find((t) => t.id === target)?.hint;

  // Leaving the page stops the sound.
  useEffect(() => stopAutomationDemo, []);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <span id="shape-target-label" className="label">
          {SHAPE_TARGET_LABEL}
        </span>
        <div role="group" aria-labelledby="shape-target-label" className="flex flex-wrap gap-1.5">
          {SHAPE_TARGETS.map((t) => (
            <button
              key={t.id}
              type="button"
              aria-pressed={target === t.id}
              onClick={() => {
                // The sound is written for one control, so a change starts from silence.
                stopAutomationDemo();
                setTarget(t.id);
              }}
              className="opt"
            >
              {t.label}
            </button>
          ))}
        </div>
        {hint && <span className="text-[14px] text-dim">{hint}</span>}
      </div>

      {SHAPE_GROUPS.map((group) => (
        <div key={group.title} className="flex flex-col gap-2.5">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
            <h4
              className="tag"
              style={{ '--tag': group.color } as CSSProperties}
              id={`shapes-${group.title.toLowerCase().replaceAll(' ', '-')}`}
            >
              {group.title}
            </h4>
            <span className="text-[14px] text-dim">{group.hint}</span>
          </div>
          <ul
            aria-labelledby={`shapes-${group.title.toLowerCase().replaceAll(' ', '-')}`}
            className="grid gap-2 [grid-template-columns:repeat(auto-fill,minmax(min(200px,100%),1fr))]"
          >
            {group.shapes.map((s) => (
              <ShapeCard
                key={s.name}
                shape={s}
                color={group.color}
                playing={playingId === s.name}
                target={target}
              />
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
