/**
 * @file src/components/reference/Compare.tsx
 * @author Asifur Rahman
 * @description The Compare view of the Reference page: band-by-band differences between the
 * reference and your bounce, and plain rules for what to change in Live, as v3 Panels. Exports
 * Compare, and EmptyPanel for a view with nothing analysed yet.
 */
'use client';

import { COMPARE_INTRO, ruleText } from '@/content/reference';
import { FREQ_BANDS } from '@/content/synths';
import { CLOSE_DB, compare, isClose, type CompareSide } from '@/lib/analysis/compare';
import type { ReactNode } from 'react';
import { Panel } from '@/components/v3';
import { signed } from './format';
import { useReference, type Slot } from './store';

/** dB at each end of the difference bars. */
const SCALE = 6;

function side(slot: Slot): CompareSide | null {
  const r = slot.result;
  if (!r) return null;
  const k = r.keys[0];
  return {
    lufs: r.loudness.integrated,
    truePeak: r.loudness.truePeak,
    bands: r.bands,
    spectrum: r.spectrum,
    bpm: slot.bpm,
    key: k ? { root: k.root, mode: k.mode } : null,
  };
}

/** A view's panel before anything is analysed: the message centred in a dashed well. */
export function EmptyPanel({
  title,
  color,
  children,
}: {
  title: string;
  color?: string;
  children: ReactNode;
}) {
  return (
    <Panel title={title} color={color} grow>
      <div className="flex min-h-[160px] flex-1 flex-col items-center justify-center gap-1.5 rounded border border-dashed border-line-strong bg-well p-6 text-center text-[14px] text-balance text-dim">
        {children}
      </div>
    </Panel>
  );
}

/** Band-by-band differences and plain rules, once both tracks are analysed. */
export function Compare() {
  const refSlot = useReference((s) => s.slots.reference);
  const bounceSlot = useReference((s) => s.slots.bounce);
  const ref = side(refSlot);
  const bounce = side(bounceSlot);

  if (!ref || !bounce) {
    return (
      <EmptyPanel title={COMPARE_INTRO.title} color="var(--color-amber)">
        <p className="font-medium text-ink">{COMPARE_INTRO.empty}</p>
        <p className="text-[13px] text-faint">{COMPARE_INTRO.emptyNext}</p>
      </EmptyPanel>
    );
  }

  const { bandDiffs, rules } = compare(ref, bounce);
  const texts = rules.map((r) => ruleText(r, CLOSE_DB));
  const ordered = [...texts.filter((t) => !t.close), ...texts.filter((t) => t.close)];
  const label = `${COMPARE_INTRO.bandsNote} ${FREQ_BANDS.map((b, i) => {
    const d = bandDiffs[i] ?? 0;
    return `${b.name}: ${isClose(d) ? 'close' : `${signed(d, 1, true)} dB`}`;
  }).join(', ')}.`;

  return (
    <>
      <Panel
        title={COMPARE_INTRO.bandsTitle}
        color="var(--color-amber)"
        meta={`±${SCALE} dB`}
        className="flex-none"
        scroll={false}
      >
        <p className="text-[13px] text-pretty text-faint">{COMPARE_INTRO.bandsNote}</p>
        <div role="img" aria-label={label} className="flex flex-col gap-1.5">
          {FREQ_BANDS.map((b, i) => {
            const d = bandDiffs[i] ?? 0;
            const close = isClose(d);
            const w = (Math.min(Math.abs(d), SCALE) / SCALE) * 50;
            return (
              <div
                key={b.name}
                className="grid grid-cols-[96px_minmax(0,1fr)_64px] items-center gap-2"
              >
                <span className="flex items-center gap-1.5 text-[13px] font-semibold whitespace-nowrap text-ink">
                  <span
                    aria-hidden="true"
                    className="size-2.5 flex-none rounded-[2px]"
                    style={{ background: b.color }}
                  />
                  {b.name}
                </span>
                <span className="relative h-5 rounded-[2px] bg-well">
                  <span className="absolute inset-y-0 left-1/2 w-px bg-faint" />
                  <span
                    className="absolute inset-y-[3px] rounded-[2px]"
                    style={{
                      left: d >= 0 ? '50%' : `${50 - w}%`,
                      width: `${w}%`,
                      background: close ? 'var(--color-faint)' : b.color,
                    }}
                  />
                </span>
                <span
                  className={`text-right font-mono text-[12px] whitespace-nowrap ${close ? 'text-faint' : 'font-semibold text-ink'}`}
                >
                  {close ? COMPARE_INTRO.close : `${signed(d, 1, true)} dB`}
                </span>
              </div>
            );
          })}
          <div className="grid grid-cols-[96px_minmax(0,1fr)_64px] gap-2 font-mono text-[11px] text-faint">
            <span />
            <span className="flex justify-between">
              <span>−{SCALE}</span>
              <span>0</span>
              <span>+{SCALE}</span>
            </span>
            <span />
          </div>
        </div>
      </Panel>

      <Panel title={COMPARE_INTRO.rulesTitle} color="var(--color-amber)" grow padded={false}>
        <ul className="flex flex-col">
          {ordered.map((t) => (
            <li
              key={t.text}
              className="flex gap-3 border-t border-line px-3.5 py-2.5 first:border-t-0"
            >
              <span
                aria-hidden="true"
                className={`mt-[7px] size-2 flex-none rounded-full ${t.close ? 'bg-green' : 'bg-amber'}`}
              />
              <div className="flex min-w-0 flex-col gap-1">
                <p
                  className={`text-[13.5px] text-pretty ${t.close ? 'text-faint' : 'font-medium text-ink'}`}
                >
                  {t.text}
                </p>
                {t.move ? (
                  <p className="text-[13.5px] text-pretty text-dim">
                    <span className="v3-label mr-1 text-amber-text">In Live</span> {t.move}
                  </p>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      </Panel>
    </>
  );
}
