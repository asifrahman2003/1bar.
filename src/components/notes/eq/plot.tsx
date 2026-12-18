/**
 * @file src/components/notes/eq/plot.tsx
 * @author Asifur Rahman
 * @description The frequency-response display every EQ drawing is built on: a log axis from 20 Hz
 * to 20 kHz, a dB axis, and helpers that turn a gain function or a spectrum into an SVG path.
 *
 * The display is HTML with a stretched SVG inside: the curves scale with the box, while the axis
 * labels and the band dots stay at the site's own text sizes at 375px and at 1440px. It has no
 * state, so the fixed drawings render it on the server and the explorable ones in the browser.
 */

import type { ReactNode } from 'react';
import { FLAT_Q, bandDb, logFrequencies, shortHz, type EqBand, type EqType } from '@/theory/eq';
import { logHz } from '../figureKit';

/** The SVG's own units. It is stretched to its box, so only the proportions matter. */
export const VB = { w: 1000, h: 400 } as const;
// 261 frequencies spaced evenly on the log axis, one per drawn point of every curve.
const FREQS = logFrequencies(260);
export const xOf = (f: number) => logHz(f) * VB.w;
export const pct = (f: number) => `${(logHz(f) * 100).toFixed(2)}%`;

/**
 * A 0…1 fraction as a CSS percentage, to two decimals. The server and the browser can differ in
 * the last bits of the same sum (70% against 69.99999999999471%), which breaks hydration.
 */
export const fracPct = (frac: number) => `${(frac * 100).toFixed(2)}%`;

export interface DbRange {
  top: number;
  bottom: number;
}
export const EQ_RANGE: DbRange = { top: 15, bottom: -15 };
export const fracOf = (db: number, r: DbRange) => (r.top - db) / (r.top - r.bottom);

/** A path for a gain curve. Values far outside the box are held just beyond its edge. */
export function curvePath(gain: (f: number) => number, r: DbRange): string {
  return FREQS.map((f, i) => {
    const y = Math.max(-0.1, Math.min(1.1, fracOf(gain(f), r))) * VB.h;
    return `${i ? 'L' : 'M'}${xOf(f).toFixed(1)} ${y.toFixed(1)}`;
  }).join(' ');
}

/** A curve closed back along the 0 dB line, for the soft fill under each band. */
export const areaPath = (gain: (f: number) => number, r: DbRange) =>
  `${curvePath(gain, r)} L${VB.w} ${(fracOf(0, r) * VB.h).toFixed(1)} L0 ${(fracOf(0, r) * VB.h).toFixed(1)} Z`;

/** The analyser's own scale: −4 dBFS at the top of the box, −76 at the bottom. */
export const SPECTRUM_RANGE: DbRange = { top: -4, bottom: -76 };

/** Steps inside one drawn point. An analyser shows the loudest thing in each pixel. */
// Neighbouring points differ by a factor of 1000 ** (1 / 260), so these sit at ±1/8 and ±3/8
// of the way to the next point.
const SUB_STEPS = [-0.375, -0.125, 0.125, 0.375].map((k) => Math.pow(1000, k / 260));

export function spectrumPath(level: (f: number) => number, close: boolean): string {
  const line = FREQS.map((f, i) => {
    const loudest = Math.max(...SUB_STEPS.map((k) => level(f * k)));
    const y = Math.max(0, Math.min(1.02, fracOf(loudest, SPECTRUM_RANGE))) * VB.h;
    return `${i ? 'L' : 'M'}${xOf(f).toFixed(1)} ${y.toFixed(1)}`;
  }).join(' ');
  return close ? `${line} L${VB.w} ${VB.h} L0 ${VB.h} Z` : line;
}

const MINOR_HZ = [
  30, 40, 50, 60, 70, 80, 90, 200, 300, 400, 500, 600, 700, 800, 900, 2000, 3000, 4000, 5000, 6000,
  7000, 8000, 9000,
];
export const MAJOR_HZ = [100, 1000, 10000];
export const TICKS_FULL = [20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000];
const TICKS_FEW = [20, 100, 1000, 10000];

// Strokes keep their pixel width even though the SVG is stretched to its box.
export const thin = { vectorEffect: 'non-scaling-stroke' } as const;

/** Frequency labels under a log axis. On a phone the last one, 20k, would touch 10k, so it goes. */
export function HzAxis({ ticks }: { ticks: readonly number[] }) {
  return (
    <span className="relative block h-3 font-mono text-[10px] leading-none text-dim">
      {ticks.map((f, i) => (
        <span
          key={f}
          className={`absolute top-0 ${f === 20000 ? 'hidden @[480px]:inline' : ''}`}
          style={{
            left: pct(f),
            transform: i === 0 ? undefined : f === 20000 ? 'translateX(-100%)' : 'translateX(-50%)',
          }}
        >
          {shortHz(f)}
        </span>
      ))}
    </span>
  );
}

