/**
 * @file src/components/reference/Compare.tsx
 * @author Asifur Rahman
 * @description The comparison step of the Reference page: band-by-band differences between the
 * reference and your bounce, and plain rules for what to change in Live. Exports Compare.
 */
'use client';

import { COMPARE_INTRO, ruleText } from '@/content/reference';
import { FREQ_BANDS } from '@/content/synths';
import { CLOSE_DB, compare, isClose, type CompareSide } from '@/lib/analysis/compare';
import { Panel } from '@/components/ui/Panel';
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

/** Band-by-band differences and plain rules, once both tracks are analysed. */
export function Compare() {
  const refSlot = useReference((s) => s.slots.reference);
  const bounceSlot = useReference((s) => s.slots.bounce);
  const ref = side(refSlot);
  const bounce = side(bounceSlot);

  if (!ref || !bounce) {
    return (
      <div className="rounded-[4px] border border-dashed border-line bg-inset p-6 text-center text-dim">
        {COMPARE_INTRO.empty}
      </div>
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
    <div className="grid items-start gap-2 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <Panel
        title={COMPARE_INTRO.bandsTitle}
        color="var(--color-amber)"
        meta={`±${SCALE} dB`}
        bodyClassName="flex flex-col gap-3 p-4 sm:p-5"
      >
        <p className="text-[13px] text-dim">{COMPARE_INTRO.bandsNote}</p>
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
                <span className="flex items-center gap-1.5 text-[13px] font-semibold">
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
                  className={`text-right font-mono text-[12px] ${close ? 'text-dim' : 'font-bold'}`}
                >
                  {close ? COMPARE_INTRO.close : `${signed(d, 1, true)} dB`}
                </span>
              </div>
            );
          })}
          <div className="grid grid-cols-[96px_minmax(0,1fr)_64px] gap-2 font-mono text-[11px] text-dim">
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

      <Panel title={COMPARE_INTRO.rulesTitle} color="var(--color-amber)" bodyClassName="p-0">
        <ul className="flex flex-col">
          {ordered.map((t) => (
            <li
              key={t.text}
              className="flex gap-3 border-t border-line px-4 py-3 first:border-t-0 sm:px-5"
            >
              <span
                aria-hidden="true"
                className={`mt-[7px] size-2 flex-none rounded-full ${t.close ? 'bg-green' : 'bg-amber'}`}
              />
              <div className="flex min-w-0 flex-col gap-1">
                <p className={t.close ? 'text-dim' : 'font-medium'}>{t.text}</p>
                {t.move ? (
                  <p className="text-[14px] text-dim">
                    <span className="font-mono text-[11px] uppercase tracking-wide text-amber">
                      In Live
                    </span>{' '}
                    {t.move}
                  </p>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}
