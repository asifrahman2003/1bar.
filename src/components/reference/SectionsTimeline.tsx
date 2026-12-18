/**
 * @file src/components/reference/SectionsTimeline.tsx
 * @author Asifur Rahman
 * @description The estimated sections of each track (intro, build, drop and so on) drawn like
 * Live's Arrangement View: a bar ruler, the sections as coloured clips, and a short lane with the
 * energy and low-end curves under them. Positions are in bars and beats like Live. Exports
 * SectionsPanel.
 */
'use client';

import { useEffect, useRef, useState } from 'react';
import { SECTIONS_COPY, SECTION_COLORS, SLOTS } from '@/content/reference';
import { barCurves, type SectionLabel } from '@/lib/analysis/sections';
import { Panel } from '@/components/v3';
import { formatTime } from './format';
import { TrackName, type useLoaded } from './MetricPanels';

type Loaded = ReturnType<typeof useLoaded>[number];

/** Height of the curve lane's drawing box (the lane itself is a fixed 56px). */
const H = 100;
/** Bar steps the ruler may number by, like Live's ruler as you zoom out. */
const RULER_STEPS = [1, 2, 4, 8, 16, 32, 64];
/** Least room between two numbered bars, in pixels. */
const RULER_GAP = 34;
/** A shorter clip name for when the full one does not fit. Short names have no other form. */
const SHORT: Partial<Record<SectionLabel, string>> = { Breakdown: 'Break' };

/** "1.1": the bar and beat where a section starts, counted from 1 like Live. */
const barBeat = (bar: number) => `${bar + 1}.1`;

/** Roughly how wide a clip name is at 11.5px semibold, plus the clip's padding. */
const nameWidth = (s: string) => s.length * 7.2 + 12;

/**
 * The name a clip `px` wide can show whole: the name, a short form, or nothing (the list under
 * the clips always has every name), never a name cut to one letter.
 */
function clipName(label: SectionLabel, px: number): string {
  if (px >= nameWidth(label)) return label;
  const short = SHORT[label];
  return short && px >= nameWidth(short) ? short : '';
}

/** Width of an element in pixels, kept up to date as it resizes. 0 until measured. */
function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // The observer reports the first size as soon as it starts observing.
    const ro = new ResizeObserver(([entry]) => setWidth(entry?.contentRect.width ?? 0));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width] as const;
}

