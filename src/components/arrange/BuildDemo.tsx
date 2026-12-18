/**
 * @file src/components/arrange/BuildDemo.tsx
 * @author Asifur Rahman
 * @description The playable four-bar build-up and drop on the Arrange page, drawn as lanes (kick,
 * snare roll, filter and other curves, bass and hook). Playback lives in src/audio/buildDemo.ts;
 * the overlay that tracks it is CSS animation driven by custom properties, so React does not re-
 * render per frame. A v3 Panel with the play button as its one primary action.
 */
'use client';

import { useEffect, useSyncExternalStore, type CSSProperties, type ReactNode } from 'react';
import { Panel } from '@/components/v3';
import { BUILD_CURVES, BUILD_DEMO } from '@/content/arrange';
import {
  BUILD_BARS,
  DEMO_BARS,
  buildHits,
  buildTiming,
  getBuildDemoServerState,
  getBuildDemoState,
  stopBuildDemo,
  subscribeBuildDemo,
  toggleBuildDemo,
} from '@/audio/buildDemo';
import styles from './arrange.module.css';
import { HearButton } from './Cards';

// Computed once at module load: the demo's hits and timing never change.
const HITS = buildHits();
const KICKS = HITS.filter((h) => h.voice === 'kick');
const SNARES = HITS.filter((h) => h.voice === 'snare');
const TIMING = buildTiming();
const pct = (bars: number) => `${((bars / DEMO_BARS) * 100).toFixed(2)}%`;

/** A coloured chip beside the lane; below 768px, coloured text above it instead. */
function LaneLabel({ name, color }: { name: string; color: string }) {
  return (
    <>
      <span className="text-[12px] leading-tight font-semibold md:hidden" style={{ color }}>
        {name}
      </span>
      <div
        className="hidden h-[26px] w-[92px] flex-none items-center rounded-[3px] px-2 text-[12px] font-semibold whitespace-nowrap text-on-amber md:flex"
        style={{ background: color }}
      >
        {name}
      </div>
    </>
  );
}

function Lane({ name, color, children }: { name: string; color: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5 md:flex-row md:items-center md:gap-2.5">
      <LaneLabel name={name} color={color} />
      <div className="relative h-[26px] min-w-0 overflow-hidden rounded-[3px] bg-well md:flex-1">
        {children}
      </div>
    </div>
  );
}

/** The playable four-bar build and drop, with a lane per thing that changes. */
export function BuildDemo({ className }: { className?: string }) {
  const { playing, bar, run, leadIn } = useSyncExternalStore(
    subscribeBuildDemo,
    getBuildDemoState,
    getBuildDemoServerState,
  );

  // Leaving the page stops the demo, since its Stop button goes with it.
  useEffect(() => () => stopBuildDemo(), []);

  const status = !playing ? '' : bar < 0 ? '' : bar >= BUILD_BARS ? 'Drop' : `Bar ${bar + 1} of 4`;
  // The overlay animates in CSS; these custom properties line its timing up with the audio clock.
  const overlayVars = {
    '--arr-total': `${TIMING.total.toFixed(3)}s`,
    '--arr-lead': `${leadIn.toFixed(3)}s`,
    '--arr-drop': `${(leadIn + TIMING.dropAt).toFixed(3)}s`,
  } as CSSProperties;

  return (
    <Panel
      title={BUILD_DEMO.title}
      color="var(--color-blue)"
      meta={BUILD_DEMO.meta}
      className={className}
      scroll={false}
    >
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <p className="min-w-0 flex-[1_1_320px] text-[14px] leading-relaxed text-pretty text-dim">
          {BUILD_DEMO.text}
        </p>
        <div className="flex items-center gap-3">
          {status ? (
            <span
              aria-live="polite"
              className="font-mono text-[12px] whitespace-nowrap text-dim tabular-nums"
            >
              {status}
            </span>
          ) : null}
          <HearButton
            primary
            playing={playing}
            onClick={toggleBuildDemo}
            play={BUILD_DEMO.play}
            stop={BUILD_DEMO.stop}
          />
        </div>
      </div>

      <div className="min-w-0">
        <div role="img" aria-label={BUILD_DEMO.ariaLabel} className="relative flex flex-col gap-1">
          <div className="flex gap-2.5">
            <div className="hidden w-[92px] flex-none md:block" />
            <div className="grid min-w-0 flex-1 grid-cols-5 font-mono text-[12px]">
              {BUILD_DEMO.columns.map((c, i) => {
                const now = playing && bar === i;
                const drop = i === BUILD_BARS;
                return (
                  <span
                    key={c}
                    className={`${drop ? 'font-semibold text-amber-text' : now ? 'text-ink' : 'text-faint'} ${now ? 'underline decoration-2 underline-offset-4' : ''}`}
                  >
                    {c}
                  </span>
                );
              })}
            </div>
          </div>

          <Lane name="Kick" color="#FFB32C">
            {KICKS.map((h) => (
              <div
                key={h.at}
                className="absolute top-[3px] bottom-[3px] rounded-[2px] bg-amber"
                style={{ left: pct(h.at), width: 'calc(2.4% - 2px)' }}
              />
            ))}
          </Lane>
          <Lane name="Snare roll" color="#F598B4">
            {SNARES.map((h) => (
              <div
                key={h.at}
                className="absolute top-[5px] bottom-[5px] w-[2px] bg-pink"
                style={{ left: pct(h.at) }}
              />
            ))}
          </Lane>
          {BUILD_CURVES.map((c) => (
            <Lane key={c.name} name={c.name} color={c.color}>
              <svg
                aria-hidden="true"
                viewBox="0 0 500 26"
                preserveAspectRatio="none"
                className="absolute inset-0 size-full"
              >
                <path
                  d={c.path}
                  fill="none"
                  stroke={c.color}
                  strokeWidth={2.5}
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
            </Lane>
          ))}
          <Lane name="Bass + hook" color="#FF8A4C">
            <div
              className="absolute top-[3px] bottom-[3px] rounded-[2px] bg-orange"
              style={{ left: pct(BUILD_BARS), width: `calc(${pct(1)} - 2px)` }}
            />
          </Lane>

          {playing ? (
            // A new `key` per run remounts the overlay, so its CSS animations restart from zero.
            <div
              key={run}
              aria-hidden="true"
              className="pointer-events-none absolute top-[22px] right-0 bottom-0 left-0 overflow-hidden rounded-[3px] md:left-[102px]"
              style={overlayVars}
            >
              <div className={styles.fill} />
              <div className={styles.flash} />
              <div className={styles.run} />
            </div>
          ) : null}
        </div>
      </div>
    </Panel>
  );
}
