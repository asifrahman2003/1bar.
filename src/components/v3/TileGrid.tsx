/**
 * @file src/components/v3/TileGrid.tsx
 * @author Asifur Rahman
 * @description TileGrid: equal tiles that always form full rows. The column count follows the
 * width of the grid's own box (container queries): it adds a column whenever one more `minTile`
 * fits, up to `max`, and only to counts that fill every row: 6 tiles go 2, 3 or 6 across, never
 * 4 + 2, and 5 tiles stay stacked until all 5 fit.
 * Exports TileGrid.
 */

import { useId, type CSSProperties, type ReactNode } from 'react';
import { cx } from './cx';

/**
 * The most columns, at most `k`, that leave no part-filled row. A count with no such divisor (5
 * tiles in 4 columns) stays at the last count that worked, so a row is never left short.
 */
function fullRows(count: number, k: number): number {
  if (count <= k) return Math.max(1, count);
  for (let c = k; c >= 2; c--) if (count % c === 0) return c;
  return 1;
}

/**
 * The container queries for one grid: a rule for each width at which the column count changes.
 * Below the first one the tiles stack in one column.
 */
function rules(id: string, count: number, minTile: number, max: number, gap: number): string {
  const out: string[] = [];
  let last = 1;
  for (let k = 2; k <= max; k++) {
    const cols = fullRows(count, k);
    if (cols <= last) continue;
    last = cols;
    const width = cols * minTile + (cols - 1) * gap;
    out.push(
      `@container (min-width: ${width}px) { [data-tile-grid="${id}"] { grid-template-columns: repeat(${cols}, minmax(0, 1fr)); } }`,
    );
  }
  return out.join('\n');
}

/**
 * Tiles in full rows. `count` is how many tiles there are, `minTile` how narrow one may get and
 * `max` the most columns. The widths are the grid's own, so the same grid works in a wide
 * workspace and in a narrow guide column. `as="ul"`/`"ol"` with `label` gives a named list.
 *
 *   <TileGrid count={modes.length} max={3} minTile={200}>{modes.map(…)}</TileGrid>
 */
export function TileGrid({
  count,
  max = 4,
  minTile = 180,
  as: Tag = 'div',
  label,
  gap = 8,
  stretch = false,
  className,
  children,
}: {
  count: number;
  max?: number;
  minTile?: number;
  as?: 'div' | 'ul' | 'ol';
  /** Accessible name, for a list. */
  label?: string;
  gap?: number;
  /**
   * Take the rest of a stretched parent. The tiles keep their own height: rows sit at the top
   * and any spare height stays below the last one, never inside the tiles.
   */
  stretch?: boolean;
  className?: string;
  children: ReactNode;
}) {
  // useId gives ":r1:"-style ids; keep only characters that are safe in an attribute selector.
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  // align-content: start, so a grid taller than its tiles never spreads its rows apart. Each row
  // is as tall as its tallest tile (tiles in a row share top and bottom edges, like clips in a
  // track); rows never grow to eat spare height.
  const style: CSSProperties = {
    gap,
    alignContent: 'start',
    ...(stretch ? { flex: '1 1 auto' } : {}),
  };
  return (
    <div className={cx('@container min-w-0', stretch && 'flex flex-1 flex-col')}>
      <style>{rules(id, count, minTile, max, gap)}</style>
      <Tag
        data-tile-grid={id}
        aria-label={label}
        style={style}
        className={cx('grid grid-cols-1', className)}
      >
        {children}
      </Tag>
    </div>
  );
}
