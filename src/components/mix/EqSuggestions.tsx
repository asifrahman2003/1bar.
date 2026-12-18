/**
 * @file src/components/mix/EqSuggestions.tsx
 * @author Asifur Rahman
 * @description Suggested EQ curves on the Mix page: the track list (browser column) and the panel
 * with a sketched curve and the moves that make it. Exports EqTrackList and EqPanel.
 */
'use client';

import { List, ListRow, Panel } from '@/components/v3';
import { EQ_AXIS, EQ_INTRO, EQ_TRACKS, MIX_COPY, type EqMove } from '@/content/mix';
import { EQ_VIEW, eqCurvePath } from './eqCurve';
import styles from './mix.module.css';

/** "High-pass at 30 Hz", "roll off above 6 kHz": one band, for the chart's text alternative. */
function describe(m: EqMove): string {
  const action = m.action.toLowerCase();
  return m.range.startsWith('Above ')
    ? `${action} above ${m.range.slice(6)}`
    : `${action} at ${m.range}`;
}

/** Where a frequency sits across the chart: 20 Hz at 0, 20 kHz at the right edge, on a log axis. */
const xAt = (f: number) => (Math.log10(f / 20) / 3) * EQ_VIEW.width;

/**
 * The display's grid, like EQ Eight's: a line at every 10, 100 and 1000 step from 30 Hz to 10 kHz,
 * brighter at 100 Hz, 1 kHz and 10 kHz, and lines at +6 and −6 dB around the dashed 0 dB line.
 */
const GRID_HZ = [10, 100, 1000, 10000]
  .flatMap((d) => [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => n * d))
  .filter((f) => f > 20 && f <= 10000);
const MAJOR_HZ = new Set([100, 1000, 10000]);
const DB_LINES = [30, 90];

/** The tracks to pick from, as a browser list. */
export function EqTrackList({ index, onPick }: { index: number; onPick: (index: number) => void }) {
  return (
    <Panel title={MIX_COPY.tracksTitle} meta={`${EQ_TRACKS.length} tracks`} grow>
      <List label={MIX_COPY.tracksLabel}>
        {EQ_TRACKS.map((t, i) => (
          <ListRow
            key={t.name}
            selected={i === index}
            onSelect={() => onPick(i)}
            title={
              <span className="flex items-center gap-2 whitespace-nowrap">
                <span
                  aria-hidden="true"
                  className="h-2.5 w-2.5 flex-none rounded-[2px]"
                  style={{ background: t.color }}
                />
                {t.name}
              </span>
            }
            trailing={`${t.moves.length} moves`}
          >
            {/* A small sketch of the curve, so the list reads like presets in Live's browser. */}
            <svg
              aria-hidden="true"
              viewBox={`0 0 ${EQ_VIEW.width} ${EQ_VIEW.height}`}
              preserveAspectRatio="none"
              className="block h-5 w-full"
            >
              <path
                d={eqCurvePath(t.bands)}
                fill="none"
                stroke={i === index ? t.color : 'var(--color-faint)'}
                strokeWidth={1.5}
                vectorEffect="non-scaling-stroke"
              />
            </svg>
          </ListRow>
        ))}
      </List>
    </Panel>
  );
}

/** The suggested EQ curve for one track and the moves that make it. */
export function EqPanel({ index }: { index: number }) {
  const t = EQ_TRACKS[index] ?? EQ_TRACKS[0]!;
  const label = `Suggested EQ curve for ${t.name}, from 20 hertz to 20 kilohertz: ${t.moves
    .map(describe)
    .join(', ')}.`;

  return (
    <Panel title={`EQ: ${t.name}`} color={t.color} meta={MIX_COPY.eqMeta} grow>
      <p className="text-[13.5px] leading-relaxed text-pretty text-dim">{EQ_INTRO.intro}</p>
      {/* A fixed-shape display like EQ Eight's, not stretched to the panel's height. */}
      <div className="flex flex-none flex-col gap-1.5">
        <div className="aspect-[2/1] max-h-[300px] w-full rounded border border-line bg-lcd p-2 shadow-[inset_0_1px_2px_rgb(0_0_0/0.5)] sm:aspect-[5/2]">
          <svg
            role="img"
            aria-label={label}
            viewBox={`0 0 ${EQ_VIEW.width} ${EQ_VIEW.height}`}
            preserveAspectRatio="none"
            className="block size-full"
          >
            {GRID_HZ.map((f) => (
              <path
                key={f}
                d={`M${xAt(f).toFixed(1)} 0 V${EQ_VIEW.height}`}
                stroke={MAJOR_HZ.has(f) ? 'var(--color-line-strong)' : 'var(--color-line)'}
                strokeOpacity={MAJOR_HZ.has(f) ? 1 : 0.6}
                strokeWidth={1}
                vectorEffect="non-scaling-stroke"
              />
            ))}
            {DB_LINES.map((y) => (
              <path
                key={y}
                d={`M0 ${y} H${EQ_VIEW.width}`}
                stroke="var(--color-line)"
                strokeWidth={1}
                vectorEffect="non-scaling-stroke"
              />
            ))}
            <path
              d={`M0 ${EQ_VIEW.height / 2} H${EQ_VIEW.width}`}
              stroke="var(--color-line-strong)"
              strokeWidth={1}
              strokeDasharray="4 5"
              vectorEffect="non-scaling-stroke"
            />
            <path
              key={t.name}
              d={eqCurvePath(t.bands)}
              fill="none"
              stroke={t.color}
              strokeWidth={2.5}
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
              className={styles.curve}
            />
          </svg>
        </div>
        {/* px-2 matches the display's padding, so 20 Hz and 20 k sit under the chart's edges. */}
        <div
          aria-hidden="true"
          className="flex justify-between px-2 font-mono text-[11px] text-faint"
        >
          {EQ_AXIS.map((a) => (
            <span key={a}>{a}</span>
          ))}
        </div>
      </div>

      <ol className="flex flex-none flex-col">
        {t.moves.map((mv) => (
          <li
            key={mv.range}
            className="grid grid-cols-[minmax(0,9.5rem)_minmax(0,1fr)] gap-3 border-t border-line py-2 text-[13.5px] leading-relaxed max-[520px]:grid-cols-1 max-[520px]:gap-0.5"
          >
            <span className="font-mono font-semibold whitespace-nowrap text-ink">{mv.range}</span>
            <span className="text-pretty">
              <strong className="font-semibold text-ink">{mv.action}</strong>{' '}
              <span className="text-dim">{mv.text}</span>
            </span>
          </li>
        ))}
      </ol>
      <p className="flex-none text-[12.5px] leading-relaxed text-faint">{EQ_INTRO.footnote}</p>
    </Panel>
  );
}