function Timeline({ id, slot, showName }: Loaded & { showName: boolean }) {
  const [laneRef, width] = useWidth<HTMLDivElement>();
  const bars = slot.bars;
  const sections = slot.sections;
  const n = bars?.energy.length ?? 0;
  if (!bars || n < 8) {
    return (
      <div className="flex flex-col gap-2">
        {showName ? <TrackName id={id} /> : null}
        <p className="text-dim">{SECTIONS_COPY.tooShort}</p>
      </div>
    );
  }
  const curves = barCurves(bars);
  const line = (v: number[]) =>
    v
      .map(
        (y, i) => `${i ? 'L' : 'M'}${(i + 0.5).toFixed(1)} ${(H - 10 - y * (H - 20)).toFixed(1)}`,
      )
      .join(' ');
  // The clips show the energy as a waveform, mirrored around the middle like an audio clip.
  const top = curves.energy.map((e, i) => `${i ? 'L' : 'M'}${i + 0.5} ${(42 - e * 34).toFixed(1)}`);
  const bottom = curves.energy.map((e, i) => `L${i + 0.5} ${(58 + e * 34).toFixed(1)}`).reverse();
  const wave = `${top.join(' ')} ${bottom.join(' ')} Z`;

  const pct = (b: number) => `${((b / n) * 100).toFixed(3)}%`;
  const label = `${SLOTS[id].name}, estimated sections over ${n} bars at ${slot.bpm.toFixed(1)} BPM: ${sections
    .map((s) => `${s.label} from bar ${s.start + 1} to ${s.end}`)
    .join(', ')}.`;

  const pxPerBar = width / n;
  const step = RULER_STEPS.find((s) => s * pxPerBar >= RULER_GAP) ?? 128;
  const numbered: number[] = [];
  // Leave out a number too close to the right edge to fit.
  for (let b = 0; b < n; b += step) if (width === 0 || (n - b) * pxPerBar >= 20) numbered.push(b);
  const ticks = pxPerBar >= 5 ? Array.from({ length: n - 1 }, (_, i) => i + 1) : numbered.slice(1);

  return (
    <div className="flex flex-col gap-2.5">
      {showName ? <TrackName id={id} /> : null}
      <div
        ref={laneRef}
        role="img"
        aria-label={label}
        className="overflow-hidden rounded-[3px] border border-line bg-well"
      >
        {/* The bar ruler, numbered like Live's (1, 5, 9…) with a short tick on every bar. */}
        <div aria-hidden="true" className="relative h-5 border-b border-line bg-head">
          <svg
            viewBox={`0 0 ${n} 20`}
            preserveAspectRatio="none"
            className="absolute inset-0 size-full"
          >
            {ticks.map((b) => (
              <line
                key={b}
                x1={b}
                x2={b}
                y1={b % step === 0 ? 0 : 14}
                y2={20}
                stroke="var(--color-line-strong)"
                vectorEffect="non-scaling-stroke"
              />
            ))}
          </svg>
          {numbered.map((b) => (
            <span
              key={b}
              className="absolute top-1 pl-1 font-mono text-[10.5px] leading-none text-faint tabular-nums"
              style={{ left: pct(b) }}
            >
              {b + 1}
            </span>
          ))}
        </div>

        {/* The sections as clips: a coloured title bar with the name, the energy as a waveform. */}
        <div aria-hidden="true" className="relative h-[38px]">
          {sections.map((s) => (
            <div
              key={s.start}
              title={`${s.label}, ${barBeat(s.start)}`}
              className="absolute inset-y-0 flex flex-col overflow-hidden border-r-2 border-well"
              style={{ left: pct(s.start), width: pct(s.end - s.start) }}
            >
              <div
                className="flex h-[15px] flex-none items-center px-1.5"
                style={{ background: SECTION_COLORS[s.label] }}
              >
                <span className="text-[11.5px] leading-none font-semibold whitespace-nowrap text-on-amber">
                  {clipName(s.label, (s.end - s.start) * pxPerBar - 2)}
                </span>
              </div>
              <div
                className="flex-1"
                style={{
                  background: `color-mix(in srgb, ${SECTION_COLORS[s.label]} 40%, var(--color-well))`,
                }}
              />
            </div>
          ))}
          <svg
            viewBox={`0 0 ${n} 100`}
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[23px] w-full"
          >
            <path d={wave} fill="rgb(0 0 0 / 0.42)" />
          </svg>
        </div>

        {/* A short lane under the clips with the two curves, like an automation lane. */}
        <div aria-hidden="true" className="relative h-14 border-t border-line">
          <svg
            viewBox={`0 0 ${n} ${H}`}
            preserveAspectRatio="none"
            className="absolute inset-0 size-full"
          >
            {numbered.slice(1).map((b) => (
              <line
                key={`grid-${b}`}
                x1={b}
                x2={b}
                y1={0}
                y2={H}
                stroke="var(--color-line)"
                vectorEffect="non-scaling-stroke"
              />
            ))}
            {sections.slice(1).map((s) => (
              <line
                key={s.start}
                x1={s.start}
                x2={s.start}
                y1={0}
                y2={H}
                stroke="var(--color-faint)"
                strokeOpacity={0.6}
                vectorEffect="non-scaling-stroke"
              />
            ))}
            <path
              d={line(curves.low)}
              fill="none"
              stroke="var(--color-orange)"
              strokeWidth={1.5}
              strokeDasharray="5 4"
              vectorEffect="non-scaling-stroke"
            />
            <path
              d={line(curves.energy)}
              fill="none"
              stroke="var(--color-ink)"
              strokeWidth={1.5}
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        </div>
      </div>

      {/* Every section by name, so a clip too narrow for its name is still easy to read. */}
      <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-[13px] text-ink">
        {sections.map((s) => (
          <li key={s.start} className="flex items-center gap-1.5 whitespace-nowrap">
            <span
              aria-hidden="true"
              className="size-2.5 flex-none rounded-[2px]"
              style={{ background: SECTION_COLORS[s.label] }}
            />
            <span className="font-semibold">{s.label}</span>
            <span className="font-mono text-[12px] text-faint">
              {barBeat(s.start)} · {formatTime(bars.start[s.start] ?? 0)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Estimated sections per track: clips on a bar ruler over a short lane of energy curves. */
export function SectionsPanel({ loaded, grow }: { loaded: Loaded[]; grow?: boolean }) {
  return (
    <Panel
      title={SECTIONS_COPY.title}
      color="var(--color-pink)"
      meta={SECTIONS_COPY.meta}
      grow={grow}
      bodyClassName="gap-5"
    >
      <div className="flex flex-wrap gap-x-5 gap-y-1 text-[13px] text-dim" aria-hidden="true">
        <span className="flex items-center gap-2">
          <span className="h-[2px] w-5 rounded-full bg-ink" />
          {SECTIONS_COPY.energy}
        </span>
        <span className="flex items-center gap-2">
          <span className="h-0 w-5 border-t-2 border-dashed border-orange" />
          {SECTIONS_COPY.low}
        </span>
      </div>
      {loaded.map((l) => (
        <Timeline key={l.id} {...l} showName={loaded.length > 1} />
      ))}
      <p className="text-[13px] text-pretty text-faint">{SECTIONS_COPY.note}</p>
    </Panel>
  );
}
