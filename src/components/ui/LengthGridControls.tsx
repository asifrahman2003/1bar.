/**
 * @file src/components/ui/LengthGridControls.tsx
 * @author Asifur Rahman
 * @description The Length (1 to 4 bars) and Grid (1/8 or 1/16) pickers that sit above a step grid.
 * Exports LengthGridControls.
 */
'use client';

import { OptionButton } from './OptionButton';
import { BAR_CHOICES, GRID_CHOICES, type GridRes } from '@/theory/grid';
import { STEP_GRID_COPY } from '@/content/stepGrid';

const LABEL = 'font-mono text-[11px] uppercase tracking-[0.1em] text-dim';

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
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
      {showLength ? (
        <div
          role="group"
          aria-label="Length"
          title={STEP_GRID_COPY.copyHint}
          className="flex items-center gap-1"
        >
          <span aria-hidden="true" className={`${LABEL} pr-1`}>
            {STEP_GRID_COPY.length}
          </span>
          {BAR_CHOICES.map((n) => (
            <OptionButton
              key={n}
              mono
              on={n === bars}
              color={color}
              label={`${n} ${n === 1 ? 'bar' : 'bars'}`}
              onClick={() => onBars(n)}
            >
              {n}
            </OptionButton>
          ))}
          <span aria-hidden="true" className={`${LABEL} pl-1`}>
            {STEP_GRID_COPY.bars}
          </span>
        </div>
      ) : null}
      <div role="group" aria-label="Grid" className="flex items-center gap-1">
        <span aria-hidden="true" className={`${LABEL} pr-1`}>
          {STEP_GRID_COPY.grid}
        </span>
        {GRID_CHOICES.map((g) => (
          <OptionButton
            key={g}
            mono
            on={g === grid}
            color={color}
            label={`1/${g} grid`}
            onClick={() => onGrid(g)}
          >
            1/{g}
          </OptionButton>
        ))}
      </div>
    </div>
  );
}
