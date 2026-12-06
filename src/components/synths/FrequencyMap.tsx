/**
 * @file src/components/synths/FrequencyMap.tsx
 * @author Asifur Rahman
 * @description The frequency map on the Synths page: EQ bands and the rough home of each part of a
 * track, 20 Hz to 20 kHz on a log axis, plus tip cards. Exports FrequencyMap.
 */

import { FREQ_BANDS, FREQ_LANES, FREQ_LANES_LABEL, FREQ_TICKS, FREQ_TIPS } from '@/content/synths';
import { logPosition } from '@/theory/synth';

const pct = (f: number) => `${(logPosition(f) * 100).toFixed(2)}%`;
const span = (lo: number, hi: number) =>
  `${((logPosition(hi) - logPosition(lo)) * 100).toFixed(2)}%`;
const hz = (f: number) => (f >= 1000 ? `${f / 1000} kHz` : `${f} Hz`);
/** Phones only have room for one tick per decade. */
const PHONE_TICKS = new Set([20, 200, 2000, 20000]);
/** A name column beside each lane from 768px; below that the name sits above the lane. */
const ROW = 'flex flex-col gap-0.5 md:flex-row md:gap-2.5';
const NAME = 'text-[12px] leading-tight text-dim md:w-[84px] md:flex-none md:text-[13px]';

/** EQ bands and the rough home of each part of a track, 20 Hz to 20 kHz on a log axis. */
export function FrequencyMap() {
  return (
    <>
      <div className="min-w-0 rounded-[4px] border border-line bg-panel p-3 md:p-4">
        <div className="flex flex-col gap-3.5">
          <ul
            aria-label="EQ bands in hertz"
            className="grid grid-cols-2 gap-x-3 gap-y-1.5 md:flex md:flex-wrap md:gap-x-5 md:gap-y-2 lg:justify-between lg:gap-3.5"
          >
            {FREQ_BANDS.map((b) => (
              <li key={b.name} className="flex items-center gap-1.5 whitespace-nowrap">
                <span
                  aria-hidden="true"
                  className="size-3 flex-none rounded-[3px]"
                  style={{ background: b.color }}
                />
                <span className="text-[14px] font-semibold">{b.name}</span>
                <span className="font-mono text-[12px] text-dim">{b.range}</span>
              </li>
            ))}
          </ul>

          <div className={`${ROW} md:items-stretch`}>
            <div className={`${NAME} flex items-center`}>Bands</div>
            <div aria-hidden="true" className="relative h-7 md:flex-[1_1_0]">
              {FREQ_BANDS.map((b) => (
                <div
                  key={b.name}
                  className="absolute inset-y-0 rounded-[3px]"
                  style={{
                    left: pct(b.lo),
                    width: `calc(${span(b.lo, b.hi)} - 2px)`,
                    background: b.color,
                  }}
                />
              ))}
            </div>
          </div>

          <div role="img" aria-label={FREQ_LANES_LABEL} className="flex flex-col gap-1">
            {FREQ_LANES.map((l) => (
              <div key={l.name} className={`${ROW} md:items-center`}>
                <div className={NAME}>{l.name}</div>
                <div className="relative h-[22px] rounded-[3px] bg-inset md:flex-[1_1_0]">
                  <div
                    title={`${l.name}: ${hz(l.lo)} to ${hz(l.hi)}`}
                    className="absolute inset-y-0 rounded-[3px]"
                    style={{ left: pct(l.lo), width: span(l.lo, l.hi), background: l.color }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div aria-hidden="true" className="flex gap-2.5">
            <div className="hidden w-[84px] flex-none font-mono text-[11px] text-dim md:block">
              Hz
            </div>
            <div className="relative h-4 flex-[1_1_0] font-mono text-[11px] text-dim">
              {FREQ_TICKS.map((t, i) => (
                <span
                  key={t.hz}
                  className={`absolute top-0 whitespace-nowrap ${PHONE_TICKS.has(t.hz) ? '' : 'max-md:hidden'}`}
                  style={{
                    left: pct(t.hz),
                    transform:
                      i === 0
                        ? 'none'
                        : i === FREQ_TICKS.length - 1
                          ? 'translateX(-100%)'
                          : 'translateX(-50%)',
                  }}
                >
                  {t.label}
                  {i === FREQ_TICKS.length - 1 ? <span className="md:hidden"> Hz</span> : null}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(340px,100%),1fr))] gap-2">
        {FREQ_TIPS.map((t) => (
          <article
            key={t.title}
            className="flex flex-col gap-2.5 rounded-[4px] border border-line bg-panel p-5"
          >
            <div
              className="font-mono text-[12px] tracking-[0.1em]"
              style={{ color: t.source === 'notes' ? 'var(--color-amber)' : 'var(--color-blue)' }}
            >
              {t.source === 'notes' ? 'MY NOTES' : 'ADDED'}
            </div>
            <h3 className="font-sans text-[18px] font-semibold tracking-normal">{t.title}</h3>
            <p className="text-[15px] text-dim">{t.body}</p>
          </article>
        ))}
      </div>
    </>
  );
}
