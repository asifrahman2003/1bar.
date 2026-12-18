/**
 * @file src/components/v3/Select.tsx
 * @author Asifur Rahman
 * @description The v3 dropdown: a native <select> drawn like a v3 button, with optional option
 * groups. Use it for long lists (chord loops, styles) that would wrap into rows of chips.
 * Exports Select and SelectOption.
 */
'use client';

import { useId } from 'react';
import { cx } from './cx';

export interface SelectOption<T> {
  value: T;
  label: string;
  /** Options with the same group are shown under one <optgroup>. Keep each group together. */
  group?: string;
}

/**
 * A native dropdown, so phones get their own picker. The value is matched by position, so any
 * value type works. With `value` null the placeholder shows (an edited loop, say).
 */
export function Select<T>({
  label,
  options,
  value,
  onChange,
  placeholder = 'Choose…',
  showLabel = false,
  className,
}: {
  /** Accessible name; shown before the field with `showLabel`. */
  label: string;
  options: readonly SelectOption<T>[];
  value: T | null;
  onChange: (value: T) => void;
  placeholder?: string;
  showLabel?: boolean;
  className?: string;
}) {
  const id = useId();
  const selected = value === null ? -1 : options.findIndex((o) => o.value === value);

  const groups: { name: string; items: { o: SelectOption<T>; i: number }[] }[] = [];
  options.forEach((o, i) => {
    const name = o.group ?? '';
    const last = groups.at(-1);
    if (last && last.name === name) last.items.push({ o, i });
    else groups.push({ name, items: [{ o, i }] });
  });
  const option = ({ o, i }: { o: SelectOption<T>; i: number }) => (
    <option key={i} value={String(i)} className="bg-panel text-ink">
      {o.label}
    </option>
  );

  return (
    <div className={cx('flex min-w-0 items-center gap-2', className)}>
      <label htmlFor={id} className={showLabel ? 'v3-label whitespace-nowrap' : 'sr-only'}>
        {label}
      </label>
      <span className="relative flex min-w-0 flex-1">
        <select
          id={id}
          value={selected < 0 ? '' : String(selected)}
          onChange={(e) => {
            const o = options[Number(e.target.value)];
            if (o) onChange(o.value);
          }}
          className="h-[30px] w-full min-w-0 cursor-pointer appearance-none truncate rounded border border-line-strong bg-raised pr-8 pl-2.5 text-[13px] font-medium text-ink transition-colors hover:border-faint/60 max-[759px]:h-11 max-[759px]:text-[16px]"
        >
          {selected < 0 ? (
            <option value="" disabled>
              {placeholder}
            </option>
          ) : null}
          {groups.map((g) =>
            g.name ? (
              <optgroup key={g.name} label={g.name} className="bg-panel text-dim">
                {g.items.map(option)}
              </optgroup>
            ) : (
              g.items.map(option)
            ),
          )}
        </select>
        <svg
          aria-hidden="true"
          width="10"
          height="10"
          viewBox="0 0 10 10"
          className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-faint"
        >
          <path d="M2 3.5l3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      </span>
    </div>
  );
}
