/**
 * @file src/components/ui/StepGrid.tsx
 * @author Asifur Rahman
 * @description The shared step sequencer grid used by the drum, chord, bass and melody editors,
 * drawn in the v3 look (mono ruler, recessed empty cells; it sits in a `bg-well` box). Exports
 * StepGrid and the StepGridRow and StepGridCell types.
 */
'use client';

import {
  Fragment,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { useTransport, type PlayMode } from '@/store/transport';
import {
  STEPS_PER_BAR,
  cellSteps,
  hiddenSteps,
  loopIndex,
  positionName,
  stepsPerCell,
  type GridRes,
} from '@/theory/grid';
import { STEP_GRID_COPY } from '@/content/stepGrid';

export interface StepGridRow {
  id: string;
  /** Start of each cell's accessible name, e.g. "Kick" or "C". */
  name: string;
  /** What the label column shows. */
  label: ReactNode;
  /** Colour of a cell that is on. */
  color: string;
  /** Height class for this row's cells, instead of the grid's `cellClass`. */
  cellClass?: string;
  /** Draw this row's cells yourself: colour, contents and accessible name. */
  cell?: (step: number) => StepGridCell;
  /**
   * A reference row that can't be edited: its cells are drawn, not buttons, and
   * each bar is one image named by `describe` (bar from 0).
   */
  readOnly?: { describe: (bar: number) => string };
}

/** How a custom cell looks. Anything left out falls back to the row's defaults. */
export interface StepGridCell {
  /** Accessible name. Defaults to "<row name>, <position>". */
  label?: string;
  /** aria-pressed. Defaults to isOn. */
  pressed?: boolean;
  background?: string;
  /** Drawn inside the cell. */
  content?: ReactNode;
  /** Colour of the dot that marks a 1/16 note after a 1/8 cell. */
  dot?: string;
}

interface StepGridProps {
  /** Name of the (scrollable) grid region. */
  label: string;
  rows: readonly StepGridRow[];
  /** Is the 16th at `step` (from the top of the loop) on in this row? */
  isOn: (rowId: string, step: number) => boolean;
  /** A click on a cell. The event tells you about Shift and the other modifier keys. */
  onToggle: (rowId: string, step: number, event: MouseEvent<HTMLButtonElement>) => void;
  /** Keys pressed on a focused cell. */
  onCellKeyDown?: (rowId: string, step: number, event: KeyboardEvent<HTMLButtonElement>) => void;
  bars: number;
  grid: GridRes;
  /** Play modes during which the playhead shows. */
  playModes: readonly PlayMode[];
  /** Width of the label column, in px. */
  labelWidth: number;
  /**
   * Smallest width a bar may take beside the labels, at each grid, in px. Narrower than
   * that, the grid switches to its compact phone layout.
   */
  minBarWidth: Readonly<Record<GridRes, number>>;
  /** Height class for the cells, e.g. "h-9". */
  cellClass: string;
  /** Gap between rows, in px. */
  rowGap: number;
  /**
   * Where the row names go when a bar and the label column don't fit side by side (phones):
   * 'above' each row (the default), or a narrow column of this many px.
   */
  compactLabels?: 'above' | number;
  /** Background of an empty cell on a beat. */
  beatColor: string;
}

/** Gap after the label column. Bars side by side sit two gaps apart. */
const COL_GAP = 10;
/** An empty cell off the beat: a step darker than the beat cells, on the well behind the grid. */
const EMPTY = 'var(--color-inset)';

/** How many bars fit side by side in `width`. */
function barsThatFit(width: number, labelWidth: number, minBar: number): number {
  return Math.max(1, Math.floor((width - labelWidth + COL_GAP) / (minBar + 2 * COL_GAP)));
}

/** Gap between cells on narrow screens, and between a narrow label column and the bar. */
const COMPACT_GAP = 2;
const COMPACT_COL_GAP = 6;

/** Grid column of the j-th bar on a line: an empty 0px column separates bars. */
const barColumn = (j: number) => 2 + 2 * j;

/**
 * A step grid of 1–4 bars at 1/16 or 1/8. Bars sit side by side when they fit
 * and wrap to new lines when they don't; each line repeats the row labels.
 *
 * The ruler counts like Live's piano roll: 1 1.2 1.3 1.4, 2 2.2 … and cell
 * names use the same numbers ("Kick, 2.3", "Kick, 2.3.2" for the 16th after).
 *
 * At 1/8 each cell edits the on-beat 16th. A 16th note between two cells keeps
 * playing and shows as a dot on the cell before it.
 *
 * When even one bar doesn't fit beside the labels (phones), the bar takes the full width:
 * the row names move above each row (or into a narrow column), the gaps shrink and the
 * cells grow to at least 36px tall, so a bar of 16ths fits a 375px screen without scrolling.
 *
 * The playhead never re-renders React: a transport subscription marks the
 * current cells (and, in a loop of several bars, that bar's ruler) with a data
 * attribute.
 */
export function StepGrid(props: StepGridProps) {
  const { label, rows, isOn, onToggle, bars, grid, playModes, labelWidth, minBarWidth } = props;
  const scroller = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const minBar = minBarWidth[grid];
  const fit = width ? barsThatFit(width, labelWidth, minBar) : 1;
  const compact = width > 0 && width < labelWidth + COL_GAP + minBar;
  const above = compact && (props.compactLabels ?? 'above') === 'above';
  const sideWidth = compact && !above ? (props.compactLabels as number) : labelWidth;

  // Bars per line follow the width, measured only when it changes.
  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const measure = () => setWidth(el.clientWidth);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [labelWidth, minBar]);

  // Playhead: mark the cell that covers the current step, and its bar. The transport store is
  // read with subscribe() rather than a selector, so a step changes data attributes, not state.
  // The modes array is joined to a string so a new array with the same modes doesn't re-subscribe.
  const modes = playModes.join(' ');
  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const active = modes.split(' ');
    const per = stepsPerCell(grid);
    let lit: Element[] = [];
    const clear = () => {
      lit.forEach((n) => n.removeAttribute('data-play'));
      lit = [];
    };
    const show = (s: { mode: PlayMode; step: number; bar: number }) => {
      clear();
      if (!s.mode || !active.includes(s.mode) || s.step < 0) return;
      const i = loopIndex(s.bar, s.step, bars);
      const cell = i - (i % per);
      lit = [
        ...el.querySelectorAll(`[data-i="${cell}"]`),
        ...el.querySelectorAll(`[data-bar="${Math.floor(i / STEPS_PER_BAR)}"]`),
      ];
      lit.forEach((n) => n.setAttribute('data-play', ''));
    };
    show(useTransport.getState());
    const unsubscribe = useTransport.subscribe(show);
    return () => {
      unsubscribe();
      clear();
    };
  }, [modes, bars, grid, fit, compact]);

  // Balance the lines: four bars that fit three to a line go two and two.
  const perLine = compact ? 1 : Math.ceil(bars / Math.ceil(bars / Math.min(bars, fit)));
  const lines: number[][] = [];
  for (let b = 0; b < bars; b += perLine)
    lines.push(Array.from({ length: Math.min(perLine, bars - b) }, (_, j) => b + j));
  const minWidth = compact
    ? 0
    : labelWidth + COL_GAP + minBar + (perLine - 1) * (2 * COL_GAP + minBar);
  const cellGap = compact ? COMPACT_GAP : 3;
  /** Grid row of a row's cells; with names above, each row takes two grid rows. */
  const cellRow = (ri: number) => (above ? 3 + 2 * ri : ri + 2);
  const steps = cellSteps(1, grid);
  const hidden =
    grid === 8 &&
    rows.some(
      (r) =>
        !r.readOnly &&
        cellSteps(bars, grid).some((s) => hiddenSteps(s, grid).some((h) => isOn(r.id, h))),
    );

  return (
    <div className="flex flex-col gap-2">
      <div
        ref={scroller}
        role="region"
        aria-label={label}
        // Only a region that scrolls needs to take focus.
        tabIndex={compact ? undefined : 0}
        className="overflow-x-auto rounded-[3px]"
      >
        <div className="flex flex-col gap-4" style={{ minWidth }}>
          {lines.map((line) => (
            <div
              key={line[0]}
              className="grid"
              style={{
                gridTemplateColumns: above
                  ? 'minmax(0, 1fr)'
                  : `${sideWidth}px minmax(0, 1fr)${' 0px minmax(0, 1fr)'.repeat(perLine - 1)}`,
                columnGap: compact ? COMPACT_COL_GAP : COL_GAP,
                rowGap: props.rowGap,
              }}
            >
              {line.map((bar, j) => (
                <div
                  key={bar}
                  aria-hidden="true"
                  data-bar={bars > 1 ? bar : undefined}
                  className="grid grid-cols-4 font-mono text-[11px] whitespace-nowrap text-faint tabular-nums data-play:text-amber-text"
                  style={{ gridColumn: above ? 1 : barColumn(j), gridRow: 1, gap: cellGap }}
                >
                  {[1, 2, 3, 4].map((b) => (
                    <span key={b}>{b === 1 ? bar + 1 : `${bar + 1}.${b}`}</span>
                  ))}
                </div>
              ))}
              {rows.map((r, ri) => (
                <Fragment key={r.id}>
                  {above ? (
                    <div
                      aria-hidden="true"
                      className="-mb-0.5 flex items-center gap-1.5 pt-1 text-[11.5px] font-semibold whitespace-nowrap text-dim"
                      style={{ gridColumn: 1, gridRow: cellRow(ri) - 1 }}
                    >
                      <span className="size-2 rounded-[2px]" style={{ background: r.color }} />
                      {r.name}
                    </div>
                  ) : (
                    <div
                      className="flex min-w-0 items-center"
                      style={{ gridColumn: 1, gridRow: cellRow(ri) }}
                    >
                      {r.label}
                    </div>
                  )}
                  {line.map((bar, j) => (
                    <div
                      key={bar}
                      role={r.readOnly ? 'img' : undefined}
                      aria-label={r.readOnly?.describe(bar)}
                      className={`grid ${grid === 16 ? 'grid-cols-16' : 'grid-cols-8'}`}
                      style={{
                        gridColumn: above ? 1 : barColumn(j),
                        gridRow: cellRow(ri),
                        gap: cellGap,
                      }}
                    >
                      {steps.map((s0) => {
                        const s = bar * STEPS_PER_BAR + s0;
                        const on = isOn(r.id, s);
                        const extra = hiddenSteps(s, grid).some((h) => isOn(r.id, h));
                        const custom = r.cell?.(s);
                        const look = {
                          className: `relative ${r.cellClass ?? props.cellClass} ${compact ? 'min-h-9' : ''} min-w-0 rounded-[3px] transition-colors data-play:shadow-[inset_0_0_0_2px_#fff]`,
                          style: {
                            background:
                              custom?.background ??
                              (on ? r.color : s0 % 4 === 0 ? props.beatColor : EMPTY),
                          },
                        };
                        const inner = (
                          <>
                            {custom?.content}
                            {extra ? (
                              <span
                                aria-hidden="true"
                                className="pointer-events-none absolute top-1/2 right-[4px] size-[6px] -translate-y-1/2 rounded-full"
                                style={{
                                  background: custom?.dot ?? (on ? 'var(--color-bg)' : r.color),
                                }}
                              />
                            ) : null}
                          </>
                        );
                        if (r.readOnly)
                          return (
                            <span key={s} data-i={s} {...look}>
                              {inner}
                            </span>
                          );
                        const name =
                          custom?.label ??
                          `${r.name}, ${positionName(s)}${extra ? `, ${STEP_GRID_COPY.hiddenNote}` : ''}`;
                        return (
                          <button
                            key={s}
                            type="button"
                            data-i={s}
                            aria-pressed={custom?.pressed ?? on}
                            aria-label={name}
                            onClick={(e) => onToggle(r.id, s, e)}
                            onKeyDown={
                              props.onCellKeyDown
                                ? (e) => props.onCellKeyDown?.(r.id, s, e)
                                : undefined
                            }
                            {...look}
                          >
                            {inner}
                          </button>
                        );
                      })}
                    </div>
                  ))}
                </Fragment>
              ))}
            </div>
          ))}
        </div>
      </div>
      {bars > 1 || hidden ? (
        <p className="text-[12.5px] leading-relaxed text-pretty text-dim">
          {[bars > 1 ? STEP_GRID_COPY.copyHint : '', hidden ? STEP_GRID_COPY.hiddenHint : '']
            .filter(Boolean)
            .join(' ')}
        </p>
      ) : null}
    </div>
  );
}
