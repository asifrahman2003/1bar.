/**
 * @file src/components/reference/SectionsTimeline.tsx
 * @author Asifur Rahman
 * @description The estimated sections of each track (intro, build, drop and so on) drawn as a
 * timeline over its energy curves, with positions in bars and beats like Live. Exports
 * SectionsPanel.
 */
'use client';

import { SECTIONS_COPY, SECTION_COLORS, SLOTS } from '@/content/reference';
import { barCurves } from '@/lib/analysis/sections';
import { Panel } from '@/components/ui/Panel';
import { formatTime } from './format';
import { TrackName, type useLoaded } from './MetricPanels';

type Loaded = ReturnType<typeof useLoaded>[number];

const H = 100;

/** "1.1": the bar and beat where a section starts, counted from 1 like Live. */
const barBeat = (bar: number) => `${bar + 1}.1`;

function Timeline({ id, slot, showName }: Loaded & { showName: boolean }) {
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
      .map((y, i) => `${i ? 'L' : 'M'}${(i + 0.5).toFixed(1)} ${(H - 8 - y * (H - 24)).toFixed(1)}`)
      .join(' ');
  const pct = (b: number) => `${((b / n) * 100).toFixed(2)}%`;
  const label = `${SLOTS[id].name}, estimated sections over ${n} bars at ${slot.bpm.toFixed(1)} BPM: ${sections
    .map((s) => `${s.label} from bar ${s.start + 1} to ${s.end}`)
    .join(', ')}.`;
  // Hide axis labels that would crowd the one before.
  const ticks = sections.reduce<{ bar: number; show: boolean; last: number }[]>((acc, s) => {
    const last = acc[acc.length - 1]?.last ?? -Infinity;
    const show = s.start === 0 || s.start - last >= n * 0.09;
    acc.push({ bar: s.start, show, last: show ? s.start : last });
    return acc;
  }, []);

  return (
    <div className="flex flex-col gap-2.5">
      {showName ? <TrackName id={id} /> : null}
      <div role="img" aria-label={label} className="flex flex-col gap-1">
        <div aria-hidden="true" className="relative h-7">
          {sections.map((s) => (
            <div
              key={s.start}
              className="absolute inset-y-0 flex items-center overflow-hidden rounded-[3px] border-r-2 border-panel px-1.5"
              style={{
                left: pct(s.start),
                width: pct(s.end - s.start),
                background: SECTION_COLORS[s.label],
              }}
            >
              <span className="truncate text-[12px] font-semibold text-bg">{s.label}</span>
            </div>
          ))}
        </div>
        <div className="relative h-[110px] overflow-hidden rounded-[3px] border border-line bg-well">
          <svg
            aria-hidden="true"
            viewBox={`0 0 ${n} ${H}`}
            preserveAspectRatio="none"
            className="absolute inset-0 size-full"
          >
            {sections.map((s) => (
              <rect
                key={s.start}
                x={s.start}
                y={0}
                width={s.end - s.start}
                height={H}
                style={{ fill: SECTION_COLORS[s.label] }}
                opacity={0.1}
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
              strokeWidth={2}
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        </div>
        <div aria-hidden="true" className="relative h-4 font-mono text-[11px] text-dim">
          {ticks.map((t) =>
            t.show ? (
              <span
                key={t.bar}
                className="absolute top-0 whitespace-nowrap"
                style={{
                  left: pct(t.bar),
                  transform: t.bar / n > 0.9 ? 'translateX(-100%)' : 'none',
                }}
              >
                {barBeat(t.bar)}
              </span>
            ) : null,
          )}
        </div>
      </div>

      <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-[13px]">
        {sections.map((s) => (
          <li key={s.start} className="flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="size-2.5 flex-none rounded-[2px]"
              style={{ background: SECTION_COLORS[s.label] }}
            />
            <span className="font-semibold">{s.label}</span>
            <span className="font-mono text-[12px] text-dim">
              {barBeat(s.start)} · {formatTime(bars.start[s.start] ?? 0)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Estimated sections per track: a timeline of labelled parts over the energy curves. */
export function SectionsPanel({ loaded }: { loaded: Loaded[] }) {
  return (
    <Panel
      title={SECTIONS_COPY.title}
      color="var(--color-pink)"
      meta={SECTIONS_COPY.meta}
      bodyClassName="flex flex-col gap-6 p-4 sm:p-5"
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
      <p className="text-[13px] text-dim">{SECTIONS_COPY.note}</p>
    </Panel>
  );
}
