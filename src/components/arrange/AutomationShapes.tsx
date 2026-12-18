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

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import {
  automationDemoId,
  automationDemoPlayhead,
  stopAutomationDemo,
  subscribeAutomationDemo,
  toggleAutomationDemo,
  type AutomationTarget,
} from '@/audio/automationDemo';
import { Label, Segmented } from '@/components/v3';
import { TileGrid } from '@/components/v3/TileGrid';
import {
  HEAR_SHAPE,
  SHAPES_INTRO,
  SHAPE_GROUPS,
  SHAPE_TARGETS,
  SHAPE_TARGET_LABEL,
  type AutomationShape,
} from '@/content/arrange';
import { HearButton } from './Cards';

/** Server snapshot for useSyncExternalStore: nothing plays during server rendering. */
const noShape = () => null;

/**
 * One column count for every group, from the largest one, so card edges line up from group to
 * group like tracks in the Arrangement; a shorter group leaves an empty slot at the end of its row.
 */
const SHAPE_COLS = Math.max(...SHAPE_GROUPS.map((g) => g.shapes.length));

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
    <li className="flex min-w-0 flex-col gap-2 rounded border border-line bg-inset/60 p-2.5">
      <div className="rounded-[3px] border border-line bg-well p-1.5">
        <div className="relative">
          <svg
            role="img"
            aria-label={shape.ariaLabel}
            viewBox="0 0 200 60"
            preserveAspectRatio="none"
            className="block h-[52px] w-full"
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
      <h4 className="truncate text-[13.5px] leading-tight font-semibold whitespace-nowrap text-ink">
        {shape.name}
      </h4>
      <p className="flex-1 text-[13px] leading-snug text-pretty text-dim">{shape.body}</p>
      <HearButton
        playing={playing}
        onClick={() => toggleAutomationDemo(shape.name, shape.fn, target)}
        play={HEAR_SHAPE.play}
        stop={HEAR_SHAPE.stop}
        name={shape.name}
        className="self-start"
      />
    </li>
  );
}

/**
 * The automation shapes in groups, under a picker for the control they move. Each one is drawn
 * as a small lane and can be heard. A panel body: the page's Panel gives it its title.
 */
export function AutomationShapes() {
  const [target, setTarget] = useState<AutomationTarget>('filter');
  // The audio module owns which shape is playing; subscribing keeps every card's button in sync.
  const playingId = useSyncExternalStore(subscribeAutomationDemo, automationDemoId, noShape);
  const hint = SHAPE_TARGETS.find((t) => t.id === target)?.hint;

  // Leaving the view stops the sound.
  useEffect(() => stopAutomationDemo, []);

  return (
    <>
      <p className="max-w-[80ch] text-[14px] leading-relaxed text-pretty text-dim">
        {SHAPES_INTRO}
      </p>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <Label>{SHAPE_TARGET_LABEL}</Label>
        <Segmented
          label={SHAPE_TARGET_LABEL}
          size="sm"
          items={SHAPE_TARGETS.map((t) => ({ value: t.id, label: t.label }))}
          value={target}
          onChange={(next) => {
            // The sound is written for one control, so a change starts from silence.
            stopAutomationDemo();
            setTarget(next);
          }}
        />
        {hint && <span className="text-[13px] text-pretty text-faint">{hint}</span>}
      </div>

      {SHAPE_GROUPS.map((group) => (
        <div key={group.title} className="flex flex-col gap-2">
          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
            <h3 className="flex items-center gap-2 text-[13px] font-semibold whitespace-nowrap text-ink">
              <span
                aria-hidden="true"
                className="h-2 w-2 flex-none rounded-[2px]"
                style={{ background: group.color }}
              />
              {group.title}
            </h3>
            <span className="text-[13px] text-pretty text-faint">{group.hint}</span>
          </div>
          <TileGrid as="ul" label={group.title} count={SHAPE_COLS} max={6} minTile={132}>
            {group.shapes.map((s) => (
              <ShapeCard
                key={s.name}
                shape={s}
                color={group.color}
                playing={playingId === s.name}
                target={target}
              />
            ))}
          </TileGrid>
        </div>
      ))}
    </>
  );
}
