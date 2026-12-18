/**
 * @file src/components/chords/KeyPanel.tsx
 * @author Asifur Rahman
 * @description The Key panel on the Chords page: a compact root row and mode row, with the scale's
 * notes in the title bar. Exports `KeyPanel` and `JoinedCells`, the joined button grid it uses.
 */
'use client';

import Link from 'next/link';
import type { CSSProperties, ReactNode } from 'react';
import { Panel, cx } from '@/components/v3';
import { CHORDS_GUIDE as COPY } from '@/content/chords';
import { ROOT_NAMES } from '@/theory/notes';
import { SCALES } from '@/theory/scales';
import { useTransport } from '@/store/transport';
import { useChords } from '@/store/chords';
import { useKey } from './useKey';

const MODES = SCALES.slice(0, 7);

/** One cell of a joined grid: amber when on, like a Segmented control's selected segment. */
export const cellClass = (on: boolean) =>
  cx(
    'flex h-[30px] min-w-0 items-center justify-center px-1 text-[13px] whitespace-nowrap transition-colors max-[759px]:h-10',
    on ? 'bg-amber font-semibold text-on-amber' : 'bg-raised font-medium text-dim hover:text-ink',
  );

/**
 * Buttons joined into one grid with hairlines between them, like a Segmented control that wraps
 * into whole rows: `wide` columns from 760px, `narrow` below.
 */
export function JoinedCells({
  label,
  wide,
  narrow,
  children,
  className,
}: {
  label: string;
  wide: number;
  narrow: number;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cx(
        'grid grid-cols-[repeat(var(--narrow),minmax(0,1fr))] gap-px overflow-hidden rounded border border-line-strong bg-line-strong min-[760px]:grid-cols-[repeat(var(--wide),minmax(0,1fr))]',
        className,
      )}
      style={{ '--wide': wide, '--narrow': narrow } as CSSProperties}
    >
      {children}
    </div>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5 min-[760px]:flex-row min-[760px]:items-center min-[760px]:gap-3">
      <span aria-hidden="true" className="v3-label w-11 flex-none">
        {label}
      </span>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

/** Root and mode picker. Sets the key for the whole site (it is the same state as the transport). */
export function KeyPanel() {
  const k = useKey();
  const other = k.scaleIndex >= MODES.length;
  // A new scale has a new chord row, so the selection goes back to the first chord.
  const pickScale = (i: number) => {
    useTransport.getState().setScale(i);
    useChords.getState().set({ degree: 0 });
  };

  return (
    <Panel
      title={COPY.key}
      color="var(--color-amber)"
      meta={
        <span aria-label={`${COPY.notes}: ${k.names.join(' ')}`} className="normal-case">
          {k.names.join(' ')}
        </span>
      }
      className="flex-none"
      scroll={false}
      bodyClassName="!gap-2.5"
    >
      <Row label={COPY.root}>
        <JoinedCells label={COPY.root} wide={12} narrow={6}>
          {ROOT_NAMES.map((n, pc) => (
            <button
              key={n}
              type="button"
              aria-pressed={pc === k.root}
              onClick={() => useTransport.getState().setRoot(pc)}
              className={cx(cellClass(pc === k.root), 'font-mono')}
            >
              {n}
            </button>
          ))}
        </JoinedCells>
      </Row>
      <Row label={COPY.mode}>
        <JoinedCells label={COPY.mode} wide={8} narrow={4}>
          {MODES.map((s, i) => (
            <button
              key={s.name}
              type="button"
              aria-pressed={i === k.scaleIndex}
              onClick={() => pickScale(i)}
              className={cellClass(i === k.scaleIndex)}
            >
              {s.name}
            </button>
          ))}
          <Link
            href="/chords?view=scales"
            scroll={false}
            title={other ? k.scale.name : undefined}
            aria-current={other ? 'true' : undefined}
            className={cx(cellClass(other), !other && '!text-amber-text')}
          >
            <span className="truncate">{other ? k.scale.name : COPY.allScales}</span>
          </Link>
        </JoinedCells>
      </Row>
    </Panel>
  );
}
