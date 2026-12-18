/**
 * @file src/components/v3/Lcd.tsx
 * @author Asifur Rahman
 * @description v3 readouts: Lcd, a recessed display field for tempo, key or position, and
 * Readout, a bigger tile for numbers in panels.
 */

import type { ReactNode } from 'react';
import { cx } from './cx';

/**
 * A recessed display field for readouts: tempo, key, position, dB, LUFS.
 * With onPrev/onNext it gets ‹ › arrows, like Live's control bar.
 */
export function Lcd({
  label,
  value,
  accent = false,
  minWidth,
  onPrev,
  onNext,
  prevLabel,
  nextLabel,
  live = false,
  className,
}: {
  label: string;
  value: ReactNode;
  /** Amber value: use for the musical context (key, scale), not for every number. */
  accent?: boolean;
  minWidth?: number;
  onPrev?: () => void;
  onNext?: () => void;
  prevLabel?: string;
  nextLabel?: string;
  /** Announce changes to screen readers (for values the user changes with the arrows). */
  live?: boolean;
  className?: string;
}) {
  const arrows = Boolean(onPrev || onNext);
  const arrow = (dir: 'prev' | 'next') => {
    const fn = dir === 'prev' ? onPrev : onNext;
    const name =
      (dir === 'prev' ? prevLabel : nextLabel) ??
      `${dir === 'prev' ? 'Previous' : 'Next'} ${label.toLowerCase()}`;
    return (
      <button
        type="button"
        aria-label={name}
        title={name}
        onClick={fn}
        disabled={!fn}
        className="h-full w-[22px] flex-none text-[14px] text-faint hover:bg-raised/60 hover:text-ink active:bg-raised disabled:invisible"
      >
        <span aria-hidden="true" className={dir === 'prev' ? 'v3-arrow-l' : 'v3-arrow-r'}>
          {dir === 'prev' ? '‹' : '›'}
        </span>
      </button>
    );
  };
  return (
    <div role="group" aria-label={label} className={cx('v3-lcd flex-none', className)}>
      {arrows && arrow('prev')}
      <span
        className={cx('flex flex-col justify-center', arrows ? 'px-0.5' : 'px-2.5')}
        style={minWidth ? { minWidth } : undefined}
      >
        <span className="v3-lcd-label" aria-hidden="true">
          {label}
        </span>
        <span
          className={cx('v3-lcd-value', accent && 'text-amber-text')}
          aria-live={live ? 'polite' : undefined}
        >
          {value}
        </span>
      </span>
      {arrows && arrow('next')}
    </div>
  );
}

/** A bigger readout tile for panels (Integrated −9.8 LUFS, Tempo 124 BPM…). */
export function Readout({
  label,
  value,
  unit,
  note,
  tone,
}: {
  label: string;
  value: ReactNode;
  unit?: string;
  note?: ReactNode;
  tone?: 'good' | 'warn' | 'bad';
}) {
  const toneClass =
    tone === 'good'
      ? 'text-green'
      : tone === 'warn'
        ? 'text-amber-text'
        : tone === 'bad'
          ? 'text-red'
          : 'text-faint';
  return (
    <div className="flex min-w-0 flex-col gap-1 rounded border border-line bg-lcd px-3 py-2 shadow-[inset_0_1px_2px_rgb(0_0_0/0.5)]">
      <span className="v3-lcd-label">{label}</span>
      <span className="font-mono text-[22px] font-semibold leading-none tabular-nums text-ink">
        {value}
        {unit && <span className="ml-1 text-[11px] font-medium text-faint">{unit}</span>}
      </span>
      {note && <span className={cx('text-[11.5px]', toneClass)}>{note}</span>}
    </div>
  );
}
