/**
 * @file src/components/reference/SpectrumChart.tsx
 * @author Asifur Rahman
 * @description The average spectrum of each loaded track on a log frequency axis, over the same
 * bands as the Synths page frequency map. Exports SpectrumChart, with an option to line the curves
 * up by loudness.
 */
'use client';

import { FREQ_BANDS, FREQ_TICKS } from '@/content/synths';
import { SLOTS, SPECTRUM_COPY, type SlotId } from '@/content/reference';
import { logPosition } from '@/theory/synth';
import { OptionButton } from '@/components/ui/OptionButton';
import { Panel } from '@/components/ui/Panel';
import { hzLabel } from './format';
import { useReference } from './store';

/** dB shown from the top (0) to the bottom of the graph. */
const RANGE = 60;
const W = 1000;
const H = 240;
const GRID = [0, -12, -24, -36, -48, -60];
/** Axis labels dropped on narrow screens so the rest stay readable. */
const MOBILE_HIDDEN = new Set([50, 200, 500, 2000, 5000, 20000]);

interface Curve {
  id: SlotId;
  freqs: readonly number[];
  db: number[];
}

const x = (f: number) => logPosition(f) * W;
const y = (db: number) => Math.min(H, Math.max(0, (-db / RANGE) * H));

function path(c: Curve): string {
  return c.freqs
    .map((f, i) => `${i ? 'L' : 'M'}${x(f).toFixed(1)} ${y(c.db[i]!).toFixed(1)}`)
    .join(' ');
}

/** A short spoken summary of a curve: where it peaks and how far down 10 kHz is. */
function describe(c: Curve): string {
  let peak = 0;
  c.db.forEach((d, i) => {
    if (d > c.db[peak]!) peak = i;
  });
  const i10k = c.freqs.findIndex((f) => f >= 10000);
  const at10k = c.db[i10k] ?? -RANGE;
  return `${SLOTS[c.id].short}: loudest around ${hzLabel(c.freqs[peak] ?? 0)}, ${Math.round(-at10k)} dB down at 10 kHz`;
}

const pct = (f: number) => `${(logPosition(f) * 100).toFixed(2)}%`;

