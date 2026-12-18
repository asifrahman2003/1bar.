/**
 * @file src/components/v3/RefTable.tsx
 * @author Asifur Rahman
 * @description v3 reference tables ("Modes and menus", glossaries, keys): RefTable, TermTable,
 * RefTableGrid, KeyTable, Kbd, Rich and Tag.
 */

import { Fragment, useId, type CSSProperties, type ReactNode } from 'react';
import { cx } from './cx';

/**
 * Reference tables: "Modes and menus", "Keys used in this note", glossaries.
 *
 * What changed from the old boxes
 *   - Terms are Inter semibold in white, not small amber mono, so they read as names.
 *   - Variants sit under the term ("Swarm" / Sine · Triangle · Saw · Square)
 *     instead of wrapping a long term over four lines.
 *   - Knob names in the description are bold, so you can scan for "Shape" or "Rate".
 *   - Long tables are split into small labelled groups.
 *   - Tags such as "Scale aware" or "Suite" are small pills, not stray glyphs.
 *   - Table roles, so screen readers announce rows and columns.
 *   - Put several in <RefTableGrid> and they pack into balanced columns.
 */

export interface RefRow {
  term: string;
  /** Variants of the term: "Sine · Triangle · Saw · Square", "12dB · 24dB". */
  variants?: string;
  /** Small pills under the term, e.g. ['Scale aware'] or ['Suite']. */
  tags?: readonly string[];
  /** Plain text. Wrap knob names in **double asterisks** to bold them. */
  text: string;
}

export interface RefGroup {
  /** Leave empty for a table without sub-groups. */
  label?: string;
  rows: readonly RefRow[];
}

export interface RefTableData {
  id?: string;
  title: string;
  /** Where to find it in Live: "Engine A or B display", "Settings tab". */
  where?: string;
  columns?: readonly [string, string];
  groups: readonly RefGroup[];
}

const TAG_STYLE: Record<string, string> = {
  'Scale aware': 'border-amber-line bg-amber-tint text-amber-text',
  Suite: 'border-line-strong text-faint font-mono tracking-[0.06em] uppercase',
};

/** Renders "**Shape** morphs…" with the knob names bold. No HTML is ever injected. */
export function Rich({ text }: { text: string }) {
  const parts = text.split('**');
  return (
    <>
      {parts.map((p, i) =>
        i % 2 === 1 ? (
          <b key={i} className="font-semibold text-ink">
            {p}
          </b>
        ) : (
          <Fragment key={i}>{p}</Fragment>
        ),
      )}
    </>
  );
}

export function Tag({ children }: { children: string }) {
  return (
    <span
      className={cx(
        'inline-block whitespace-nowrap rounded-[3px] border px-1.5 text-[10.5px] font-semibold leading-4',
        TAG_STYLE[children] ?? 'border-line-strong text-dim',
      )}
    >
      {children === 'Scale aware' ? '♭♯ Scale aware' : children}
    </span>
  );
}

/** A row with a rendered description: links, highlights. Used by notes (TermTable). */
export interface RefNodeRow extends Omit<RefRow, 'text'> {
  text: ReactNode;
}

/**
 * The column heads and rows shared by RefTable and TermTable. Rows are two columns when the
 * table is at least 420px wide and stack (term above text) when it is narrower, such as on a
 * phone, so neither column gets squeezed into a sliver.
 */
function RefRows({
  groups,
  columns,
  termWidth,
}: {
  groups: readonly { label?: string; rows: readonly RefNodeRow[] }[];
  columns: readonly [string, string];
  termWidth: number;
}) {
  // The term column grows with the table (a quarter of it) but never below the given width.
  const grid = 'grid @[420px]:grid-cols-[minmax(var(--term-w),24%)_minmax(0,1fr)]';
  return (
    <>
      <div
        role="row"
        className={cx(grid, 'gap-3.5 border-t border-line px-3.5 py-1 @max-[419px]:hidden')}
        style={{ '--term-w': `${termWidth}px` } as CSSProperties}
      >
        <span role="columnheader" className="v3-label text-[10.5px]">
          {columns[0]}
        </span>
        <span role="columnheader" className="v3-label text-[10.5px]">
          {columns[1]}
        </span>
      </div>
      {groups.map((g, gi) => (
        <div role="rowgroup" key={gi} aria-label={g.label || undefined}>
          {g.label && (
            <div
              aria-hidden="true"
              className="flex gap-2 border-t border-line bg-inset px-3.5 pb-1 pt-2.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-dim"
            >
              {g.label}
              <span className="font-mono font-normal text-faint">{g.rows.length}</span>
            </div>
          )}
          {g.rows.map((r, ri) => (
            <div
              role="row"
              key={ri}
              className={cx(
                grid,
                'gap-x-3.5 gap-y-0.5 border-t border-line px-3.5 py-2 transition-colors hover:bg-white/[0.025]',
              )}
              style={{ '--term-w': `${termWidth}px` } as CSSProperties}
            >
              <span role="rowheader" className="flex min-w-0 flex-col items-start gap-0.5">
                <span className="ref-term text-[13.5px] font-semibold leading-snug text-ink">
                  {r.term}
                </span>
                {r.variants && (
                  <span className="text-[12px] leading-tight text-faint">{r.variants}</span>
                )}
                {r.tags?.map((t) => (
                  <Tag key={t}>{t}</Tag>
                ))}
              </span>
              <span role="cell" className="ref-text text-[13.5px] leading-normal text-dim">
                {r.text}
              </span>
            </div>
          ))}
        </div>
      ))}
    </>
  );
}

