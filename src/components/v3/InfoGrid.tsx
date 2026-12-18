/**
 * @file src/components/v3/InfoGrid.tsx
 * @author Asifur Rahman
 * @description v3 guide cards: InfoGrid lays a page's InfoCards (tips tagged "Notes" or
 * "Added") out in aligned rows inside a Panel, and StepCards does the same for numbered steps.
 * Cards keep their natural height. Exports InfoGrid and StepCards.
 */

import Link from 'next/link';
import type { CSSProperties } from 'react';
import type { InfoCard, Step } from '@/content/bass';

/**
 * A row-aligned grid: cards sit in rows that share a top edge, so the grid reads in rows like a
 * table, and every card is only as tall as its text (a short card leaves its spare height below
 * it, never inside it). A column may get no narrower than `minColumn` and there are at most
 * `maxColumns`: each track's minimum is the larger of `minColumn` and an equal share for
 * `maxColumns`, and `min(…, 100%)` lets a single column shrink to a phone. Cards in a row fill
 * the width (auto-fit), so two cards in a three-wide box use all of it.
 */
const GAP = 8;
const grid = (minColumn: number, maxColumns: number): CSSProperties => {
  const n = Math.max(1, maxColumns);
  return {
    display: 'grid',
    gridTemplateColumns: `repeat(auto-fit, minmax(min(max(${minColumn}px, (100% - ${(n - 1) * GAP}px) / ${n}), 100%), 1fr))`,
    gap: GAP,
    alignItems: 'start',
    // Rows keep their content height even when the grid is taller than its cards.
    alignContent: 'start',
  };
};

const CARD = 'flex min-w-0 flex-col gap-1.5 rounded border border-line bg-inset/60';

/** Tips as cards: a small "Notes" or "Added" tag, the tip in bold, then the detail. */
export function InfoGrid({
  cards,
  minColumn = 260,
  maxColumns = 3,
}: {
  cards: readonly InfoCard[];
  minColumn?: number;
  maxColumns?: number;
}) {
  return (
    <div style={grid(minColumn, maxColumns)}>
      {cards.map((c) => (
        <article key={c.title} className={`${CARD} px-3.5 py-3`}>
          <span
            className={`font-mono text-[10.5px] tracking-[0.1em] whitespace-nowrap uppercase ${c.source === 'notes' ? 'text-amber-text' : 'text-faint'}`}
          >
            {c.source === 'notes' ? 'Notes' : 'Added'}
          </span>
          <h3 className="text-[14px] leading-snug font-semibold tracking-normal text-balance text-ink">
            {c.title}
          </h3>
          <p className="text-[13.5px] leading-relaxed text-pretty text-dim">{c.body}</p>
          {c.link ? (
            <Link
              href={c.link.href}
              className="self-start text-[13.5px] text-amber-text underline underline-offset-2"
            >
              {c.link.label}
            </Link>
          ) : null}
        </article>
      ))}
    </div>
  );
}

/**
 * Numbered steps as cards, in aligned rows like InfoGrid. `layout="columns"` caps the row at
 * `maxColumns` (long lists); `layout="row"` fits as many as `minColumn` allows (a short chain,
 * like a device chain in Live). `start` numbers from a later step. Cards keep their natural
 * height; `fill` is kept for old callers and only lets the list take the rest of a stretched
 * panel, with the spare height below the last row rather than inside the cards.
 */
export function StepCards({
  steps,
  minColumn = 260,
  maxColumns = 3,
  layout = 'columns',
  start = 1,
  fill = false,
}: {
  steps: readonly Step[];
  minColumn?: number;
  maxColumns?: number;
  layout?: 'columns' | 'row';
  start?: number;
  /** Take the rest of a stretched panel (the cards themselves do not stretch). */
  fill?: boolean;
}) {
  const style: CSSProperties = {
    ...grid(minColumn, layout === 'row' ? steps.length : maxColumns),
    ...(fill ? { flex: '1 1 auto' } : {}),
  };
  return (
    <ol start={start} style={style}>
      {steps.map((s, i) => (
        <li key={s.lead} className={`${CARD} !flex-row gap-2.5 px-3.5 py-3`}>
          <span aria-hidden="true" className="mt-0.5 font-mono text-[11px] text-faint">
            {String(i + start).padStart(2, '0')}
          </span>
          <span className="text-[13.5px] leading-relaxed text-pretty text-dim">
            <b className="font-semibold text-ink">{s.lead}</b> {s.text}
          </span>
        </li>
      ))}
    </ol>
  );
}
