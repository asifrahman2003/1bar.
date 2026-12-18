/**
 * @file src/components/reference/SpectrumChart.tsx
 * @author Asifur Rahman
 * @description The average spectrum of each loaded track, drawn like Live's Spectrum device: a
 * fixed-shape display with a log frequency axis from 20 Hz to 20 kHz and a dB axis, shaded lightly
 * with the Synths page frequency-map bands. Exports SpectrumChart, with an option to line the
 * curves up by loudness, and BandLevels, each band's total level as a meter per track.
 */
'use client';

import { FREQ_BANDS, FREQ_TICKS } from '@/content/synths';
import { SLOTS, SPECTRUM_COPY, type SlotId } from '@/content/reference';
import { logPosition } from '@/theory/synth';
import { Button, Panel } from '@/components/v3';
import { hzLabel, signed } from './format';
import { useReference } from './store';

/** dB shown from the top (0) to the bottom of the graph. */
const RANGE = 60;
const W = 1000;
const H = 240;
const GRID = [0, -12, -24, -36, -48, -60];
/** Axis labels dropped on narrow screens so the rest stay readable. */
const MOBILE_HIDDEN = new Set([50, 200, 500, 2000, 5000, 20000]);
/** Frequencies whose grid line is drawn stronger, like the decade lines on Live's Spectrum. */
const DECADES = new Set([100, 1000, 10000]);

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
export function SpectrumChart({ grow }: { grow?: boolean }) {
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
      // The range is on the axis too; on phones the title and the button need the room.
      meta={<span className="max-sm:hidden">20 Hz – 20 kHz</span>}
      grow={grow}
      // With the band levels below it, the chart keeps its full height and the levels scroll.
      className={grow ? undefined : 'flex-none'}
      scroll={Boolean(grow)}
      actions={
        both ? (
          <Button size="sm" pressed={match} onClick={() => setMatch(!match)}>
            {SPECTRUM_COPY.match}
          </Button>
        ) : undefined
      }
    >
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <ul aria-label="Tracks" className="flex flex-wrap gap-x-5 gap-y-1">
          {curves.map((c) => (
            <li
              key={c.id}
              className="flex items-center gap-2 text-[13.5px] whitespace-nowrap text-ink"
            >
              <span
                aria-hidden="true"
                className="h-[3px] w-5 rounded-full"
                style={{ background: SLOTS[c.id].color }}
              />
              {SLOTS[c.id].name}
            </li>
          ))}
        </ul>
      </div>

      {/* Like Live's Spectrum device: a fixed-shape display, log frequency across, dB down. */}
      <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-2 gap-y-1.5">
        <span
          aria-hidden="true"
          className="col-span-2 w-7 text-right font-mono text-[11px] leading-none text-faint"
        >
          dB
        </span>
        <div
          aria-hidden="true"
          className="relative w-7 font-mono text-[11px] leading-none text-faint tabular-nums"
        >
          {GRID.map((g, i) => (
            <span
              key={g}
              className="absolute right-0"
              style={{
                top: `${(-g / RANGE) * 100}%`,
                transform:
                  i === 0
                    ? 'none'
                    : i === GRID.length - 1
                      ? 'translateY(-100%)'
                      : 'translateY(-50%)',
              }}
            >
              {g === 0 ? '0' : `−${-g}`}
            </span>
          ))}
        </div>
        <div className="relative aspect-[8/5] max-h-[360px] w-full overflow-hidden rounded-[3px] border border-line bg-well sm:aspect-[5/2]">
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
                opacity={0.05}
              />
            ))}
            {FREQ_TICKS.slice(1, -1).map((t) => (
              <line
                key={t.hz}
                x1={x(t.hz)}
                x2={x(t.hz)}
                y1={0}
                y2={H}
                stroke={DECADES.has(t.hz) ? 'var(--color-line-strong)' : 'var(--color-line)'}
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
                opacity={0.06}
              />
            ))}
            {curves.map((c) => (
              <path
                key={c.id}
                d={path(c)}
                fill="none"
                stroke={SLOTS[c.id].color}
                strokeWidth={1.75}
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
            ))}
          </svg>
        </div>
        <div
          aria-hidden="true"
          className="col-start-2 relative h-4 font-mono text-[11px] leading-4 text-faint tabular-nums"
        >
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

      <p className="text-[13px] text-pretty text-faint">
        {SPECTRUM_COPY.note} {both ? SPECTRUM_COPY.matchHint : null}
      </p>
    </Panel>
  );
}

/** dB shown across a band meter, from the loudest band (full) down. */
const BAND_RANGE = 36;

/** Each frequency-map band's total level for every loaded track, as meters like a mixer's. */
export function BandLevels() {
  const ref = useReference((s) => s.slots.reference.result);
  const bounce = useReference((s) => s.slots.bounce.result);
  const tracks = [
    ref ? { id: 'reference' as const, bands: ref.bands } : null,
    bounce ? { id: 'bounce' as const, bands: bounce.bands } : null,
  ]
    .filter((v) => v !== null)
    .map((t) => {
      const top = Math.max(...t.bands);
      return { id: t.id, levels: t.bands.map((b) => b - top) };
    });
  if (!tracks.length) return null;

  const label = `${SPECTRUM_COPY.bandsTitle}, ${SPECTRUM_COPY.bandsMeta}. ${FREQ_BANDS.map(
    (b, i) =>
      `${b.name}: ${tracks.map((t) => `${SLOTS[t.id].short} ${signed(t.levels[i] ?? -Infinity)} dB`).join(', ')}`,
  ).join('. ')}.`;

  return (
    <Panel
      title={SPECTRUM_COPY.bandsTitle}
      color="var(--color-violet)"
      meta={<span className="max-sm:hidden">{SPECTRUM_COPY.bandsMeta}</span>}
    >
      <p className="text-[13px] text-pretty text-faint">{SPECTRUM_COPY.bandsNote}</p>
      <div role="img" aria-label={label} className="flex flex-col">
        {FREQ_BANDS.map((b, i) => (
          <div
            key={b.name}
            className="grid grid-cols-[104px_minmax(0,1fr)] items-center gap-x-3 border-t border-line py-1 first:border-t-0 first:pt-0 last:pb-0 min-[520px]:grid-cols-[104px_64px_minmax(0,1fr)]"
          >
            <span className="flex items-center gap-1.5 text-[13px] font-semibold whitespace-nowrap text-ink">
              <span
                aria-hidden="true"
                className="size-2.5 flex-none rounded-[2px]"
                style={{ background: b.color }}
              />
              {b.name}
            </span>
            <span className="font-mono text-[11px] text-faint max-[519px]:hidden">{b.range}</span>
            <span className="flex flex-col gap-0.5">
              {tracks.map((t) => {
                const d = t.levels[i] ?? -Infinity;
                const fill = Number.isFinite(d)
                  ? Math.max(0, Math.min(1, (BAND_RANGE + d) / BAND_RANGE))
                  : 0;
                return (
                  <span
                    key={t.id}
                    className="grid grid-cols-[minmax(0,1fr)_44px] items-center gap-2"
                  >
                    <span className="h-1.5 overflow-hidden rounded-[2px] bg-well">
                      <span
                        className="block h-full origin-left rounded-[2px]"
                        style={{ transform: `scaleX(${fill})`, background: SLOTS[t.id].color }}
                      />
                    </span>
                    <span className="text-right font-mono text-[11px] leading-[14px] text-dim tabular-nums">
                      {signed(d)}
                    </span>
                  </span>
                );
              })}
            </span>
          </div>
        ))}
      </div>
    </Panel>
  );
}