export function RefTable({ table, termWidth = 140 }: { table: RefTableData; termWidth?: number }) {
  const id = useId();
  const count = table.groups.reduce((n, g) => n + g.rows.length, 0);
  const groups = table.groups.map((g) => ({
    label: g.label,
    rows: g.rows.map((r) => ({ ...r, text: <Rich text={r.text} /> })),
  }));
  return (
    <section
      aria-labelledby={id}
      className="@container mb-2.5 inline-flex w-full break-inside-avoid flex-col overflow-hidden rounded border border-line bg-panel"
    >
      <header className="flex items-baseline gap-2 bg-head px-3.5 py-2">
        <h3 id={id} className="text-[14px] font-semibold text-ink">
          {table.title}
        </h3>
        {table.where && <span className="text-[12px] text-faint">{table.where}</span>}
        <span className="ml-auto font-mono text-[11px] text-faint">{count}</span>
      </header>
      <div role="table" aria-labelledby={id}>
        <RefRows
          groups={groups}
          columns={table.columns ?? ['Option', 'What it does']}
          termWidth={termWidth}
        />
      </div>
    </section>
  );
}

/**
 * A term table without a title bar, for a page that already has a heading above it (a note
 * section). Same look as RefTable; the description may hold links and highlights.
 */
export function TermTable({
  label,
  rows,
  columns = ['Term', 'What it means'],
  termWidth = 150,
}: {
  /** Names the table for screen readers, e.g. the section heading. */
  label: string;
  rows: readonly RefNodeRow[];
  columns?: readonly [string, string];
  termWidth?: number;
}) {
  return (
    <div className="notes-terms @container overflow-hidden rounded border border-line bg-panel [&>[role=table]>[role=row]:first-child]:border-t-0">
      <div role="table" aria-label={label}>
        <RefRows groups={[{ rows }]} columns={columns} termWidth={termWidth} />
      </div>
    </div>
  );
}

/**
 * Packs several RefTables into balanced columns (CSS columns), so a long table
 * next to a short one does not leave a tall empty box.
 */
export function RefTableGrid({
  children,
  minColumn = 380,
}: {
  children: ReactNode;
  minColumn?: number;
}) {
  return <div style={{ columns: `2 ${minColumn}px`, columnGap: 10 }}>{children}</div>;
}

/**
 * Keyboard keys, split on spaces: "Cmd L" → ⟨Cmd⟩ ⟨L⟩. The caps wrap only when the space is too
 * narrow for them; `nowrap` keeps them on one line, for a column sized to fit them.
 */
export function Kbd({ keys, nowrap = false }: { keys: string; nowrap?: boolean }) {
  return (
    <span
      className={cx(
        'inline-flex justify-end gap-1',
        nowrap ? 'flex-nowrap @max-[239px]:flex-wrap' : 'flex-wrap',
      )}
    >
      {keys.split(' ').map((k, i) => (
        <kbd
          key={i}
          className="min-w-[22px] rounded-[3px] border border-b-2 border-line-strong bg-raised px-1.5 text-center font-mono text-[12px] text-ink"
        >
          {k}
        </kbd>
      ))}
    </span>
  );
}

/**
 * "Keys used in this note": action on the left, keys on the right. The keys column is as wide as
 * its longest shortcut and the action takes the rest, so "Cmd Shift T" never splits its T onto a
 * line of its own. Only in a very narrow box (under 240px) may the key caps wrap.
 */
export function KeyTable({
  keys,
  title,
}: {
  keys: readonly { action: string; keys: string }[];
  title?: string;
}) {
  return (
    <div className="@container overflow-hidden rounded border border-line">
      <table className="w-full text-left">
        {title && <caption className="sr-only">{title}</caption>}
        <thead>
          <tr className="bg-head">
            <th scope="col" className="v3-label px-2.5 py-1.5 text-[10.5px]">
              Action
            </th>
            <th scope="col" className="v3-label w-px px-2.5 py-1.5 text-right text-[10.5px]">
              Keys
            </th>
          </tr>
        </thead>
        <tbody>
          {keys.map((k) => (
            <tr key={k.action} className="border-t border-line">
              <td className="px-2.5 py-2 text-[13.5px] leading-snug text-pretty text-dim">
                {k.action}
              </td>
              <td className="w-px px-2.5 py-2 text-right whitespace-nowrap @max-[239px]:whitespace-normal">
                <Kbd keys={k.keys} nowrap />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
