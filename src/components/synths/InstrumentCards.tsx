/**
 * @file src/components/synths/InstrumentCards.tsx
 * @author Asifur Rahman
 * @description Live's instruments as small device cards with coloured title strips, grouped by
 * kind, with the drum synths in one compact card, inside a v3 Panel. Exports InstrumentCards.
 *
 * Suite-only instruments get a "Suite only" strip and a line naming the Live Standard alternative.
 */

import {
  DRUM_SYNTHS,
  DRUM_SYNTHS_COPY,
  INSTRUMENT_GROUPS,
  INSTRUMENTS,
  INSTRUMENTS_NOTE,
  SYNTH_VIEW_COPY,
  instrumentAnchor,
  type Instrument,
} from '@/content/synths';
import { suiteOnly } from '@/content/editions';
import { Panel } from '@/components/v3';

/**
 * Two across, four on a wide screen: every group has four or eight cards (and the Drum Synths
 * list eight names), so the rows are always full. One across on a phone.
 */
const GRID = 'grid grid-cols-1 gap-2 min-[760px]:grid-cols-2 min-[1600px]:grid-cols-4';
const META =
  'ml-auto shrink-0 font-mono text-[10.5px] font-medium tracking-[0.06em] whitespace-nowrap uppercase text-faint';
const CARD = 'flex min-w-0 flex-col overflow-hidden rounded border border-line bg-inset/60';
const STRIP = 'flex h-7 flex-none items-center gap-2 border-b border-line bg-head px-3';

/** Live's instruments as small device cards with coloured title strips, grouped by kind. */
export function InstrumentCards() {
  return (
    <Panel
      title={SYNTH_VIEW_COPY.instruments.title}
      color="var(--color-violet)"
      meta={SYNTH_VIEW_COPY.instruments.meta(INSTRUMENTS.length + DRUM_SYNTHS.length)}
      grow
    >
      <p className="max-w-[90ch] text-[13.5px] leading-relaxed text-pretty text-dim">
        {INSTRUMENTS_NOTE}
      </p>
      {INSTRUMENT_GROUPS.map((g) => {
        const cards = INSTRUMENTS.filter((ins) => ins.group === g.id);
        return (
          <section
            key={g.id}
            aria-labelledby={`instruments-${g.id}`}
            className="flex flex-col gap-2"
          >
            <h3 id={`instruments-${g.id}`} className="v3-label">
              {g.title}
            </h3>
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
    </Panel>
  );
}

function InstrumentCard({ ins }: { ins: Instrument }) {
  const suite = suiteOnly(ins.name);
  return (
    // scroll-mt keeps a linked card clear of the panel's top edge.
    <article id={instrumentAnchor(ins.name)} className={`${CARD} scroll-mt-2`}>
      <div className={STRIP}>
        <span
          aria-hidden="true"
          className="h-2 w-2 flex-none rounded-[2px]"
          style={{ background: ins.color }}
        />
        <h4 className="min-w-0 truncate text-[13px] font-semibold tracking-normal text-ink">
          {ins.name}
        </h4>
        {suite ? (
          <span className={META}>Suite only</span>
        ) : ins.source === 'notes' ? (
          <span className={META}>Notes</span>
        ) : null}
      </div>
      <div className="flex flex-col gap-1.5 px-3 pt-2.5 pb-3">
        <p className="text-[14px] leading-snug text-pretty text-ink">{ins.what}</p>
        <p className="text-[13.5px] leading-snug text-pretty text-dim">
          <strong className="font-semibold text-ink">Use it for:</strong> {ins.use}
        </p>
        {suite ? (
          <p className="text-[13.5px] leading-snug text-pretty text-dim">
            <strong className="font-semibold text-ink">In Live Standard:</strong>{' '}
            {suite.standard.replace(/^./, (c) => c.toUpperCase())}.
          </p>
        ) : null}
      </div>
    </article>
  );
}

/** The eight DS instruments as one compact card rather than eight. */
function DrumSynths() {
  return (
    <article className={CARD}>
      <div className={STRIP}>
        <span
          aria-hidden="true"
          className="h-2 w-2 flex-none rounded-[2px]"
          style={{ background: 'var(--color-pink)' }}
        />
        <h4 className="min-w-0 truncate text-[13px] font-semibold tracking-normal text-ink">
          {DRUM_SYNTHS_COPY.title}
        </h4>
        <span className={META}>Notes</span>
      </div>
      <div className="flex flex-col gap-2.5 px-3 pt-2.5 pb-3">
        <p className="text-[14px] leading-snug text-pretty text-ink">{DRUM_SYNTHS_COPY.intro}</p>
        <ul aria-label={DRUM_SYNTHS_COPY.listLabel} className={`${GRID} !gap-1`}>
          {DRUM_SYNTHS.map((d) => (
            <li
              key={d.name}
              className="flex min-w-0 items-baseline gap-2.5 rounded-[3px] bg-raised px-3 py-1.5"
            >
              <span className="font-mono text-[12.5px] font-semibold whitespace-nowrap text-ink">
                {d.name}
              </span>
              <span className="min-w-0 text-[13px] text-dim">{d.sound}</span>
            </li>
          ))}
        </ul>
        <p className="text-[13.5px] leading-snug text-pretty text-dim">{DRUM_SYNTHS_COPY.note}</p>
      </div>
    </article>
  );
}
