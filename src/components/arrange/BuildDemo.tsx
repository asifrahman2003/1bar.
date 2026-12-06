/**
 * @file src/components/arrange/BuildDemo.tsx
 * @author Asifur Rahman
 * @description The playable four-bar build-up and drop on the Arrange page, drawn as lanes (kick,
 * snare roll, filter and other curves, bass and hook). Playback lives in src/audio/buildDemo.ts;
 * the overlay that tracks it is CSS animation driven by custom properties, so React does not re-
 * render per frame.
 */
'use client';

import { useEffect, useSyncExternalStore, type CSSProperties, type ReactNode } from 'react';
import { Panel } from '@/components/ui/Panel';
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
        className="hidden h-[26px] w-[92px] flex-none items-center rounded-[3px] px-2 text-[12px] font-semibold text-bg md:flex"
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
      <div className="relative h-[26px] min-w-0 overflow-hidden rounded-[3px] bg-inset md:flex-1">
        {children}
      </div>
    </div>
  );
}

/** The playable four-bar build and drop, with a lane per thing that changes. */
export function BuildDemo() {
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
      bodyClassName="flex flex-col gap-4 p-4 md:p-5"
    >
      {/* Phones: a full-width play button under the text. Desktop: the button sits right of it. */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between md:gap-6">
        <p className="text-[15px] text-dim md:max-w-[56ch]">{BUILD_DEMO.text}</p>
        <div className="flex items-center gap-3 md:flex-none">
          <button
            type="button"
            className="btn-primary justify-center max-md:flex-1"
            aria-pressed={playing}
            onClick={toggleBuildDemo}
          >
            <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12">
              {playing ? (
                <rect x="2" y="2" width="8" height="8" fill="currentColor" />
              ) : (
                <path d="M3 1.5v9l7.5-4.5z" fill="currentColor" />
              )}
            </svg>
            {playing ? BUILD_DEMO.stop : BUILD_DEMO.play}
          </button>
          {status ? (
            <span
              aria-live="polite"
              className="font-mono text-[13px] whitespace-nowrap text-dim md:order-first"
            >
              {status}
            </span>
          ) : null}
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
                    className={`${drop ? 'font-bold text-amber' : now ? 'text-ink' : 'text-dim'} ${now ? 'underline decoration-2 underline-offset-4' : ''}`}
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