/**
 * A frequency-response display: a log axis from 20 Hz to 20 kHz with a line at every step of
 * each decade, a dB axis, and room for curves (SVG children) and dots (HTML `overlay`).
 */
export function Plot({
  range = EQ_RANGE,
  dbTicks = [12, 6, 0, -6, -12],
  dbStep = 3,
  ticks = 'full',
  size = 'h-[190px] @[560px]:h-[250px]',
  children,
  overlay,
}: {
  range?: DbRange;
  dbTicks?: readonly number[];
  dbStep?: number;
  ticks?: 'full' | 'few';
  size?: string;
  children: ReactNode;
  overlay?: ReactNode;
}) {
  const rows: number[] = [];
  for (let db = range.bottom + dbStep; db < range.top; db += dbStep) rows.push(db);
  const y = (db: number) => (fracOf(db, range) * VB.h).toFixed(1);
  const hzTicks = ticks === 'full' ? TICKS_FULL : TICKS_FEW;
  return (
    <div className="grid grid-cols-[26px_minmax(0,1fr)] gap-x-1.5 gap-y-1 font-mono text-[10px] leading-none text-dim">
      <div className={`relative ${size}`}>
        {dbTicks.map((db) => (
          <span
            key={db}
            className="absolute right-0 -translate-y-1/2"
            style={{ top: fracPct(fracOf(db, range)) }}
          >
            {db > 0 ? `+${db}` : db < 0 ? `−${-db}` : '0 dB'}
          </span>
        ))}
      </div>
      <div className={`relative overflow-hidden rounded-[3px] bg-well ${size}`}>
        <svg
          viewBox={`0 0 ${VB.w} ${VB.h}`}
          preserveAspectRatio="none"
          className="absolute inset-0 size-full"
        >
          <path
            d={MINOR_HZ.map((f) => `M${xOf(f).toFixed(1)} 0 V${VB.h}`).join(' ')}
            stroke="var(--color-line)"
            strokeOpacity="0.4"
            {...thin}
          />
          <path
            d={rows.map((db) => `M0 ${y(db)} H${VB.w}`).join(' ')}
            stroke="var(--color-line)"
            strokeOpacity="0.4"
            {...thin}
          />
          <path
            d={`${MAJOR_HZ.map((f) => `M${xOf(f).toFixed(1)} 0 V${VB.h}`).join(' ')} ${dbTicks
              .filter((db) => db !== 0)
              .map((db) => `M0 ${y(db)} H${VB.w}`)
              .join(' ')}`}
            stroke="var(--color-line)"
            {...thin}
          />
          <path d={`M0 ${y(0)} H${VB.w}`} stroke="var(--color-faint)" {...thin} />
          {children}
        </svg>
        {overlay}
      </div>
      <span>Hz</span>
      <HzAxis ticks={hzTicks} />
    </div>
  );
}

/** Where a band's dot sits: on its own curve, at its frequency. A notch's dot sits on 0 dB. */
export const dotDb = (band: EqBand) => (band.type === 'notch' ? 0 : bandDb(band, band.freq));

/** How far down the display a band's dot sits, kept clear of the top and bottom edges. */
export const dotTop = (band: EqBand, range: DbRange = EQ_RANGE) =>
  fracPct(Math.max(0.05, Math.min(0.95, fracOf(dotDb(band), range))));

/** A numbered band dot, like the handles you drag in an EQ's display. */
export function Dot({ n, band, color }: { n: number; band: EqBand; color: string }) {
  return (
    <span
      className="absolute flex size-[18px] -translate-1/2 items-center justify-center rounded-full bg-bg font-mono text-[10px] font-bold text-ink"
      style={{ left: pct(band.freq), top: dotTop(band), border: `1.5px solid ${color}` }}
    >
      {n}
    </span>
  );
}

/** A number in a filled circle: the key between a drawing and its list. */
export const Badge = ({ n, className = '' }: { n: number | string; className?: string }) => (
  <span
    className={`inline-flex size-[18px] flex-none items-center justify-center rounded-full bg-amber font-mono text-[10px] leading-none font-bold text-bg ${className}`}
  >
    {n}
  </span>
);

/** A filter type as a tiny curve: the icon on each band of EQ Eight. */
export function TypeGlyph({
  type,
  className = 'h-3 w-full',
  color = 'var(--color-ink)',
}: {
  type: EqType;
  className?: string;
  color?: string;
}) {
  const band: EqBand = {
    type,
    freq: type.startsWith('low') ? 150 : type.startsWith('high') ? 2700 : 630,
    gain: type === 'lowshelf' ? -9 : 9,
    q: type === 'bell' ? 1.2 : FLAT_Q,
  };
  return (
    <svg
      viewBox={`0 0 ${VB.w} ${VB.h}`}
      preserveAspectRatio="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d={curvePath((f) => bandDb(band, f), EQ_RANGE)}
        fill="none"
        stroke={color}
        strokeWidth="1.25"
        {...thin}
      />
    </svg>
  );
}
