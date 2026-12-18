/**
 * @file src/components/ui/LengthGridControls.tsx
 * @author Asifur Rahman
 * @description The Length (1 to 4 bars) and Grid (1/8 or 1/16) pickers that sit above a step grid,
 * drawn as v3 joined segments. Exports LengthGridControls.
 */
'use client';

import type { CSSProperties } from 'react';
import { cx } from '@/components/v3';
import { BAR_CHOICES, GRID_CHOICES, type GridRes } from '@/theory/grid';
import { STEP_GRID_COPY } from '@/content/stepGrid';

interface LengthGridControlsProps {
  bars: number;
  grid: GridRes;
  onBars: (bars: number) => void;
  onGrid: (grid: GridRes) => void;
  /** Colour of the selected buttons. Defaults to amber. */
  color?: string;
  /** Show the Length group. Off for a grid that is always one bar. */
  showLength?: boolean;
}

/**
 * Joined buttons like the v3 Segmented control, but each one is a toggle button with
 * aria-pressed, so the screen-reader names ("2 bars", "1/8 grid") and the pages' tests stay as
 * they were. Below 760px they grow to 44px for touch.
 */
function Joined<T extends number>({
  label,
  title,
  items,
  value,
  onChange,
  color,
}: {
  label: string;
  title?: string;
  items: readonly { value: T; text: string; name: string }[];
  value: number;
  onChange: (value: T) => void;
  color?: string;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      title={title}
      className="inline-flex overflow-hidden rounded border border-line-strong"
      style={color ? ({ '--on': color } as CSSProperties) : undefined}
    >
      {items.map((item) => {
        const on = item.value === value;
        return (
          <button
            key={item.value}
            type="button"
            aria-pressed={on}
            aria-label={item.name}
            onClick={() => onChange(item.value)}
            className={cx(
              'h-7 min-w-8 border-l border-line-strong px-2 font-mono text-[12.5px] whitespace-nowrap transition-colors first:border-l-0 max-[759px]:h-11 max-[759px]:min-w-11',
              on
                ? 'bg-[var(--on,var(--color-amber))] font-semibold text-on-amber'
                : 'bg-raised font-medium text-dim hover:text-ink',
            )}
          >
            {item.text}
          </button>
        );
      })}
    </div>
  );
}

const LABEL = 'v3-label whitespace-nowrap';

/** "Length 1 2 3 4 bars" and "Grid 1/8 1/16" for a step grid. */
export function LengthGridControls({
  bars,
  grid,
  onBars,
  onGrid,
  color,
  showLength = true,
}: LengthGridControlsProps) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      {showLength ? (
        <div className="flex items-center gap-2">
          <span aria-hidden="true" className={LABEL}>
            {STEP_GRID_COPY.length}
          </span>
          <Joined
            label="Length"
            title={STEP_GRID_COPY.copyHint}
            items={BAR_CHOICES.map((n) => ({
              value: n,
              text: String(n),
              name: `${n} ${n === 1 ? 'bar' : 'bars'}`,
            }))}
            value={bars}
            onChange={onBars}
            color={color}
          />
          <span aria-hidden="true" className={LABEL}>
            {STEP_GRID_COPY.bars}
          </span>
        </div>
      ) : null}
      <div className="flex items-center gap-2">
        <span aria-hidden="true" className={LABEL}>
          {STEP_GRID_COPY.grid}
        </span>
        <Joined<GridRes>
          label="Grid"
          items={GRID_CHOICES.map((g) => ({ value: g, text: `1/${g}`, name: `1/${g} grid` }))}
          value={grid}
          onChange={onGrid}
          color={color}
        />
      </div>
    </div>
  );
}