/** Average spectra of the loaded tracks over the frequency map's bands. */
export function SpectrumChart() {
  const ref = useReference((s) => s.slots.reference.result);
  const bounce = useReference((s) => s.slots.bounce.result);
  const match = useReference((s) => s.matchLoudness);
  const setMatch = useReference((s) => s.setMatchLoudness);
  const both = Boolean(ref && bounce);
  const matched = both && match;

  const raw = [
    ref ? { id: 'reference' as const, r: ref } : null,
    bounce ? { id: 'bounce' as const, r: bounce } : null,
  ].filter((v) => v !== null);

  // Each curve to its own 0 dB peak, or (matched) both shifted by their LUFS, then to a shared peak.
  const shifted = raw.map(({ id, r }) => {
    const lufs = Number.isFinite(r.loudness.integrated) ? r.loudness.integrated : 0;
    const off = matched ? -lufs : -Math.max(...r.spectrum.db);
    return { id, freqs: r.spectrum.freqs, db: r.spectrum.db.map((d) => d + off) };
  });
  const top = matched ? Math.max(...shifted.flatMap((c) => c.db)) : 0;
  const curves: Curve[] = shifted.map((c) => ({ ...c, db: c.db.map((d) => d - top) }));

  const label = `Average spectrum, 20 Hz to 20 kHz${matched ? ', matched for loudness' : ''}. ${curves.map(describe).join('. ')}.`;

  return (
    <Panel
      title={SPECTRUM_COPY.title}
      color="var(--color-violet)"
      meta="20 Hz – 20 kHz"
      bodyClassName="flex flex-col gap-4 p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <ul aria-label="Tracks" className="flex flex-wrap gap-x-5 gap-y-1">
          {curves.map((c) => (
            <li key={c.id} className="flex items-center gap-2 text-[14px]">
              <span
                aria-hidden="true"
                className="h-[3px] w-5 rounded-full"
                style={{ background: SLOTS[c.id].color }}
              />
              {SLOTS[c.id].name}
            </li>
          ))}
        </ul>
        {both ? (
          <div className="ml-auto flex items-center gap-2">
            <OptionButton on={match} onClick={() => setMatch(!match)}>
              {SPECTRUM_COPY.match}
            </OptionButton>
          </div>
        ) : null}
      </div>

      <ul aria-label="Frequency bands" className="flex flex-wrap gap-x-4 gap-y-1.5">
        {FREQ_BANDS.map((b) => (
          <li key={b.name} className="flex items-center gap-1.5 whitespace-nowrap">
            <span
              aria-hidden="true"
              className="size-2.5 flex-none rounded-[2px]"
              style={{ background: b.color }}
            />
            <span className="text-[13px] font-semibold">{b.name}</span>
            <span className="font-mono text-[11px] text-dim">{b.range}</span>
          </li>
        ))}
      </ul>

      <div className="flex gap-2">
        <div
          aria-hidden="true"
          className="relative w-8 flex-none font-mono text-[11px] text-dim sm:w-10"
        >
          {GRID.map((g) => (
            <span
              key={g}
              className="absolute right-0 -translate-y-1/2"
              style={{ top: `${(-g / RANGE) * 100}%` }}
            >
              {g === 0 ? '0' : `−${-g}`}
            </span>
          ))}
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <div className="relative h-[200px] overflow-hidden rounded-[3px] border border-line bg-well sm:h-[260px]">
            <svg
              role="img"
              aria-label={label}
              viewBox={`0 0 ${W} ${H}`}
              preserveAspectRatio="none"
              className="absolute inset-0 size-full"
            >
              {FREQ_BANDS.map((b) => (
                <rect
                  key={b.name}
                  x={x(b.lo)}
                  y={0}
                  width={x(b.hi) - x(b.lo)}
                  height={H}
                  style={{ fill: b.color }}
                  opacity={0.1}
                />
              ))}
              {FREQ_BANDS.slice(1).map((b) => (
                <line
                  key={b.name}
                  x1={x(b.lo)}
                  x2={x(b.lo)}
                  y1={0}
                  y2={H}
                  stroke="var(--color-line)"
                  vectorEffect="non-scaling-stroke"
                />
              ))}
              {GRID.slice(1, -1).map((g) => (
                <line
                  key={g}
                  x1={0}
                  x2={W}
                  y1={y(g)}
                  y2={y(g)}
                  stroke="var(--color-line)"
                  strokeDasharray="4 4"
                  vectorEffect="non-scaling-stroke"
                />
              ))}
              {curves.map((c) => (
                <path
                  key={`${c.id}-fill`}
                  d={`${path(c)} L${W} ${H} L0 ${H} Z`}
                  fill={SLOTS[c.id].color}
                  opacity={0.07}
                />
              ))}
              {curves.map((c) => (
                <path
                  key={c.id}
                  d={path(c)}
                  fill="none"
                  stroke={SLOTS[c.id].color}
                  strokeWidth={2}
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                />
              ))}
            </svg>
          </div>
          <div aria-hidden="true" className="relative h-4 font-mono text-[11px] text-dim">
            {FREQ_TICKS.map((t, i) => (
              <span
                key={t.hz}
                className={`absolute top-0 ${MOBILE_HIDDEN.has(t.hz) ? 'max-sm:hidden' : ''}`}
                style={{
                  left: pct(t.hz),
                  transform:
                    i === 0
                      ? 'none'
                      : i === FREQ_TICKS.length - 1
                        ? 'translateX(-100%)'
                        : 'translateX(-50%)',
                }}
              >
                {t.label}
              </span>
            ))}
          </div>
        </div>
      </div>

      <p className="text-[14px] text-dim">
        {SPECTRUM_COPY.note} {both ? SPECTRUM_COPY.matchHint : null}
      </p>
    </Panel>
  );
}
