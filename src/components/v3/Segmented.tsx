/**
 * @file src/components/v3/Segmented.tsx
 * @author Asifur Rahman
 * @description The v3 segmented control: pick one of a few, joined buttons, arrow keys move the
 * choice. Exports Segmented.
 */
'use client';

import { useRef, type KeyboardEvent, type ReactNode } from 'react';
import { cx } from './cx';

export interface SegmentedItem<T extends string | number> {
  value: T;
  label: ReactNode;
  /** Accessible name when `label` is not plain text. */
  ariaLabel?: string;
}

/**
 * Joined buttons where exactly one is selected, like Live's Simpler modes.
 * A radio group: arrow keys move the selection, Tab leaves the group.
 */
export function Segmented<T extends string | number>({
  items,
  value,
  onChange,
  label,
  size = 'md',
  grow = false,
  mono = false,
  className,
}: {
  items: readonly SegmentedItem<T>[];
  value: T;
  onChange: (value: T) => void;
  /** Accessible name of the group, e.g. "Rhythm". */
  label: string;
  size?: 'sm' | 'md';
  /** Stretch to fill the row, all segments equal width. */
  grow?: boolean;
  mono?: boolean;
  className?: string;
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const selected = Math.max(
    0,
    items.findIndex((i) => i.value === value),
  );

  const onKey = (e: KeyboardEvent) => {
    const dir =
      e.key === 'ArrowRight' || e.key === 'ArrowDown'
        ? 1
        : e.key === 'ArrowLeft' || e.key === 'ArrowUp'
          ? -1
          : 0;
    if (!dir) return;
    e.preventDefault();
    const next = (selected + dir + items.length) % items.length;
    onChange(items[next]!.value);
    refs.current[next]?.focus();
  };

  return (
    <div
      role="radiogroup"
      aria-label={label}
      onKeyDown={onKey}
      className={cx(
        // flex-none: inside a scrolling column it would otherwise shrink to nothing (it hides overflow).
        'v3-segs flex-none overflow-hidden rounded border border-line-strong',
        grow ? 'flex w-full' : 'inline-flex',
        className,
      )}
    >
      {items.map((item, i) => {
        const on = i === selected;
        return (
          <button
            key={String(item.value)}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={on}
            aria-label={item.ariaLabel}
            tabIndex={on ? 0 : -1}
            onClick={() => onChange(item.value)}
            className={cx(
              'v3-seg whitespace-nowrap border-l border-line-strong first:border-l-0',
              size === 'sm' ? 'h-7 px-2.5 text-[12.5px]' : 'h-[30px] px-3 text-[13px]',
              grow && 'min-w-0 flex-1 !px-1 text-[12px]',
              mono && 'font-mono',
              on
                ? 'bg-amber font-semibold text-on-amber'
                : 'bg-raised font-medium text-dim hover:text-ink',
            )}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
