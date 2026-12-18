/**
 * @file src/components/sampling/VocalChain.tsx
 * @author Asifur Rahman
 * @description The vocal device chain on the Sampling page, left to right like Live's Device View:
 * one tile per device with its colour strip, then the tip for copying the chain. A panel body: the
 * page's Panel gives it its title. Exports VocalChain.
 */

import { Callout } from '@/components/v3';
import { TileGrid } from '@/components/v3/TileGrid';
import { VOCAL_CHAIN, VOCAL_CHAIN_TIP } from '@/content/sampling';

/** The vocal device chain, left to right, like a chain in Live's Device View. */
export function VocalChain() {
  return (
    <>
      <TileGrid as="ol" label="Vocal chain" count={VOCAL_CHAIN.length} max={5} minTile={150}>
        {VOCAL_CHAIN.map((d, i) => (
          <li
            key={d.device}
            className="flex min-w-0 flex-col overflow-hidden rounded border border-line bg-inset/60"
          >
            <span aria-hidden="true" className="h-1" style={{ background: d.color }} />
            <span className="flex flex-col gap-1 px-3 py-2.5">
              <span className="flex items-baseline gap-2">
                <span aria-hidden="true" className="font-mono text-[11px] text-faint">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="text-[14px] font-semibold whitespace-nowrap text-ink">
                  {d.device}
                </span>
              </span>
              <span className="text-[13.5px] leading-relaxed text-pretty text-dim">{d.body}</span>
            </span>
          </li>
        ))}
      </TileGrid>
      <Callout label="Tip">{VOCAL_CHAIN_TIP}</Callout>
    </>
  );
}
