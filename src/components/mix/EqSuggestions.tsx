/**
 * @file src/components/mix/EqSuggestions.tsx
 * @author Asifur Rahman
 * @description Suggested EQ curves on the Mix page: pick a track to see a sketched curve and the
 * moves that make it. Exports EqSuggestions.
 */
'use client';

import { inView } from 'motion';
import { useEffect, useRef, useState } from 'react';
import { Panel } from '@/components/ui/Panel';
import { EQ_AXIS, EQ_INTRO, EQ_TRACKS, type EqMove } from '@/content/mix';
import { EQ_VIEW, eqCurvePath } from './eqCurve';
import styles from './mix.module.css';
import { ChoiceGroup } from '@/components/ui/ChoiceGroup';

/** "High-pass at 30 Hz", "roll off above 6 kHz": one band, for the chart's text alternative. */
function describe(m: EqMove): string {
  const action = m.action.toLowerCase();
  return m.range.startsWith('Above ')
    ? `${action} above ${m.range.slice(6)}`
    : `${action} at ${m.range}`;
}

/** Pick a track, see a suggested EQ curve and the moves that make it. */
export function EqSuggestions() {
  const [index, setIndex] = useState(0);
  const t = EQ_TRACKS[index] ?? EQ_TRACKS[0]!;
  const chart = useRef<HTMLDivElement>(null);

  // Hold the first draw until the chart scrolls into view. The server HTML
  // shows the finished curve; this only pauses it once scripts have run.
  useEffect(() => {
    const el = chart.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    if (r.top < window.innerHeight && r.bottom > 0) return;
    el.dataset.wait = '';
    return inView(
      el,
      () => {
        delete el.dataset.wait;
      },
      { amount: 0.5 },
    );
  }, []);

  const label = `Suggested EQ curve for ${t.name}, from 20 hertz to 20 kilohertz: ${t.moves
    .map(describe)
    .join(', ')}.`;

  return (
    <Panel
      title={`EQ: ${t.name}`}
      color={t.color}
      meta="Starting point"
      bodyClassName="flex flex-col gap-4 p-4 sm:p-5"
    >
      <ChoiceGroup
        label="Track"
        options={EQ_TRACKS.map((e, i) => ({ value: i, label: e.name }))}
        value={index}
        onChange={setIndex}
      />

      <div className="flex flex-wrap gap-6">
        <div
          ref={chart}
          className={`${styles.chart} flex min-w-0 flex-[2_1_420px] flex-col gap-1.5`}
        >
          <div className="rounded-[3px] bg-well p-2">
            <svg
              role="img"
              aria-label={label}
              viewBox={`0 0 ${EQ_VIEW.width} ${EQ_VIEW.height}`}
              preserveAspectRatio="none"
              className="block h-40 w-full"
            >
              <path
                d={`M0 ${EQ_VIEW.height / 2} H${EQ_VIEW.width}`}
                stroke="var(--color-line)"
                strokeWidth={1}
                strokeDasharray="4 5"
                vectorEffect="non-scaling-stroke"
              />
              <path
                key={t.name}
                d={eqCurvePath(t.bands)}
                fill="none"
                stroke={t.color}
                strokeWidth={2.5}
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
                className={styles.curve}
              />
            </svg>
          </div>
          <div aria-hidden="true" className="flex justify-between font-mono text-[11px] text-dim">
            {EQ_AXIS.map((a) => (
              <span key={a}>{a}</span>
            ))}
          </div>
        </div>

        <ol className="flex min-w-0 flex-[1_1_300px] flex-col gap-2.5">
          {t.moves.map((mv) => (
            <li key={mv.range} className="flex gap-3">
              <span className="min-w-[8ch] flex-none font-mono text-[14px] font-bold text-amber">
                {mv.range}
              </span>
              <span>
                <strong className="font-semibold">{mv.action}</strong>{' '}
                <span className="text-dim">{mv.text}</span>
              </span>
            </li>
          ))}
        </ol>
      </div>

      <p className="text-[14px] text-dim">{EQ_INTRO.footnote}</p>
    </Panel>
  );
}
