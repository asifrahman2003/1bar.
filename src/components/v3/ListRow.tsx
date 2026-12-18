/**
 * @file src/components/v3/ListRow.tsx
 * @author Asifur Rahman
 * @description v3 browser lists: List and ListRow, for styles, patterns, presets and notes.
 */

import type { ReactNode } from 'react';
import { cx } from './cx';

/**
 * A row in a browser list (styles, patterns, presets, notes).
 * Selected: lighter background, white text and a 2px amber notch on the left.
 */
export function ListRow({
  selected,
  onSelect,
  index,
  title,
  sub,
  trailing,
  children,
}: {
  selected: boolean;
  onSelect: () => void;
  /** Shown as 01, 02… in mono. */
  index?: number;
  title: ReactNode;
  sub?: ReactNode;
  trailing?: ReactNode;
  /** Extra content under the title, e.g. a mini pattern preview. */
  children?: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      className={cx(
        'v3-row relative flex w-full items-start gap-2.5 border-b border-line px-3 py-2 text-left last:border-b-0',
        selected ? 'bg-inset text-ink' : 'text-dim hover:bg-inset/50 hover:text-ink',
      )}
    >
      {selected && (
        <span aria-hidden="true" className="absolute inset-y-1.5 left-0 w-0.5 bg-amber" />
      )}
      {index !== undefined && (
        <span className="mt-px font-mono text-[11px] text-faint">
          {String(index + 1).padStart(2, '0')}
        </span>
      )}
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span
          className={cx('text-[13.5px] leading-tight', selected ? 'font-semibold' : 'font-medium')}
        >
          {title}
        </span>
        {sub && <span className="text-[12px] leading-snug text-faint">{sub}</span>}
        {children}
      </span>
      {trailing && (
        <span className="mt-px flex-none font-mono text-[11px] text-faint">{trailing}</span>
      )}
    </button>
  );
}

/**
 * Wraps ListRows. Give it the panel's name so screen readers hear "Patterns, list".
 * Rows always keep their own height, like Live's browser. `fill` is kept for old callers: the
 * list takes the rest of a stretched panel, but any spare height stays below the last row
 * instead of being shared out (stretched rows read as oddly tall buttons).
 */
export function List({
  label,
  fill = false,
  children,
}: {
  label: string;
  fill?: boolean;
  children: ReactNode;
}) {
  return (
    <div role="list" aria-label={label} className={cx('-m-3.5 flex flex-col', fill && 'flex-1')}>
      {Array.isArray(children)
        ? children.map((c, i) => (
            <div role="listitem" key={i}>
              {c}
            </div>
          ))
        : children}
    </div>
  );
}
