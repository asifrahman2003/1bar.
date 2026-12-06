/**
 * @file src/components/master/MasterChain.tsx
 * @author Asifur Rahman
 * @description The master chain on the Main track, device by device, laid out like Live's Device
 * View. Exports MasterChain.
 */

import { Panel } from '@/components/ui/Panel';
import { WithSuiteTags } from '@/components/ui/SuiteTag';
import { CHAIN_LAST_NOTE, CHAIN_METER_NOTE, MASTER_CHAIN } from '@/content/master';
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
    <Panel
      title="Main"
      color={MAIN}
      meta="Master chain"
      bodyClassName="flex flex-col gap-[18px] p-4 sm:p-[22px]"
    >
      <div className="flex flex-col gap-2">
        <h3 id="master-chain" className="label font-normal">
          Device chain, left to right
        </h3>
        <ol
          aria-labelledby="master-chain"
          className="grid grid-cols-[repeat(auto-fit,minmax(min(200px,100%),1fr))] gap-1"
        >
          {MASTER_CHAIN.map((d, i) => (
            <li
              key={d.name}
              className="flex flex-col gap-3 rounded-[3px] border-t-[3px] bg-raised p-3"
              style={{ borderTopColor: d.name === 'Limiter' ? 'var(--color-amber)' : MAIN }}
            >
              <div className="flex flex-col gap-1">
                <div className="flex items-baseline justify-between gap-2">
                  <h4 className="font-sans text-[16px] font-semibold tracking-normal">
                    {i + 1}. {d.name}
                  </h4>
                  <SourceLabel source={d.source} />
                </div>
                {d.optional ? (
                  <span className="self-start rounded-[3px] border border-faint px-1.5 font-mono text-[10.5px] uppercase tracking-wide text-dim">
                    Optional
                  </span>
                ) : null}
              </div>
              <dl className="flex flex-col gap-2.5">
                {PARTS.map((p) => (
                  <div key={p.key} className="flex flex-col gap-0.5">
                    <dt className="font-mono text-[11px] uppercase tracking-[0.1em] text-dim">
                      {p.label}
                    </dt>
                    <dd className={`text-[14px] ${p.key === 'start' ? 'text-ink' : 'text-dim'}`}>
                      <WithSuiteTags text={d[p.key]} />
                    </dd>
                  </div>
                ))}
              </dl>
            </li>
          ))}
        </ol>
      </div>

      <p className="text-[15px]">
        <span className="hl">{CHAIN_LAST_NOTE.lead}</span>{' '}
        <span className="text-dim">{CHAIN_LAST_NOTE.text}</span>
      </p>
      <p className="text-[14px] text-dim">{CHAIN_METER_NOTE}</p>
    </Panel>
  );
}
