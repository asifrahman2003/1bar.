/**
 * @file src/components/arrange/ArrangementTimeline.tsx
 * @author Asifur Rahman
 * @description The Arrange page's club arrangement drawn as lanes, with an energy lane and a slow
 * CSS playhead sweep. It has no state or effects (the sweep is pure CSS), so it needs no
 * 'use client'.
 */
import type { CSSProperties } from 'react';
import { TIMELINE, type TimelineSection } from '@/content/arrange';
import styles from './arrange.module.css';

const cols: CSSProperties = {
  gridTemplateColumns: `repeat(${TIMELINE.columns}, minmax(0, 1fr))`,
};
const sections: readonly TimelineSection[] = TIMELINE.sections;

/**
 * The club arrangement as lanes: one row per layer, one column per block, and
 * an energy lane underneath. Below 768px the layer names sit above their lanes,
 * so all nine blocks fit the screen.
 */
export function ArrangementTimeline() {
  return (
    <div className="min-w-0 rounded-[4px] border border-line bg-panel p-3 md:p-5">
      <div role="img" aria-label={TIMELINE.ariaLabel} className="flex gap-2.5">
        <div className="hidden w-[92px] flex-none flex-col gap-1 md:flex">
          <div className="h-[30px]" />
          {TIMELINE.lanes.map((l) => (
            <div
              key={l.name}
              className="flex h-[30px] items-center rounded-[3px] px-2 text-[13px] font-semibold text-bg"
              style={{ background: l.color }}
            >
              {l.name}
            </div>
          ))}
          <div className="flex h-16 items-end text-[13px] text-dim">Energy</div>
        </div>

        <div className="relative flex min-w-0 flex-1 flex-col gap-1">
          <div
            className="grid h-[30px] items-center gap-[2px] font-mono text-[10px] tracking-tight md:gap-[3px] md:text-[12px] md:tracking-normal"
            style={cols}
          >
            {sections.map((s, i) => (
              <span
                key={`${s.label}-${i}`}
                className={`overflow-hidden whitespace-nowrap ${s.drop ? 'font-bold text-amber' : 'text-dim'}`}
                style={s.span > 1 ? { gridColumn: `span ${s.span}` } : undefined}
              >
                {s.short ? (
                  <>
                    <span className="md:hidden">{s.short}</span>
                    <span className="max-md:hidden">{s.label}</span>
                  </>
                ) : (
                  s.label
                )}
              </span>
            ))}
          </div>
          {TIMELINE.lanes.map((l) => (
            <div key={l.name} className="flex flex-col gap-0.5">
              <span
                className="text-[12px] leading-tight font-semibold md:hidden"
                style={{ color: l.color }}
              >
                {l.name}
              </span>
              <div className="grid h-[22px] gap-[2px] md:h-[30px] md:gap-[3px]" style={cols}>
                {l.on.map((on, i) => (
                  <div
                    key={i}
                    className="rounded-[3px]"
                    style={{ background: on ? l.color : '#303030' }}
                  />
                ))}
              </div>
            </div>
          ))}
          <span className="pt-1 text-[12px] leading-tight text-dim md:hidden">Energy</span>
          <div className="grid h-12 items-end gap-[2px] md:h-16 md:gap-[3px]" style={cols}>
            {TIMELINE.energy.map((e, i) => (
              <div key={i} className="rounded-t-[3px] bg-ink" style={{ height: `${e}%` }} />
            ))}
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-[30px] bottom-0 overflow-hidden"
          >
            <div className={styles.sweep} />
          </div>
        </div>
      </div>
    </div>
  );
}
