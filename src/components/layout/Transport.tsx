/**
 * @file src/components/layout/Transport.tsx
 * @author Asifur Rahman
 * @description The Live-style transport bar: play, tempo, tap, key, scale and song position, all
 * bound to the transport store. Key and scale are dropdowns with ‹ › steppers either side.
 * Exports Transport.
 */
'use client';

import { useState } from 'react';
import { ROOT_NAMES } from '@/theory/notes';
import { SCALES, SCALE_GROUPS } from '@/theory/scales';
import { SelectChevron } from '@/components/ui/SelectChevron';
import { useTransport } from '@/store/transport';
import { togglePlayback } from '@/audio/engine';

const seg = 'flex items-center rounded-[4px] bg-raised overflow-hidden h-11';
const segBtn =
  'h-full w-10 shrink-0 grid place-items-center text-ink hover:bg-step transition-colors font-mono text-[15px]';
/**
 * A dropdown inside a segment: no box of its own, the value in amber, the site's arrow. It is as
 * wide as the chosen value (`field-sizing: content`), not the longest scale name, where the
 * browser supports it.
 */
const segSelect =
  'h-full cursor-pointer appearance-none [field-sizing:content] bg-transparent pr-7 pl-1 font-mono text-[14px] font-bold text-amber focus-visible:outline-2 focus-visible:outline-amber';
/** Classes that only apply below 821px, where the transport is a compact strip. */
const mobileOnly = 'min-[821px]:hidden';

/**
 * Live-style transport: play, tempo, tap, key, scale and position. Shared by every page.
 * Below 821px it is a compact strip (play, tempo, a key summary) and More shows the rest.
 */
