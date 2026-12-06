/**
 * @file src/components/sampling/VocalChain.tsx
 * @author Asifur Rahman
 * @description The vocal device chain on the Sampling page, left to right like Live's Device View.
 * Exports VocalChain.
 */

import { Panel } from '@/components/ui/Panel';
import { VOCAL_CHAIN, VOCAL_CHAIN_TIP } from '@/content/sampling';

/** The vocal device chain, left to right, like a chain in Live's Device View. */
export function VocalChain() {
  return (
    <Panel
      title="Vocal chain, left to right"
      meta="My notes"
      bodyClassName="flex flex-col gap-3.5 p-4 sm:p-5"
    >
      <ol className="flex flex-wrap gap-1">
        {VOCAL_CHAIN.map((d, i) => (
          <li
            key={d.device}
            className="flex min-w-0 flex-[1_1_150px] flex-col gap-0.5 rounded-[4px] p-3 text-bg"
            style={{ background: d.color }}
          >
            <span aria-hidden="true" className="font-mono text-[12px] font-bold">
              {i + 1}
            </span>
            <span className="text-[16px] font-semibold">{d.device}</span>
            <span className="text-[13px]">{d.body}</span>
          </li>
        ))}
      </ol>
      <p className="text-[15px]">
        <span className="hl">{VOCAL_CHAIN_TIP}</span>
      </p>
    </Panel>
  );
}
