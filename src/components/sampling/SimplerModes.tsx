/**
 * @file src/components/sampling/SimplerModes.tsx
 * @author Asifur Rahman
 * @description Simpler's three playback modes as tiles, in one full row (or stacked on a phone),
 * each with a small sample display drawn like Simpler's own: the whole sample in Classic, a fade
 * out in 1-Shot, slice markers in Slice. A panel body: the page's Panel gives it its title.
 * Exports SimplerModes.
 */

import { TileGrid } from '@/components/v3/TileGrid';
import { SIMPLER_MODES } from '@/content/sampling';

/** Columns in the drawn waveform, and the 16ths where its drum hits land. */
const COLUMNS = 96;
const HITS = [0, 12, 24, 30, 36, 48, 60, 72, 78, 84];
const VIEW_H = 40;

/**
 * A made-up drum loop's waveform: a peak at each hit that dies away, with a little texture so it
 * reads as audio. Fixed numbers, so the server and the browser draw the same thing.
 */
const LEVELS = Array.from({ length: COLUMNS }, (_, i) => {
  const since = Math.min(...HITS.map((h) => (i >= h ? i - h : Infinity)));
  const texture = 0.82 + 0.18 * Math.abs(Math.sin(i * 12.9898));
  return Math.max(0.06, Math.exp(-since / 3.2) * texture);
});

/** The waveform as mirrored bars around the centre line, scaled by `gain` at each column. */
function wavePath(gain: (i: number) => number): string {
  const mid = VIEW_H / 2;
  return LEVELS.map((l, i) => {
    const h = Math.max(0.6, l * gain(i) * (mid - 2));
    return `M${i + 0.5} ${(mid - h).toFixed(2)}V${(mid + h).toFixed(2)}`;
  }).join('');
}

/** Where Slice mode would cut this loop: at its main hits. */
const SLICES = [0, 12, 24, 36, 48, 60, 72, 84];

/**
 * A small sample display for each mode. Classic: the sample between its start and end markers.
 * 1-Shot: the same sample under a fade-out line. Slice: a marker at each slice.
 */
function SampleDisplay({ mode }: { mode: string }) {
  const fade = mode === '1-Shot';
  const gain = fade ? (i: number) => 1 - (i / COLUMNS) * 0.85 : () => 1;
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${COLUMNS} ${VIEW_H}`}
      preserveAspectRatio="none"
      className="block h-14 w-full rounded-[3px] border border-line bg-lcd"
    >
      <line
        x1={0}
        x2={COLUMNS}
        y1={VIEW_H / 2}
        y2={VIEW_H / 2}
        stroke="var(--color-line-strong)"
        strokeWidth={1}
        vectorEffect="non-scaling-stroke"
      />
      <path
        d={wavePath(gain)}
        stroke="var(--color-yellow)"
        strokeWidth={0.75}
        strokeOpacity={0.85}
      />
      {mode === 'Slice'
        ? SLICES.map((s) => (
            <g key={s}>
              <line
                x1={s + 0.3}
                x2={s + 0.3}
                y1={0}
                y2={VIEW_H}
                stroke="var(--color-ink)"
                strokeOpacity={0.7}
                strokeWidth={1}
                vectorEffect="non-scaling-stroke"
              />
              <rect x={s} y={0} width={2.2} height={4} fill="var(--color-ink)" fillOpacity={0.8} />
            </g>
          ))
        : null}
      {fade ? (
        <line
          x1={0}
          x2={COLUMNS}
          y1={2}
          y2={VIEW_H / 2 - 1}
          stroke="var(--color-amber)"
          strokeWidth={1.5}
          vectorEffect="non-scaling-stroke"
        />
      ) : null}
      {mode === 'Classic'
        ? [0.3, COLUMNS - 0.3].map((x) => (
            <line
              key={x}
              x1={x}
              x2={x}
              y1={0}
              y2={VIEW_H}
              stroke="var(--color-amber)"
              strokeWidth={2}
              vectorEffect="non-scaling-stroke"
            />
          ))
        : null}
    </svg>
  );
}

/** Simpler's three playback modes, side by side like the mode switch in Live. */
export function SimplerModes() {
  return (
    <TileGrid as="ul" label="Simpler modes" count={SIMPLER_MODES.length} max={3} minTile={200}>
      {SIMPLER_MODES.map((m) => (
        <li
          key={m.name}
          className="flex min-w-0 flex-col gap-2 rounded border border-line bg-inset/60 px-3.5 py-3"
        >
          <span className="font-mono text-[15px] font-semibold whitespace-nowrap text-amber-text">
            {m.name}
          </span>
          <SampleDisplay mode={m.name} />
          <span className="text-[13.5px] leading-relaxed text-pretty text-dim">{m.body}</span>
        </li>
      ))}
    </TileGrid>
  );
}
