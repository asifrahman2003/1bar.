/**
 * @file src/components/master/MasterChain.tsx
 * @author Asifur Rahman
 * @description The master chain on the Main track, device by device, laid out like Live's Device
 * View, as a v3 Panel. Exports MasterChain.
 */

import { Callout, Label, Panel } from '@/components/v3';
import { WithSuiteTags } from '@/components/ui/SuiteTag';
import { CHAIN_LAST_NOTE, CHAIN_METER_NOTE, MASTER_CHAIN, MASTER_COPY } from '@/content/master';
import { SourceLabel } from './shared';

/** Colour of the Main track, as on the Mix page. */
const MAIN = '#EDEDED';

const PARTS = [
  { key: 'does', label: 'What it does' },
  { key: 'start', label: 'Start here' },
  { key: 'listen', label: 'Listen for' },
] as const;

/** The master chain on the Main track, left to right, like Live's device view. */
export function MasterChain() {
  return (
    <Panel title={MASTER_COPY.chainTitle} color={MAIN} meta={MASTER_COPY.chainMeta} grow>
      <Label>
        <span id="master-chain">{MASTER_COPY.chainLabel}</span>
      </Label>
      <ol
        aria-labelledby="master-chain"
        className="-mt-2 grid flex-none gap-2 min-[760px]:auto-rows-fr min-[760px]:grid-cols-[repeat(auto-fit,minmax(170px,1fr))]"
      >
        {MASTER_CHAIN.map((d, i) => (
          <li
            key={d.name}
            className="flex flex-col gap-3 rounded border border-t-2 border-line bg-inset/60 px-3.5 py-3"
            style={{ borderTopColor: d.name === 'Limiter' ? 'var(--color-amber)' : MAIN }}
          >
            <div className="flex flex-col gap-1">
              <h3 className="text-[14px] font-semibold tracking-normal whitespace-nowrap text-ink">
                {i + 1}. {d.name}
              </h3>
              <div className="flex flex-wrap items-center gap-2">
                <SourceLabel source={d.source} />
                {d.optional ? (
                  <span className="self-start rounded-[3px] border border-line-strong px-1.5 font-mono text-[10.5px] tracking-wide text-faint uppercase">
                    {MASTER_COPY.optional}
                  </span>
                ) : null}
              </div>
            </div>
            <dl className="flex flex-col gap-2.5">
              {PARTS.map((p) => (
                <div key={p.key} className="flex flex-col gap-0.5">
                  <dt className="v3-label text-[10.5px]">{p.label}</dt>
                  <dd
                    className={`text-[13.5px] leading-relaxed text-pretty ${p.key === 'start' ? 'text-ink' : 'text-dim'}`}
                  >
                    <WithSuiteTags text={d[p.key]} />
                  </dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ol>

      <div className="grid flex-none gap-2 min-[760px]:grid-cols-2">
        <Callout label={MASTER_COPY.lastLabel}>
          <b className="font-semibold">{CHAIN_LAST_NOTE.lead}</b>{' '}
          <span className="text-dim">{CHAIN_LAST_NOTE.text}</span>
        </Callout>
        <Callout label={MASTER_COPY.meterLabel}>
          <span className="text-dim">{CHAIN_METER_NOTE}</span>
        </Callout>
      </div>
    </Panel>
  );
}