export function Transport() {
  // One primitive per selector, so the bar only re-renders when a shown value changes.
  const bpm = useTransport((s) => s.bpm);
  const root = useTransport((s) => s.root);
  const scaleIndex = useTransport((s) => s.scaleIndex);
  const mode = useTransport((s) => s.mode);
  const step = useTransport((s) => s.step);
  const bar = useTransport((s) => s.bar);
  // Actions are read at click time, so the buttons do not subscribe to the store.
  const t = useTransport.getState;
  const [more, setMore] = useState(false);

  const playing = mode === 'drums' || mode === 'loop' || mode === 'bass';
  const pos =
    step < 0 ? '1 . 1 . 1' : `${bar + 1} . ${Math.floor(step / 4) + 1} . ${(step % 4) + 1}`;
  const scaleName = SCALES[scaleIndex]!.name;

  return (
    <div className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-2 px-4 py-2 min-[821px]:px-5 min-[1240px]:px-0">
      <button
        type="button"
        onClick={() => togglePlayback(mode === 'loop' || mode === 'bass' ? mode : 'drums')}
        aria-pressed={playing}
        className="btn-primary max-[820px]:px-3.5"
      >
        {playing ? (
          'Stop'
        ) : (
          <span>
            Play<span className="max-[820px]:hidden"> beat</span>
          </span>
        )}
      </button>

      <div className={seg} role="group" aria-label="Tempo">
        <button
          type="button"
          className={segBtn}
          onClick={() => t().nudgeBpm(-1)}
          aria-label="Slower"
        >
          −
        </button>
        <output
          className="flex items-baseline gap-1 px-3 font-mono text-[14px] text-dim max-[820px]:flex-col max-[820px]:items-center max-[820px]:gap-0 max-[820px]:px-1 max-[820px]:text-[10px] max-[820px]:leading-tight"
          aria-live="polite"
        >
          BPM <b className="text-[14px] text-ink">{bpm}</b>
        </output>
        <button
          type="button"
          className={segBtn}
          onClick={() => t().nudgeBpm(1)}
          aria-label="Faster"
        >
          +
        </button>
      </div>

      {/* Compact strip: the key and scale at a glance; More has the steppers. */}
      {more ? null : (
        <p className={`flex min-w-0 flex-1 flex-col font-mono leading-tight ${mobileOnly}`}>
          <span className="text-[14px] font-bold text-amber">{ROOT_NAMES[root]}</span>
          <span className="truncate text-[11px] text-dim">{scaleName}</span>
        </p>
      )}
      <button
        type="button"
        aria-expanded={more}
        aria-controls="transport-more"
        onClick={() => setMore((m) => !m)}
        className={`opt opt-ghost ml-auto gap-1.5 ${mobileOnly}`}
      >
        More<span className="sr-only"> transport controls</span>
        <svg
          aria-hidden="true"
          width="10"
          height="10"
          viewBox="0 0 10 10"
          className={`transition-transform duration-200 ${more ? 'rotate-180' : ''}`}
        >
          <path d="M2 3.5l3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      </button>

      {/* On desktop these sit in the row as before; on phones they show under More. */}
      <div
        id="transport-more"
        className={`min-[821px]:contents ${
          more ? 'flex w-full flex-wrap items-center gap-2' : 'max-[820px]:hidden'
        }`}
      >
        <button
          type="button"
          className="opt opt-ghost h-11 px-4 text-[14px]"
          onClick={() => t().tap()}
        >
          Tap
        </button>

        <div className={seg} role="group" aria-label="Key">
          <button
            type="button"
            className={segBtn}
            onClick={() => t().stepRoot(-1)}
            aria-label="Previous key"
          >
            ‹
          </button>
          <label className="relative flex h-full items-center gap-1.5 pl-3 font-mono text-[14px] text-dim max-[820px]:pl-2">
            <span aria-hidden="true">KEY</span>
            <select
              aria-label="Key"
              value={root}
              onChange={(e) => t().setRoot(Number(e.target.value))}
              className={segSelect}
            >
              {ROOT_NAMES.map((n, i) => (
                <option key={n} value={i} className="bg-panel text-ink">
                  {n}
                </option>
              ))}
            </select>
            <SelectChevron className="right-2 text-dim" />
          </label>
          <button
            type="button"
            className={segBtn}
            onClick={() => t().stepRoot(1)}
            aria-label="Next key"
          >
            ›
          </button>
        </div>

        <span className="px-2 font-mono text-[14px] text-dim max-[820px]:px-1 min-[821px]:order-1">
          POS <b className="text-ink">{pos}</b>
        </span>

        <div className={`${seg} max-[820px]:w-full`} role="group" aria-label="Scale">
          <button
            type="button"
            className={segBtn}
            onClick={() => t().stepScale(-1)}
            aria-label="Previous scale"
          >
            ‹
          </button>
          <label className="relative flex h-full min-w-0 items-center gap-1.5 pl-3 font-mono text-[14px] text-dim max-[820px]:flex-1 max-[820px]:pl-2">
            <span aria-hidden="true">SCALE</span>
            <select
              aria-label="Scale"
              value={scaleIndex}
              onChange={(e) => t().setScale(Number(e.target.value))}
              className={`${segSelect} min-w-0 max-[820px]:flex-1`}
            >
              {SCALE_GROUPS.map((group, g) => (
                <optgroup key={group} label={group} className="bg-panel text-dim">
                  {SCALES.map((sc, i) =>
                    sc.group === g ? (
                      <option key={sc.name} value={i} className="bg-panel text-ink">
                        {sc.name}
                      </option>
                    ) : null,
                  )}
                </optgroup>
              ))}
            </select>
            <SelectChevron className="right-2 text-dim" />
          </label>
          <button
            type="button"
            className={segBtn}
            onClick={() => t().stepScale(1)}
            aria-label="Next scale"
          >
            ›
          </button>
        </div>
      </div>

      <div
        aria-hidden="true"
        className="order-2 ml-auto flex h-11 items-end gap-[3px] rounded-[4px] bg-raised px-2.5 py-2 max-[820px]:hidden"
      >
        {['--color-green', '--color-amber', '--color-blue', '--color-green', '--color-amber'].map(
          (c, i) => (
            <span
              key={i}
              className={`w-[5px] origin-bottom rounded-[1px] ${playing ? 'animate-meter' : ''}`}
              style={{
                height: [12, 22, 16, 9, 18][i],
                background: `var(${c})`,
                animationDelay: `${i * 0.11}s`,
                opacity: playing ? 1 : 0.55,
              }}
            />
          ),
        )}
      </div>
    </div>
  );
}
