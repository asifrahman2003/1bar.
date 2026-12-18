/**
 * @file src/components/arrange/LaneChart.tsx
 * @author Asifur Rahman
 * @description LaneChart draws bars of coloured clip blocks over a bar ruler, like Live's
 * Arrangement View, and usePlayhead moves its playheads while the call-and-response demo plays.
 *
 * Charts longer than eight bars stack into rows of eight when the chart is narrower than 860px (a
 * container query, so it follows the panel, not the window): every clip label stays whole and a
 * phone never scrolls sideways.
 */
'use client';

import { useEffect, type RefObject } from 'react';
import { callResponsePlayhead } from '@/audio/callResponseDemo';
import type { Lane } from '@/content/arrange';
import { clipSpan } from '@/theory/phrase';

const EMPTY = 'var(--color-inset)';

/** One stretch of the chart: a bar ruler and every lane, `per` bars wide, starting at `from`. */
function ChartRow({ lanes, from, per }: { lanes: readonly Lane[]; from: number; per: number }) {
  const columns = { gridTemplateColumns: `repeat(${per}, minmax(0, 1fr))` };
  const tall = per <= 4;
  return (
    <div className="relative flex flex-col gap-1 overflow-hidden">
      <div className="flex gap-2.5">
        <div className="hidden w-[92px] flex-none md:block" />
        <div
          className="grid min-w-0 flex-1 gap-[3px] font-mono text-[11px] whitespace-nowrap text-faint"
          style={columns}
        >
          {Array.from({ length: per }, (_, i) => (
            <span key={i}>{tall ? `Bar ${from + i + 1}` : from + i + 1}</span>
          ))}
        </div>
      </div>
      {lanes.map((lane) => (
        // Below 768px the name sits above its row, so the bars use the full width.
        <div key={lane.name} className="flex flex-col gap-1 md:flex-row md:items-center md:gap-2.5">
          <span
            className="text-[12px] leading-tight font-semibold md:hidden"
            style={{ color: lane.color }}
          >
            {lane.name}
          </span>
          <div
            className={`hidden w-[92px] flex-none items-center rounded-[3px] px-2 text-[12.5px] font-semibold whitespace-nowrap text-on-amber md:flex ${tall ? 'h-[34px]' : 'h-[30px]'}`}
            style={{ background: lane.color }}
          >
            {lane.name}
          </div>
          <div className="grid min-w-0 gap-[3px] md:flex-1" style={columns}>
            {Array.from({ length: per }, (_, i) => (
              <div
                key={i}
                className={`rounded-[3px] ${tall ? 'h-[34px]' : 'h-[30px]'}`}
                style={{ background: EMPTY, gridRow: 1, gridColumn: i + 1 }}
              />
            ))}
            {lane.blocks.map((b) => {
              const part = clipSpan(b, from, per);
              if (!part) return null;
              return (
                <div
                  key={b.from}
                  className={`flex min-w-0 items-center rounded-[3px] font-semibold whitespace-nowrap text-on-amber ${tall ? 'h-[34px] px-2.5 text-[13px]' : `h-[30px] text-[11px] sm:text-[12px] ${part.bars === 1 ? 'justify-center px-0.5' : 'px-1 sm:px-1.5'}`}`}
                  style={{
                    background: b.color,
                    gridRow: 1,
                    gridColumn: `${part.from + 1} / span ${part.bars}`,
                    boxShadow: b.accent ? 'inset 0 0 0 2px var(--color-ink)' : undefined,
                  }}
                >
                  <span className="truncate">{b.text}</span>
                </div>
              );
            })}
          </div>
        </div>
      ))}
      {/* The playhead. The rAF loop in usePlayhead moves it; React never does. */}
      <div
        data-head=""
        data-from={from}
        data-bars={per}
        className="pointer-events-none absolute inset-y-0 right-0 left-0 opacity-0 md:left-[102px]"
      >
        <div className="absolute inset-y-0 -left-px w-0.5 bg-white" />
      </div>
    </div>
  );
}

/**
 * Lanes of coloured blocks over a bar ruler, like clips in Live's Arrangement View. Charts
 * longer than eight bars stack into rows of eight in a box under 860px wide instead of shrinking.
 */
export function LaneChart({
  bars,
  lanes,
  label,
  chartRef,
}: {
  bars: number;
  lanes: readonly Lane[];
  /** What the chart shows, in words. */
  label: string;
  chartRef?: RefObject<HTMLDivElement | null>;
}) {
  const stacked = bars > 8;
  return (
    <div ref={chartRef} role="img" aria-label={label} className="@container">
      <div className={stacked ? 'hidden @min-[860px]:block' : undefined}>
        <ChartRow lanes={lanes} from={0} per={bars} />
      </div>
      {stacked ? (
        <div className="flex flex-col gap-4 @min-[860px]:hidden">
          {Array.from({ length: bars / 8 }, (_, r) => (
            <ChartRow key={r} lanes={lanes} from={r * 8} per={8} />
          ))}
        </div>
      ) : null}
    </div>
  );
}

/**
 * Moves the playheads inside a LaneChart while its example plays. One rAF loop writes to the
 * DOM; nothing re-renders per frame. Does nothing under prefers-reduced-motion.
 */
export function usePlayhead(chart: RefObject<HTMLDivElement | null>, playing: boolean): void {
  useEffect(() => {
    if (!playing) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // Each row has its own playhead; data-from and data-bars say which bars that row covers.
    const heads = Array.from(chart.current?.querySelectorAll<HTMLElement>('[data-head]') ?? []).map(
      (el) => ({ el, from: Number(el.dataset.from), bars: Number(el.dataset.bars) }),
    );
    let raf = 0;
    const frame = () => {
      const at = callResponsePlayhead();
      for (const h of heads) {
        const on = at !== null && at >= h.from && at <= h.from + h.bars;
        h.el.style.opacity = on ? '1' : '0';
        if (on)
          h.el.style.transform = `translateX(${(((at - h.from) / h.bars) * 100).toFixed(3)}%)`;
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      for (const h of heads) h.el.style.opacity = '0';
    };
  }, [chart, playing]);
}
