import type { CSSProperties } from 'react';
import { INSTRUMENTS } from '@/content/synths';
import { suiteOnly } from '@/content/editions';

/** Live's instruments as small device panels with coloured title strips. */
export function InstrumentCards() {
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(min(270px,100%),1fr))] gap-2">
      {INSTRUMENTS.map((ins) => {
        const suite = suiteOnly(ins.name);
        return (
          <article key={ins.name} className="panel flex flex-col">
            <div className="panel-head" style={{ '--head': ins.color } as CSSProperties}>
              <span aria-hidden="true" className="size-2.5 rounded-[2px] bg-bg" />
              <h4 className="font-sans text-[13px] leading-normal font-bold tracking-normal">
                {ins.name}
              </h4>
              {suite ? (
                <span className="ml-auto font-mono text-[11px] font-medium uppercase tracking-wide">
                  Suite only
                </span>
              ) : null}
            </div>
            <div className="flex flex-col gap-2 px-4 pt-3.5 pb-4">
              <p className="text-[15px]">{ins.what}</p>
              <p className="text-[14px] text-dim">
                <strong className="font-semibold text-ink">Use it for:</strong> {ins.use}
              </p>
              {suite ? (
                <p className="text-[14px] text-dim">
                  <strong className="font-semibold text-ink">In Live Standard:</strong>{' '}
                  {suite.standard.replace(/^./, (c) => c.toUpperCase())}.
                </p>
              ) : null}
            </div>
          </article>
        );
      })}
    </div>
  );
}
