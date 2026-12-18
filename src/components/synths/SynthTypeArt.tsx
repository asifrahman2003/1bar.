/**
 * @file src/components/synths/SynthTypeArt.tsx
 * @author Asifur Rahman
 * @description One small drawing per kind of synthesis, for the "Five kinds of synth" table.
 * Exports SynthTypeArt.
 *
 * Each shows the idea in the row's "How it works" text, so they are decorative (`aria-hidden`): the
 * words beside them say the same thing.
 */

import type { ReactNode } from 'react';
import { wavePoints, type Wave } from '@/theory/synth';

const TAU = Math.PI * 2;
const STROKE = {
  fill: 'none',
  strokeWidth: 2,
  strokeLinejoin: 'round',
  strokeLinecap: 'round',
} as const;

/** y = cy - amp·f(t) across `w` from `x`. */
function curve(
  x: number,
  w: number,
  cy: number,
  amp: number,
  f: (t: number) => number,
  steps = 96,
) {
  const out: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    out.push(`${i ? 'L' : 'M'}${(x + t * w).toFixed(1)} ${(cy - amp * f(t)).toFixed(1)}`);
  }
  return out.join(' ');
}

/** Two cycles of a basic waveform, from its exact corners, fitted into a box. */
function shape(wave: Wave, x: number, w: number, cy: number, amp: number): string {
  return wavePoints(wave)
    .map(
      ([px, py], i) =>
        `${i ? 'L' : 'M'}${(x + (px / 400) * w).toFixed(1)} ${(cy + ((py - 60) / 46) * amp).toFixed(1)}`,
    )
    .join(' ');
}

const Arrow = ({ x, y = 32 }: { x: number; y?: number }) => (
  <path
    d={`M${x} ${y} H${x + 14} M${x + 9} ${y - 4} L${x + 14} ${y} L${x + 9} ${y + 4}`}
    stroke="var(--color-dim)"
    {...STROKE}
    strokeWidth={1.5}
  />
);

/** A bright saw, a low-pass filter, and the rounder wave that comes out. */
const subtractive = (
  <>
    <path d={shape('sawtooth', 6, 52, 32, 16)} stroke="var(--color-amber)" {...STROKE} />
    <Arrow x={62} />
    <path d="M82 24 H96 Q102 24 104 30 L110 44" stroke="var(--color-green)" {...STROKE} />
    <Arrow x={114} />
    <path
      d={curve(134, 40, 32, 13, (t) => Math.sin(TAU * 2 * t) + 0.3 * Math.sin(TAU * 4 * t))}
      stroke="var(--color-amber)"
      {...STROKE}
    />
  </>
);

/** Three simple waves, one harmonic each, adding up to a richer one. */
const ADD = [
  { cycles: 1, amp: 1, color: 'var(--color-pink)' },
  { cycles: 2, amp: 0.5, color: 'var(--color-blue)' },
  { cycles: 3, amp: 0.33, color: 'var(--color-green)' },
] as const;
const additive = (
  <>
    {ADD.map((h, i) => (
      <path
        key={h.cycles}
        d={curve(6, 50, 13 + i * 19, 7 * h.amp + 1.5, (t) => Math.sin(TAU * h.cycles * t))}
        stroke={h.color}
        {...STROKE}
        strokeWidth={1.75}
      />
    ))}
    <Arrow x={64} />
    <path
      d={curve(
        88,
        86,
        32,
        11,
        (t) => ADD.reduce((sum, h) => sum + h.amp * Math.sin(TAU * h.cycles * 2 * t), 0),
        160,
      )}
      stroke="var(--color-pink)"
      {...STROKE}
    />
  </>
);

