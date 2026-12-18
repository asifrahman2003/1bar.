/**
 * @file src/components/arrange/SnareRoll.tsx
 * @author Asifur Rahman
 * @description The snare roll example on the Arrange page: four bars of hits that double in speed
 * each bar, the kick underneath, the gap before the drop, and a button that plays exactly what is
 * drawn. It renders a panel body; the page's Panel gives it its title.
 */
'use client';

import { useEffect, useRef, useSyncExternalStore } from 'react';
import { BUILD_BARS, snareRoll } from '@/audio/buildDemo';
import {
  ROLL_BARS,
  rollKicks,
  snareRollPlayhead,
  snareRollPlaying,
  stopSnareRoll,
  subscribeSnareRoll,
  toggleSnareRoll,
} from '@/audio/snareRollDemo';
import { SNARE_ROLL as COPY } from '@/content/arrange';
import { GuideSteps, Label } from '@/components/v3';
import { TileGrid } from '@/components/v3/TileGrid';
import { HearButton, Highlight, guideSteps } from './Cards';

const HITS = snareRoll();
const KICKS = rollKicks();
const LOUDEST = Math.max(...HITS.map((h) => h.vol));
/** A position in bars as a percentage across the whole example. */
const pct = (bars: number) => `${(bars / ROLL_BARS) * 100}%`;

/**
 * The snare roll on its own: four bars of hits drawn where they fall, doubling in speed each
 * bar, with the kick under it and the gap before the drop. "Hear the roll" plays exactly what
 * is drawn.
 */
export function SnareRoll() {
  const playing = useSyncExternalStore(subscribeSnareRoll, snareRollPlaying, () => false);
  const head = useRef<HTMLDivElement>(null);

  // Leaving the page stops the sound.
  useEffect(() => stopSnareRoll, []);

  // One rAF loop moves the playhead through a ref; React does not re-render per frame.
  useEffect(() => {
    if (!playing) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = head.current;
    let raf = 0;
    const frame = () => {
      const f = snareRollPlayhead();
      if (el) {
        el.style.opacity = f === null ? '0' : '1';
        if (f !== null) el.style.transform = `translateX(${(f * 100).toFixed(3)}%)`;
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      if (el) el.style.opacity = '0';
    };
  }, [playing]);

  const counts = Array.from(
    { length: BUILD_BARS },
    (_, b) => HITS.filter((h) => Math.floor(h.at) === b).length,
  );
  const lastHit = Math.max(...HITS.map((h) => h.at));

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <div className="flex min-w-0 flex-[1_1_320px] flex-col gap-1.5">
          <p className="text-[14px] leading-relaxed text-pretty text-dim">{COPY.body}</p>
          <Highlight>{COPY.highlight}</Highlight>
        </div>
        <HearButton
          primary
          playing={playing}
          onClick={toggleSnareRoll}
          play={COPY.play}
          stop={COPY.stop}
        />
      </div>

      <div className="flex flex-col gap-1">
        <div
          role="img"
          aria-label={`A snare roll over four bars. ${COPY.bars.map((b, i) => `${b.name}, ${b.grid}: ${counts[i]} hits.`).join(' ')} The hits get louder and, in the last bar, higher in pitch. The roll stops just before the drop, leaving a short gap. A kick plays on every beat of the first three bars and again on the drop.`}
          className="relative h-[96px] overflow-hidden rounded border border-line bg-well"
        >
          {/* Bar lines, and the drop. */}
          {Array.from({ length: BUILD_BARS }, (_, b) => (
            <span key={b} className="absolute inset-y-0 w-px bg-line" style={{ left: pct(b) }} />
          ))}
          <span
            className="absolute inset-y-0 right-0 bg-amber/15"
            style={{ left: pct(BUILD_BARS) }}
          />
          {/* The gap between the last hit and the drop. */}
          <span
            className="absolute inset-y-0 bg-pink/15"
            style={{ left: pct(lastHit + 1 / 64), width: pct(BUILD_BARS - lastHit - 1 / 64) }}
          />
          {KICKS.map((at) => (
            <span
              key={`k${at}`}
              className="absolute bottom-0 h-2 w-1 rounded-t-[1px] bg-amber"
              style={{ left: pct(at) }}
            />
          ))}
          {HITS.map((h) => (
            <span
              key={h.at}
              className="absolute bottom-3 w-[2px] rounded-t-[1px] bg-pink"
              style={{ left: pct(h.at), height: `${14 + (h.vol / LOUDEST) * 60}%` }}
            />
          ))}
          <div ref={head} className="pointer-events-none absolute inset-0 opacity-0">
            <div className="absolute inset-y-0 -left-px w-0.5 bg-white" />
          </div>
        </div>
        <div aria-hidden="true" className="relative h-4 font-mono text-[11px] text-dim">
          {COPY.bars.map((b, i) => (
            <span key={b.name} className="absolute" style={{ left: pct(i) }}>
              {b.name}
            </span>
          ))}
          <span className="absolute right-0 text-amber-text">{COPY.drop}</span>
        </div>
      </div>

      <TileGrid as="ol" count={COPY.bars.length} max={4}>
        {COPY.bars.map((b, i) => (
          <li
            key={b.name}
            className="flex flex-col gap-1 rounded border border-line bg-inset/60 px-3 py-2.5"
          >
            <span className="flex items-baseline justify-between gap-2">
              <span className="text-[13.5px] font-semibold whitespace-nowrap text-ink">
                {b.name}
              </span>
              <span className="font-mono text-[11px] whitespace-nowrap text-pink">{b.grid}</span>
            </span>
            <span className="text-[13.5px] leading-relaxed text-pretty text-dim">
              {b.text} <span className="sr-only">{counts[i]} hits.</span>
            </span>
          </li>
        ))}
      </TileGrid>

      <ul className="flex flex-wrap gap-x-[18px] gap-y-1.5 text-[12.5px] text-dim">
        <li className="flex items-center gap-1.5">
          <span aria-hidden="true" className="h-3.5 w-[3px] rounded-[1px] bg-pink" />
          {COPY.legend.snare}
        </li>
        <li className="flex items-center gap-1.5">
          <span aria-hidden="true" className="h-2 w-1 rounded-[1px] bg-amber" />
          {COPY.legend.kick}
        </li>
        <li className="flex items-center gap-1.5">
          <span aria-hidden="true" className="size-3.5 rounded-[2px] bg-pink/25" />
          {COPY.legend.gap}
        </li>
      </ul>

      <div className="flex flex-col gap-1">
        <Label>In Live</Label>
        <GuideSteps steps={guideSteps(COPY.inLive)} />
      </div>
    </>
  );
}
