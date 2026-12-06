/**
 * @file src/components/ui/ChoiceGroup.tsx
 * @author Asifur Rahman
 * @description A set of named options that shows as the site's small chips on desktop and as a
 * native dropdown on phones. Exports ChoiceGroup and the Choice type.
 */
'use client';

import { useId, type CSSProperties } from 'react';

export interface Choice<T> {
  value: T;
  label: string;
  /**
   * A family this option belongs to. When options have groups, the chips are laid out as one
   * labelled row per group and the dropdown uses `<optgroup>`. Keep each group's options together.
   */
  group?: string;
}

interface ChoiceGroupProps<T> {
  /** Name of the group, and of the dropdown on phones. */
  label: string;
  /** Show `label` above the control with this class (e.g. "label"). Otherwise it is only for screen readers. */
  labelClassName?: string;
  options: readonly Choice<T>[];
  /** The selected option, or null when none is (an edited pattern, say). */
  value: T | null;
  onChange: (value: T) => void;
  /** From this many options, phones get a dropdown instead of the chips. */
  minForSelect?: number;
  /**
   * The options are actions (write an idea, load a preset), not a selection: chips have no
   * pressed state and the dropdown always shows `placeholder`, so the same one can be picked again.
   */
  action?: boolean;
  /**
   * Keep the chips' pressed state but always show `placeholder` in the dropdown, so picking
   * the same option again runs it again (e.g. writes a new random idea).
   */
  resetSelect?: boolean;
  /** Dropdown text when nothing is selected. */
  placeholder?: string;
  /** Chip colour when selected. Defaults to amber. */
  color?: string;
  /** Outlined chips (`.opt-ghost`). */
  ghost?: boolean;
  /** Extra classes for each chip. */
  chipClassName?: string;
}

/**
 * A set of named options. From 821px it is the site's small chips; below that, a long list
 * becomes a native dropdown, which is easier to use on a phone than rows of wrapped chips.
 * Only one of the two is ever displayed, so only one is in the accessibility tree.
 */
export function ChoiceGroup<T>({
  label,
  labelClassName,
  options,
  value,
  onChange,
  minForSelect = 7,
  action = false,
  resetSelect = action,
  placeholder = 'Choose…',
  color,
  ghost = false,
  chipClassName = '',
}: ChoiceGroupProps<T>) {
  const id = useId();
  const labelId = `${id}-label`;
  const selectId = `${id}-select`;
  // Short lists stay as chips at every width; only long ones switch to a dropdown below 821px.
  const useSelect = options.length >= minForSelect;
  const selected = action ? -1 : options.findIndex((o) => o.value === value);
  const shown = resetSelect ? -1 : selected;
  const style = color ? ({ '--on': color } as CSSProperties) : undefined;

  // Options in their groups, in the order the groups first appear. One unnamed group if none.
  const groups: { name: string; items: { o: Choice<T>; i: number }[] }[] = [];
  options.forEach((o, i) => {
    const name = o.group ?? '';
    const last = groups.at(-1);
    if (last && last.name === name) last.items.push({ o, i });
    else groups.push({ name, items: [{ o, i }] });
  });
  const grouped = groups.some((g) => g.name !== '');

  const chip = ({ o, i }: { o: Choice<T>; i: number }) => (
    <button
      key={o.label}
      type="button"
      aria-pressed={action ? undefined : i === selected}
      onClick={() => onChange(o.value)}
      className={`opt ${ghost ? 'opt-ghost' : ''} ${chipClassName}`}
      style={style}
    >
      {o.label}
    </button>
  );

  const chips = grouped ? (
    // One row per family: its name in a narrow left column, its chips beside it.
    <div
      role="group"
      aria-label={labelClassName ? undefined : label}
      aria-labelledby={labelClassName ? labelId : undefined}
      className={`grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-1.5 ${useSelect ? 'hidden min-[821px]:grid' : 'grid'}`}
    >
      {groups.map((g) => (
        <div key={g.name} role="group" aria-label={g.name} className="contents">
          <span
            aria-hidden="true"
            className="font-mono text-[11px] tracking-[0.1em] whitespace-nowrap text-dim uppercase"
          >
            {g.name}
          </span>
          <div className="flex flex-wrap gap-1">{g.items.map(chip)}</div>
        </div>
      ))}
    </div>
  ) : (
    <div
      role="group"
      aria-label={labelClassName ? undefined : label}
      aria-labelledby={labelClassName ? labelId : undefined}
      className={`flex-wrap gap-1 ${useSelect ? 'hidden min-[821px]:flex' : 'flex'}`}
    >
      {options.map((o, i) => chip({ o, i }))}
    </div>
  );

  const select = useSelect ? (
    <div className="relative min-[821px]:hidden">
      {labelClassName ? null : (
        <label htmlFor={selectId} className="sr-only">
          {label}
        </label>
      )}
      <select
        id={selectId}
        value={shown < 0 ? '' : String(shown)}
        onChange={(e) => {
          const o = options[Number(e.target.value)];
          if (o) onChange(o.value);
        }}
        className="h-11 w-full cursor-pointer appearance-none rounded-[4px] border border-line bg-raised pr-10 pl-3 text-[16px] font-medium text-ink"
        style={shown >= 0 && color ? { borderColor: color } : undefined}
      >
        {shown < 0 ? (
          <option value="" disabled>
            {placeholder}
          </option>
        ) : null}
        {grouped
          ? groups.map((g) => (
              <optgroup key={g.name} label={g.name}>
                {g.items.map(({ o, i }) => (
                  <option key={o.label} value={String(i)}>
                    {o.label}
                  </option>
                ))}
              </optgroup>
            ))
          : options.map((o, i) => (
              <option key={o.label} value={String(i)}>
                {o.label}
              </option>
            ))}
      </select>
      <svg
        aria-hidden="true"
        width="12"
        height="12"
        viewBox="0 0 10 10"
        className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-dim"
      >
        <path d="M2 3.5l3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    </div>
  ) : null;

  if (!labelClassName)
    return (
      <>
        {chips}
        {select}
      </>
    );
  return (
    <div className="flex flex-col gap-2">
      {/* A real label for the dropdown; on desktop it names the chip group. */}
      <label id={labelId} htmlFor={useSelect ? selectId : undefined} className={labelClassName}>
        {label}
      </label>
      {chips}
      {select}
    </div>
  );
}
