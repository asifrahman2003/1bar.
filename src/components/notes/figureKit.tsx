/**
 * @file src/components/notes/figureKit.tsx
 * @author Asifur Rahman
 * @description Shared parts for the drawings in Notes. A figure is a panel with a mono title and
 * one `role="img"` whose `aria-label` says everything the picture shows; the drawings and captions
 * inside it are for sighted readers.
 *
 * Two rules keep the drawings legible at every width:
 *  - SVG text is short and sits in viewBoxes about 260 units wide, so it reads at 375px and
 *    does not grow huge at 1440px.
 *  - Anything made of boxes and labels (grids, lanes, chains, bars) is HTML and CSS, not SVG,
 *    so its text stays at the site's own sizes.
 */

import type { CSSProperties, ReactNode } from 'react';

/** SVG text styles, in viewBox units: 12 for labels and 10 for small print at a ~260 width. */
export const FONT = { fontFamily: 'var(--font-mono)', fontSize: 12 } as const;
export const SMALL = { fontFamily: 'var(--font-mono)', fontSize: 10 } as const;
export const TAU = Math.PI * 2;

/** A path for y = y0 - h·f(t) as t runs 0…1 across `w` from `x0`. */
export function plot(
  x0: number,
  w: number,
  y0: number,
  h: number,
  f: (t: number) => number,
  steps = 160,
): string {
  const out: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    out.push(`${i ? 'L' : 'M'}${(x0 + t * w).toFixed(1)} ${(y0 - h * f(t)).toFixed(1)}`);
  }
  return out.join(' ');
}

/** A sine with 24 points per cycle, so every peak is drawn exactly. */
export const sine = (x0: number, w: number, y0: number, h: number, cycles: number): string =>
  plot(x0, w, y0, h, (t) => Math.sin(TAU * cycles * t), Math.max(24, Math.round(cycles * 24)));

/** A point on a log frequency axis from 20 Hz to 20 kHz, as 0…1. */
// 20 kHz / 20 Hz = 1000, so a log to base 1000 maps the audible range onto 0…1.
export const logHz = (hz: number): number => Math.log(hz / 20) / Math.log(1000);

/**
 * A recorded-looking waveform as mirrored bars: `hits` are where transients start (0…1), and
 * each one rings out. It is the same every render: the roughness comes from a fixed formula.
 */
export function sampleBars(count: number, hits: readonly number[], ring = 0.12): number[] {
  return Array.from({ length: count }, (_, i) => {
    const t = i / count;
    const level = Math.max(...hits.map((h) => (t >= h ? Math.exp(-(t - h) / ring) : 0)), 0.06);
    // Never below 0.62, so quiet bars stay visible; sin·cos gives a fixed, uneven texture.
    const rough = 0.62 + 0.38 * Math.abs(Math.sin(i * 12.9898) * Math.cos(i * 4.1414));
    return Math.min(1, level * rough);
  });
}

const GRID = {
  one: 'flex flex-col gap-3',
  two: 'grid grid-cols-[repeat(auto-fit,minmax(min(220px,100%),1fr))] gap-5',
  three: 'grid grid-cols-[repeat(auto-fit,minmax(min(200px,100%),1fr))] gap-5',
  /** Six panes: 3 × 2 on a wide figure, then 2 × 3, then one column, so no row is left short. */
  six: 'grid grid-cols-1 gap-5 @[460px]:grid-cols-2 @[700px]:grid-cols-3',
} as const;

/**
 * A titled figure panel. Its one `role="img"` carries `label`, the full description for screen
 * readers, so the drawings inside can stay `aria-hidden`.
 */
export function Figure({
  title,
  label,
  layout = 'two',
  note,
  children,
}: {
  title: string;
  label: string;
  layout?: keyof typeof GRID;
  /** A line under the whole figure. It sits outside the grid so it never adds a column. */
  note?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section
      aria-label={title}
      className="@container flex flex-col gap-3.5 rounded border border-line bg-lcd p-4"
    >
      <p className="label">{title}</p>
      <div role="img" aria-label={label} className={GRID[layout]}>
        {children}
      </div>
      {note ? <p className="m-0 text-[14px] text-dim">{note}</p> : null}
    </section>
  );
}

/** One drawing with its caption. `max` caps how wide the SVG grows. */
export function Pane({
  viewBox,
  caption,
  max = 'max-w-[360px]',
  children,
}: {
  viewBox: string;
  caption?: ReactNode;
  max?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <svg viewBox={viewBox} aria-hidden="true" className={`h-auto w-full ${max}`}>
        {children}
      </svg>
      {caption ? <p className="m-0 text-[14px] text-dim">{caption}</p> : null}
    </div>
  );
}

/** A caption for an HTML (not SVG) drawing. */
export const Caption = ({ children }: { children: ReactNode }) => (
  <p className="m-0 text-[14px] text-dim">{children}</p>
);

/** A bold lead-in for a caption. */
export const Name = ({ children }: { children: ReactNode }) => (
  <strong className="font-semibold text-ink">{children}</strong>
);

/** A small mono label, like the ones beside Live's controls. */
export const Tiny = ({
  children,
  className = '',
  style,
}: {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}) => (
  <span className={`font-mono text-[11px] tracking-[0.06em] text-dim ${className}`} style={style}>
    {children}
  </span>
);

/** The ruler over one bar of sixteenths, in Live's positions. */
export const BAR_RULER = ['1', '1.2', '1.3', '1.4'] as const;
