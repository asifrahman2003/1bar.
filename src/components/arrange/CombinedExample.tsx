/**
 * @file src/components/arrange/CombinedExample.tsx
 * @author Asifur Rahman
 * @description The Arrange page's combined example: 16 bars of call and response with every other
 * part, drawn with LaneChart and playable, plus how the section hands over and how to build it in
 * Live.
 */
'use client';

import Link from 'next/link';
import { useEffect, useRef, useSyncExternalStore } from 'react';
import { Panel } from '@/components/ui/Panel';
import {
  callResponsePlaying,
  stopCallResponse,
  subscribeCallResponse,
  toggleCallResponse,
} from '@/audio/callResponseDemo';
import { COMBINE as COPY, COMBINE_LANES } from '@/content/arrange';
import { COMBINED_BARS } from '@/theory/phrase';
import { StepList } from './Cards';
import { LaneChart, usePlayhead } from './LaneChart';

/**
 * Call and response with every other part: 16 bars drawn as lanes, who plays where, how the
 * section hands over, and how to build it in Live. "Hear it" plays what is drawn.
 */
export function CombinedExample() {
  const now = useSyncExternalStore(subscribeCallResponse, callResponsePlaying, () => null);
  const playing = now === 'combined';
  const chart = useRef<HTMLDivElement>(null);

  // Leaving the page stops the sound.
  useEffect(() => stopCallResponse, []);
  usePlayhead(chart, playing);

  return (
    <Panel
      title={COPY.title}
      color="var(--color-pink)"
      meta={COPY.meta}
      bodyClassName="flex flex-col gap-4 p-3 sm:p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <p className="m-0 max-w-[70ch] text-[16px]">
          {COPY.body} <span className="hl">{COPY.highlight}</span>
        </p>
        <button
          type="button"
          aria-pressed={playing}
          aria-label={`${playing ? COPY.stop : COPY.play}: ${COPY.what}`}
          onClick={() => toggleCallResponse('combined')}
          className="opt ml-auto border-amber bg-transparent font-semibold whitespace-nowrap text-amber hover:border-amber"
        >
          {playing ? COPY.stop : COPY.play}
        </button>
      </div>

      <LaneChart
        bars={COMBINED_BARS}
        lanes={COMBINE_LANES}
        label={COPY.ariaLabel}
        chartRef={chart}
      />

      <ul className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(min(250px,100%),1fr))] gap-2 p-0">
        {COPY.points.map((p) => (
          <li key={p.name} className="flex flex-col gap-0.5 rounded-[3px] bg-inset p-3">
            <span className="flex flex-wrap items-baseline justify-between gap-x-2">
              <span className="text-[14px] font-semibold">{p.name}</span>
              <span className="font-mono text-[11px] text-pink uppercase">{p.when}</span>
            </span>
            <span className="text-[14px] text-dim">{p.text}</span>
          </li>
        ))}
      </ul>

      <div className="flex flex-col gap-2 rounded-[3px] bg-inset p-3">
        <h4 className="text-[17px]">{COPY.next.title}</h4>
        <p className="m-0 max-w-[70ch] text-[15px] text-dim">{COPY.next.body}</p>
        <ul className="m-0 flex list-none flex-wrap gap-x-5 gap-y-1 p-0">
          {COPY.next.links.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                className="inline-block py-1.5 text-[14px] font-semibold text-amber underline-offset-4 hover:underline"
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <div className="flex flex-col gap-3 border-t border-line pt-4">
        <h4 className="text-[19px]">{COPY.inLiveTitle}</h4>
        <div className="text-[15px]">
          <StepList steps={COPY.inLive} />
        </div>
      </div>
    </Panel>
  );
}