/** A slow oscillator bending the pitch of a fast one: the wave bunches up and stretches out. */
const fm = (
  <>
    <path
      d={curve(6, 50, 18, 8, (t) => Math.sin(TAU * t))}
      stroke="var(--color-violet)"
      {...STROKE}
    />
    <path
      d={curve(6, 50, 46, 8, (t) => Math.sin(TAU * 4 * t))}
      stroke="var(--color-faint)"
      {...STROKE}
    />
    <path
      d="M31 28 V36 M27.5 32.5 L31 36.5 L34.5 32.5"
      stroke="var(--color-violet)"
      {...STROKE}
      strokeWidth={1.5}
    />
    <Arrow x={64} />
    <path
      d={curve(88, 86, 32, 14, (t) => Math.sin(TAU * 7 * t + 3 * Math.sin(TAU * t)), 240)}
      stroke="var(--color-violet)"
      {...STROKE}
    />
  </>
);

/** A row of stored shapes, with a position that slides along them. */
const TABLE: readonly Wave[] = ['sine', 'triangle', 'sawtooth', 'square'];
const wavetable = (
  <>
    {TABLE.map((w, i) => (
      <g key={w}>
        <rect
          x={6 + i * 43}
          y={8}
          width={39}
          height={34}
          rx="2"
          fill="var(--color-well)"
          stroke={i === 1 ? 'var(--color-blue)' : 'var(--color-line)'}
          strokeWidth={i === 1 ? 1.5 : 1}
        />
        <path
          d={shape(w, 10 + i * 43, 31, 25, 10)}
          stroke={i === 1 ? 'var(--color-blue)' : 'var(--color-faint)'}
          {...STROKE}
          strokeWidth={1.75}
        />
      </g>
    ))}
    <path d="M6 54 H174" stroke="var(--color-line)" strokeWidth="2" strokeLinecap="round" />
    <circle cx={68} cy={54} r={5} fill="var(--color-blue)" />
    <path
      d="M80 54 H102 M97 50 L102 54 L97 58"
      stroke="var(--color-blue)"
      {...STROKE}
      strokeWidth={1.5}
    />
  </>
);

/** A recording, played from the keys. */
const BARS = Array.from({ length: 20 }, (_, i) => {
  const t = i / 20;
  const level = Math.max(Math.exp(-t / 0.18), t >= 0.5 ? Math.exp(-(t - 0.5) / 0.14) : 0, 0.08);
  return level * (0.65 + 0.35 * Math.abs(Math.sin(i * 12.9898)));
});
const sampling = (
  <>
    <rect x={6} y={10} width={82} height={44} rx="2" fill="var(--color-well)" />
    {BARS.map((level, i) => (
      <path
        key={i}
        d={`M${10 + i * 3.9} ${32 - level * 18} V${32 + level * 18}`}
        stroke="var(--color-green)"
        strokeWidth="2"
        strokeLinecap="round"
      />
    ))}
    <Arrow x={93} />
    {Array.from({ length: 5 }, (_, i) => (
      <rect
        key={i}
        x={114 + i * 12}
        y={14}
        width={12}
        height={36}
        rx="1.5"
        fill={i === 2 ? 'var(--color-green)' : 'var(--color-ink)'}
        stroke="var(--color-bg)"
        strokeWidth="1.5"
      />
    ))}
    {[0, 1, 3].map((i) => (
      <rect
        key={i}
        x={122 + i * 12}
        y={14}
        width={8}
        height={21}
        rx="1.5"
        fill="var(--color-well)"
      />
    ))}
  </>
);

const ART: Readonly<Record<string, ReactNode>> = {
  Subtractive: subtractive,
  Additive: additive,
  FM: fm,
  Wavetable: wavetable,
  Sampling: sampling,
};

/** The drawing for one kind of synthesis, or nothing for a kind it does not know. */
export function SynthTypeArt({
  type,
  className = 'w-full max-w-[200px]',
}: {
  type: string;
  /** Sizes the drawing; it keeps its 180 × 64 shape. */
  className?: string;
}) {
  const art = ART[type];
  if (!art) return null;
  return (
    <svg
      viewBox="0 0 180 64"
      aria-hidden="true"
      data-synth-art={type}
      className={`h-auto ${className}`}
    >
      {art}
    </svg>
  );
}
