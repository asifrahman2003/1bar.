/**
 * @file src/components/synths/InstrumentCards.tsx
 * @author Asifur Rahman
 * @description Live's instruments as small device panels with coloured title strips, grouped by
 * kind, with the drum synths in one compact panel. Exports InstrumentCards.
 *
 * Suite-only instruments get a "Suite only" strip and a line naming the Live Standard alternative.
 */

import type { CSSProperties } from 'react';
import {
  DRUM_SYNTHS,
  DRUM_SYNTHS_COPY,
  INSTRUMENT_GROUPS,
  INSTRUMENTS,
  instrumentAnchor,
  type Instrument,
} from '@/content/synths';
import { suiteOnly } from '@/content/editions';

const GRID = 'grid grid-cols-[repeat(auto-fit,minmax(min(270px,100%),1fr))] gap-2';
const META = 'ml-auto shrink-0 font-mono text-[11px] font-medium uppercase tracking-wide';

/** Live's instruments as small device panels with coloured title strips, grouped by kind. */
export function InstrumentCards() {
  return (
    <div className="flex flex-col gap-6">
      {INSTRUMENT_GROUPS.map((g) => {
        const cards = INSTRUMENTS.filter((ins) => ins.group === g.id);
        return (
          <section
            key={g.id}
            aria-labelledby={`instruments-${g.id}`}
            className="flex flex-col gap-2.5"
          >
            <h4 id={`instruments-${g.id}`} className="label">
              {g.title}
            </h4>
            {g.id === 'drums' ? <DrumSynths /> : null}
            {cards.length > 0 ? (
              <div className={GRID}>
                {cards.map((ins) => (
                  <InstrumentCard key={ins.name} ins={ins} />
                ))}
              </div>
            ) : null}
          </section>
        );
      })}
    </div>
  );
}

function InstrumentCard({ ins }: { ins: Instrument }) {
  const suite = suiteOnly(ins.name);
  return (
    <article id={instrumentAnchor(ins.name)} className="panel flex flex-col">
      <div className="panel-head" style={{ '--head': ins.color } as CSSProperties}>
        <span aria-hidden="true" className="size-2.5 flex-none rounded-[2px] bg-bg" />
        <h5 className="min-w-0 font-sans text-[13px] leading-normal font-bold tracking-normal">
          {ins.name}
        </h5>
        {suite ? (
          <span className={META}>Suite only</span>
        ) : ins.source === 'notes' ? (
          <span className={META}>My notes</span>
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
}

/** The eight DS instruments as one compact panel rather than eight cards. */
function DrumSynths() {
  return (
    <article className="panel flex flex-col">
      <div className="panel-head" style={{ '--head': 'var(--color-pink)' } as CSSProperties}>
        <span aria-hidden="true" className="size-2.5 flex-none rounded-[2px] bg-bg" />
        <h5 className="min-w-0 font-sans text-[13px] leading-normal font-bold tracking-normal">
          {DRUM_SYNTHS_COPY.title}
        </h5>
        <span className={META}>My notes</span>
      </div>
      <div className="flex flex-col gap-3 px-4 pt-3.5 pb-4">
        <p className="text-[15px]">{DRUM_SYNTHS_COPY.intro}</p>
        <ul
          aria-label={DRUM_SYNTHS_COPY.listLabel}
          className="grid grid-cols-[repeat(auto-fill,minmax(min(210px,100%),1fr))] gap-1"
        >
          {DRUM_SYNTHS.map((d) => (
            <li
              key={d.name}
              className="flex min-w-0 items-baseline gap-2.5 rounded-[3px] bg-raised px-3 py-2"
            >
              <span className="font-mono text-[13px] font-bold whitespace-nowrap text-amber">
                {d.name}
              </span>
              <span className="min-w-0 text-[14px] text-dim">{d.sound}</span>
            </li>
          ))}
        </ul>
        <p className="text-[14px] text-dim">{DRUM_SYNTHS_COPY.note}</p>
      </div>
    </article>
  );
}
