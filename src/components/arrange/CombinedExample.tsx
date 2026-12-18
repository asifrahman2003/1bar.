/**
 * @file src/components/arrange/CombinedExample.tsx
 * @author Asifur Rahman
 * @description The Arrange page's combined example: 16 bars of call and response with every other
 * part, drawn with LaneChart and playable, plus how the section hands over. How to build it in Live
 * is in the view's guide column.
 */
'use client';

import Link from 'next/link';
import { useEffect, useRef, useSyncExternalStore } from 'react';
import { Callout, Panel } from '@/components/v3';
import { TileGrid } from '@/components/v3/TileGrid';
import {
  callResponsePlaying,
  stopCallResponse,
  subscribeCallResponse,
  toggleCallResponse,
} from '@/audio/callResponseDemo';
import { COMBINE as COPY, COMBINE_LANES } from '@/content/arrange';
import { COMBINED_BARS } from '@/theory/phrase';
import { HearButton, Highlight } from './Cards';
import { LaneChart, usePlayhead } from './LaneChart';

/**
 * Call and response with every other part: 16 bars drawn as lanes, who plays where, how the
 * section hands over, and how to build it in Live. "Hear it" plays what is drawn.
 */
export function CombinedExample({ className }: { className?: string }) {
  const now = useSyncExternalStore(subscribeCallResponse, callResponsePlaying, () => null);
  const playing = now === 'combined';
  const chart = useRef<HTMLDivElement>(null);

  // Leaving the page stops the sound.
  useEffect(() => stopCallResponse, []);
  usePlayhead(chart, playing);

  return (
    <Panel title={COPY.title} color="var(--color-pink)" meta={COPY.meta} className={className} grow>
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <div className="flex min-w-0 flex-[1_1_320px] flex-col gap-1.5">
          <p className="text-[14px] leading-relaxed text-pretty text-dim">{COPY.body}</p>
          <Highlight>{COPY.highlight}</Highlight>
        </div>
        <HearButton
          playing={playing}
          onClick={() => toggleCallResponse('combined')}
          play={COPY.play}
          stop={COPY.stop}
          name={COPY.what}
        />
      </div>

      <LaneChart
        bars={COMBINED_BARS}
        lanes={COMBINE_LANES}
        label={COPY.ariaLabel}
        chartRef={chart}
      />

      <TileGrid as="ul" count={COPY.points.length} max={3} minTile={220}>
        {COPY.points.map((p) => (
          <li
            key={p.name}
            className="flex flex-col gap-1 rounded border border-line bg-inset/60 px-3 py-2.5"
          >
            <span className="flex flex-wrap items-baseline justify-between gap-x-2">
              <span className="text-[13.5px] font-semibold whitespace-nowrap text-ink">
                {p.name}
              </span>
              <span className="font-mono text-[11px] whitespace-nowrap text-pink">{p.when}</span>
            </span>
            <span className="text-[13.5px] leading-relaxed text-pretty text-dim">{p.text}</span>
          </li>
        ))}
      </TileGrid>

      <Callout label={COPY.next.title}>
        <p className="text-pretty">{COPY.next.body}</p>
        <ul className="mt-1.5 flex flex-wrap gap-x-5 gap-y-1">
          {COPY.next.links.map((l) => (
            <li key={l.label}>
              <Link
                href={l.href}
                className="text-[13.5px] text-amber-text underline underline-offset-2 hover:text-amber"
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      </Callout>
    </Panel>
  );
}
