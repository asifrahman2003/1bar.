/**
 * @file src/components/mix/DeviceView.tsx
 * @author Asifur Rahman
 * @description The Mix page's device view: role, device chain, level and sends for the strip picked
 * in the mixer, as a v3 Panel for the guide column. Exports DeviceView.
 */
'use client';

import { Callout, Label, Panel } from '@/components/v3';
import { SourceLabel } from '@/components/master/shared';
import { MIX_COPY, MIX_STRIPS } from '@/content/mix';
import { useMixer } from '@/store/mixer';

/** What goes on the strip picked in the mixer: its role, device chain, level and sends. */
export function DeviceView() {
  const selected = useMixer((s) => s.selected);
  const t = MIX_STRIPS[selected] ?? MIX_STRIPS[0]!;

  return (
    <Panel title={t.name} color={t.color} meta={MIX_COPY.deviceMeta} grow>
      <p aria-live="polite" className="text-[14px] leading-relaxed text-pretty text-ink">
        {t.role}
      </p>

      <div className="flex flex-col gap-2">
        <Label>
          <span id="device-chain">{MIX_COPY.chainLabel}</span>
        </Label>
        <ol aria-labelledby="device-chain" className="flex flex-col gap-1.5">
          {t.chain.map((d, i) => (
            <li
              key={`${t.name}-${d.name}`}
              className="flex flex-col gap-1 rounded border border-line border-l-2 bg-inset/60 px-3 py-2.5"
              style={{ borderLeftColor: t.color }}
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-[13.5px] font-semibold whitespace-nowrap text-ink">
                  {i + 1}. {d.name}
                </span>
                <SourceLabel source={d.source} />
              </div>
              <p className="text-[13px] leading-relaxed text-pretty text-dim">{d.why}</p>
            </li>
          ))}
        </ol>
      </div>

      <dl className="flex flex-col">
        {(
          [
            [MIX_COPY.level, t.level],
            [MIX_COPY.sends, t.sends],
          ] as const
        ).map(([k, v]) => (
          <div key={k} className="flex flex-col gap-0.5 border-t border-line py-2">
            <dt className="v3-label">{k}</dt>
            <dd className="text-[13.5px] leading-relaxed text-dim">{v}</dd>
          </div>
        ))}
      </dl>
      <Callout label={MIX_COPY.remember}>{t.remember}</Callout>
    </Panel>
  );
}
