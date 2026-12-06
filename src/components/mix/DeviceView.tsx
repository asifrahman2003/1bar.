/**
 * @file src/components/mix/DeviceView.tsx
 * @author Asifur Rahman
 * @description The Mix page's device view: role, device chain, level and sends for the strip picked
 * in the mixer. Exports DeviceView.
 */
'use client';

import { Panel } from '@/components/ui/Panel';
import { MIX_STRIPS, type MixSource } from '@/content/mix';
import { useMixer } from '@/store/mixer';

const SOURCE: Record<MixSource, { label: string; color: string }> = {
  notes: { label: 'My notes', color: 'var(--color-amber)' },
  added: { label: 'Added', color: 'var(--color-blue)' },
};

/** What goes on the strip picked in the mixer: its role, device chain, level and sends. */
export function DeviceView() {
  const selected = useMixer((s) => s.selected);
  const t = MIX_STRIPS[selected] ?? MIX_STRIPS[0]!;

  return (
    <Panel
      title={t.name}
      color={t.color}
      meta="Device view"
      bodyClassName="flex flex-col gap-[18px] p-4 sm:p-[22px]"
    >
      <p aria-live="polite" className="flex flex-wrap items-baseline gap-3">
        <span
          className="rounded-[3px] px-2.5 py-1 text-[14px] font-bold text-bg"
          style={{ background: t.color }}
        >
          {t.name}
        </span>
        <span>{t.role}</span>
      </p>

      <div className="flex flex-col gap-2">
        <h3 id="device-chain" className="label font-normal">
          Device chain, left to right
        </h3>
        <ol aria-labelledby="device-chain" className="flex flex-wrap gap-1">
          {t.chain.map((d, i) => {
            const src = SOURCE[d.source];
            return (
              <li
                key={`${t.name}-${d.name}`}
                className="flex max-w-[320px] flex-[1_1_200px] flex-col gap-1 rounded-[3px] border-t-[3px] bg-raised p-3"
                style={{ borderTopColor: t.color }}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[16px] font-semibold">
                    {i + 1}. {d.name}
                  </span>
                  <span
                    className="shrink-0 font-mono text-[11px] uppercase"
                    style={{ color: src.color }}
                  >
                    {src.label}
                  </span>
                </div>
                <p className="text-[14px] text-dim">{d.why}</p>
              </li>
            );
          })}
        </ol>
      </div>

      <dl className="flex flex-wrap gap-6">
        <div className="flex min-w-0 flex-[1_1_240px] flex-col gap-1">
          <dt className="label">Level</dt>
          <dd className="text-[15px]">{t.level}</dd>
        </div>
        <div className="flex min-w-0 flex-[1_1_240px] flex-col gap-1">
          <dt className="label">Sends</dt>
          <dd className="text-[15px]">{t.sends}</dd>
        </div>
        <div className="flex min-w-0 flex-[1_1_240px] flex-col gap-1">
          <dt className="label">Remember</dt>
          <dd className="text-[15px]">
            <span className="hl">{t.remember}</span>
          </dd>
        </div>
      </dl>
    </Panel>
  );
}
