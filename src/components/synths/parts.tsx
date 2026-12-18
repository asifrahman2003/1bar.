/**
 * @file src/components/synths/parts.tsx
 * @author Asifur Rahman
 * @description Small building blocks shared by the synth panels: Graph (an SVG curve in a dark
 * well), HarmonicBars, Slider and the OPTION_ROW class string.
 */

import type { CSSProperties } from 'react';

interface GraphProps {
  path: string;
  color: string;
  /** y of the reference line in the 400×120 box. */
  baseline: number;
  dashed?: boolean;
  /** Accessible description. Leave out to hide the graph from screen readers. */
  label?: string;
  height?: number;
  /**
   * Grow to the spare height of a stretched panel (never below `height`), so a short panel in a
   * row of equal panels shows a bigger graph instead of an empty gap.
   */
  fill?: boolean;
  /**
   * Width over height of the drawing, instead of a fixed `height`: it scales with the width and
   * keeps its shape, like the wide, short oscillator display in Live's synths.
   */
  aspect?: number;
}

/** A 400×120 SVG graph in a dark well, stretched to the panel width. */
export function Graph({
  path,
  color,
  baseline,
  dashed,
  label,
  height = 120,
  fill,
  aspect,
}: GraphProps) {
  return (
    <div
      className={`rounded-[3px] bg-well p-2 ${fill ? 'flex min-h-0 flex-[1_1_auto] flex-col' : ''}`}
      style={fill ? { minHeight: height + 16 } : undefined}
    >
      <svg
        {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
        viewBox="0 0 400 120"
        preserveAspectRatio="none"
        className={`block w-full ${fill ? 'flex-1' : ''}`}
        style={fill ? undefined : aspect ? { aspectRatio: aspect, height: 'auto' } : { height }}
      >
        <path
          d={`M0 ${baseline} H400`}
          style={{ stroke: 'var(--color-line)' }}
          strokeWidth={1}
          strokeDasharray={dashed ? '4 5' : undefined}
          vectorEffect="non-scaling-stroke"
        />
        <path
          d={path}
          fill="none"
          style={{ stroke: color }}
          strokeWidth={2.5}
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </div>
  );
}

interface HarmonicBarsProps {
  levels: readonly number[];
  height: number;
  label: string;
  animate?: boolean;
}

/** One bar per harmonic, fundamental on the left. */
export function HarmonicBars({ levels, height, label, animate }: HarmonicBarsProps) {
  return (
    <div
      role="img"
      aria-label={label}
      className="grid grid-cols-12 items-end gap-[3px] rounded-[3px] bg-well p-1.5"
      style={{ height }}
    >
      {levels.map((v, i) => (
        <div
          key={i}
          className={`min-h-[2px] rounded-[1px] ${animate ? 'transition-[height] duration-200 ease-out' : ''}`}
          style={{
            height: `${Math.min(100, Math.round(v * 100))}%`,
            background: v > 0.004 ? 'var(--color-amber)' : '#3a3a3a',
          }}
        />
      ))}
    </div>
  );
}

interface SliderProps {
  label: string;
  value: number;
  max: number;
  readout: string;
  color: string;
  onChange: (v: number) => void;
  /** Smaller type and a shorter track, for the Synths page's four device panels. */
  compact?: boolean;
}

/** A labelled horizontal slider with a live readout, like a Live device knob. */
export function Slider({ label, value, max, readout, color, onChange, compact }: SliderProps) {
  return (
    <label className="flex min-w-0 flex-col gap-0.5">
      <span
        className={`flex justify-between font-mono whitespace-nowrap ${compact ? 'gap-1.5 text-[10.5px] max-[1399px]:text-[10px]' : 'gap-2 text-[12px]'}`}
      >
        <span className={compact ? 'text-faint' : 'text-dim'}>{label}</span>
        <span className={compact ? 'font-semibold text-ink tabular-nums' : 'font-bold'}>
          {readout}
        </span>
      </span>
      <input
        type="range"
        min={0}
        max={max}
        step={1}
        value={value}
        aria-valuetext={readout}
        onChange={(e) => onChange(Number(e.target.value))}
        className={`knob m-0 ${compact ? 'h-6 max-[759px]:h-[30px]' : 'h-[30px]'}`}
        style={{ '--fader': color } as CSSProperties}
      />
    </label>
  );
}

/** Options that share a row and stretch to fill it, like Live's chooser buttons. */
export const OPTION_ROW = 'flex flex-wrap gap-[3px] [&>button]:flex-[1_1_auto]';
