/**
 * @file src/components/notes/FilterExplorer.tsx
 * @author Asifur Rahman
 * @description The filter explorer in "Synth words": a low cut or a high cut you can move, with its
 * real response curve (the textbook 12 dB per octave filter in `theory/synthWords.ts`) on a log
 * axis from 20 Hz to 20 kHz, a line of plain words for the setting, and a sound through the same
 * filter.
 *
 * The graph is redrawn only when a control changes; nothing here runs per frame.
 */

'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import {
  filterDemoPlaying,
  setFilterDemo,
  stopFilterDemo,
  subscribeFilterDemo,
  toggleFilterDemo,
  type FilterDemoSettings,
} from '@/audio/filterDemo';
import { Slider } from '@/components/synths/parts';
import { HEAR_BUTTON } from '@/components/synths/WaveCards';
import { OptionButton } from '@/components/ui/OptionButton';
import { FILTER_STARTS } from '@/content/synthWords';
import {
  CUTOFF_STEPS,
  CUT_NAMES,
  cutFilterDb,
  cutFilterPeakDb,
  cutFilterSpoken,
  cutFilterSummary,
  cutoffToSlider,
  hzText,
  resonanceQDb,
  resonanceWord,
  sliderToCutoff,
  type CutFilter,
  type CutKind,
} from '@/theory/synthWords';
import { logHz } from './figureKit';

/** The SVG's own units. It is stretched to its box, so only the proportions matter. */
const VB = { w: 1000, h: 400 } as const;
/** The dB axis: +24 at the top, −48 at the bottom. */
const TOP_DB = 24;
const BOTTOM_DB = -48;
const fracOf = (db: number) => (TOP_DB - db) / (TOP_DB - BOTTOM_DB);
const xOf = (hz: number) => logHz(hz) * VB.w;
const pct = (hz: number) => `${(logHz(hz) * 100).toFixed(2)}%`;
// 241 points spaced evenly on the log axis from 20 Hz to 20 kHz.
const POINTS = Array.from({ length: 241 }, (_, i) => 20 * Math.pow(1000, i / 240));

const MINOR_HZ = [
  30, 40, 50, 60, 70, 80, 90, 200, 300, 400, 500, 600, 700, 800, 900, 2000, 3000, 4000, 5000, 6000,
  7000, 8000, 9000,
];
const MAJOR_HZ = [100, 1000, 10000];
const HZ_TICKS: readonly (readonly [hz: number, text: string])[] = [
  [20, '20'],
  [100, '100'],
  [1000, '1k'],
  [10000, '10k'],
  [20000, '20k'],
];
const DB_TICKS = [12, 0, -12, -24, -36] as const;

/** Four broad parts of the spectrum, as "EQ in depth" divides it. */
const BANDS = [
  { name: 'Sub', from: 20, to: 60, color: 'var(--color-violet)' },
  { name: 'Bass', from: 60, to: 250, color: 'var(--color-blue)' },
  { name: 'Mids', from: 250, to: 4000, color: 'var(--color-green)' },
  { name: 'Highs', from: 4000, to: 20000, color: 'var(--color-amber)' },
] as const;

// Strokes keep their pixel width even though the SVG is stretched to its box.
const thin = { vectorEffect: 'non-scaling-stroke' } as const;

function curvePath(filter: CutFilter): string {
  return POINTS.map((f, i) => {
    const y = Math.max(-0.05, Math.min(1.05, fracOf(cutFilterDb(filter, f)))) * VB.h;
    return `${i ? 'L' : 'M'}${xOf(f).toFixed(1)} ${y.toFixed(1)}`;
  }).join(' ');
}

const toDemo = (f: CutFilter): FilterDemoSettings => ({
  type: CUT_NAMES[f.kind].shape,
  hz: f.hz,
  qDb: resonanceQDb(f.resonance),
});

const KINDS: readonly CutKind[] = ['lowcut', 'highcut'];
// Server snapshot for useSyncExternalStore: nothing is playing while the page renders.
const notPlaying = () => false;

/**
 * The explorer itself. A client component: the filter type, cutoff and resonance live in state,
 * and the same settings drive the demo sound in `audio/filterDemo.ts`.
 */
export function FilterExplorer() {
  const [kind, setKind] = useState<CutKind>('highcut');
  // `cut` is the slider position, not hertz: the slider moves the cutoff on a log scale.
  const [cut, setCut] = useState(() => cutoffToSlider(1000));
  const [resonance, setResonance] = useState(0);
  const playing = useSyncExternalStore(subscribeFilterDemo, filterDemoPlaying, notPlaying);

  const hz = sliderToCutoff(cut);
  const filter: CutFilter = { kind, hz, resonance };
  const word = resonanceWord(resonance);
  const peak = cutFilterPeakDb(filter);
  const line = curvePath(filter);
  const cutoffTop = `${Math.max(0, Math.min(1, fracOf(cutFilterDb(filter, hz)))) * 100}%`;

  // The sound follows the controls while it plays.
  useEffect(() => {
    setFilterDemo(toDemo({ kind, hz, resonance }));
  }, [kind, hz, resonance]);
  // Leaving the note stops the sound.
  useEffect(() => stopFilterDemo, []);

  return (
    <section
      aria-label="Filter explorer"
      className="@container flex flex-col gap-3.5 rounded-[4px] border border-line bg-panel p-5"
    >
      <p className="label">Filter explorer · move it and watch the curve</p>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <div role="group" aria-label="Filter type" className="flex gap-[3px]">
          {KINDS.map((k) => (
            <OptionButton key={k} on={kind === k} onClick={() => setKind(k)}>
              {CUT_NAMES[k].name}
            </OptionButton>
          ))}
        </div>
        <span className="font-mono text-[12px] text-dim">
          {CUT_NAMES[kind].name} = {CUT_NAMES[kind].alias}
        </span>
        <button
          type="button"
          aria-pressed={playing}
          aria-label={playing ? 'Stop the sound' : 'Hear it: a chord through this filter'}
          className={`${HEAR_BUTTON} ml-auto`}
          onClick={() => toggleFilterDemo(toDemo(filter))}
        >
          {playing ? 'Stop' : 'Hear it'}
        </button>
      </div>

      <div
        role="img"
        aria-label={cutFilterSpoken(filter)}
        className="grid grid-cols-[26px_minmax(0,1fr)] gap-x-1.5 gap-y-1 font-mono text-[10px] leading-none text-dim"
      >
        <span />
        {/* The four parts of the spectrum. Each one fades as the filter turns it down. */}
        <div className="relative h-[22px]">
          {BANDS.map((b) => {
            const db = cutFilterDb(filter, Math.sqrt(b.from * b.to));
            return (
              <span
                key={b.name}
                className="absolute inset-y-0 flex items-center justify-center overflow-hidden border-t-2 text-[11px] font-bold tracking-[0.06em] text-ink uppercase"
                style={{
                  left: pct(b.from),
                  width: `calc(${pct(b.to)} - ${pct(b.from)} - 2px)`,
                  borderColor: b.color,
                  background: `color-mix(in srgb, ${b.color} 16%, transparent)`,
                  opacity: Math.max(0.28, Math.min(1, 1 + db / 30)),
                }}
              >
                {b.name}
              </span>
            );
          })}
        </div>

        <div className="relative h-[180px] @[560px]:h-[230px]">
          {DB_TICKS.map((db) => (
            <span
              key={db}
              className="absolute right-0 -translate-y-1/2 whitespace-nowrap"
              style={{ top: `${fracOf(db) * 100}%` }}
            >
              {db > 0 ? `+${db}` : db < 0 ? `−${-db}` : '0 dB'}
            </span>
          ))}
        </div>
        <div className="relative h-[180px] overflow-hidden rounded-[3px] bg-well @[560px]:h-[230px]">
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
              d={`${MAJOR_HZ.map((f) => `M${xOf(f).toFixed(1)} 0 V${VB.h}`).join(' ')} ${DB_TICKS.filter(
                (db) => db !== 0,
              )
                .map((db) => `M0 ${(fracOf(db) * VB.h).toFixed(1)} H${VB.w}`)
                .join(' ')}`}
              stroke="var(--color-line)"
              {...thin}
            />
            <path
              d={`M0 ${(fracOf(0) * VB.h).toFixed(1)} H${VB.w}`}
              stroke="var(--color-faint)"
              {...thin}
            />
            {/* What gets through: the area under the curve. */}
            <path
              d={`${line} L${VB.w} ${VB.h} L0 ${VB.h} Z`}
              fill="var(--color-blue)"
              fillOpacity="0.14"
            />
            <path
              d={`M${xOf(hz).toFixed(1)} 0 V${VB.h}`}
              stroke="var(--color-amber)"
              strokeDasharray="5 4"
              {...thin}
            />
            <path
              d={line}
              fill="none"
              stroke="var(--color-blue)"
              strokeWidth="2.5"
              strokeLinejoin="round"
              {...thin}
            />
          </svg>
          <span
            className="absolute size-[11px] -translate-1/2 rounded-full border-2 border-bg bg-amber"
            style={{ left: pct(hz), top: cutoffTop }}
          />
          <span
            className="absolute bottom-1 -translate-x-1/2 rounded-[2px] bg-amber px-1 py-0.5 text-[10px] font-bold whitespace-nowrap text-bg"
            style={{ left: `clamp(30px, ${pct(hz)}, calc(100% - 30px))` }}
          >
            {hzText(hz)}
          </span>
        </div>

        <span>Hz</span>
        <span className="relative block h-3">
          {HZ_TICKS.map(([f, text], i) => (
            <span
              key={f}
              // 10k and 20k are close together: on a narrow screen, keep only 20k.
              className={`absolute top-0 ${f === 10000 ? 'hidden @[560px]:inline' : ''}`}
              style={{
                left: pct(f),
                transform:
                  i === 0
                    ? undefined
                    : i === HZ_TICKS.length - 1
                      ? 'translateX(-100%)'
                      : 'translateX(-50%)',
              }}
            >
              {text}
            </span>
          ))}
        </span>
      </div>

      <div className="grid gap-x-5 gap-y-2 @[560px]:grid-cols-2">
        <Slider
          label="Cutoff"
          value={cut}
          max={CUTOFF_STEPS}
          readout={hzText(hz)}
          color="var(--color-amber)"
          onChange={setCut}
        />
        <Slider
          label="Resonance"
          value={resonance}
          max={100}
          readout={peak >= 0.5 ? `${word} · +${Math.round(peak)} dB peak` : word}
          color="var(--color-blue)"
          onChange={setResonance}
        />
      </div>

      <p role="status" className="m-0 text-[15px] text-ink">
        {cutFilterSummary(filter)}
      </p>

      <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5">
        <span className="font-mono text-[11px] tracking-[0.1em] text-dim uppercase">
          Start from
        </span>
        {FILTER_STARTS.map((s) => (
          <button
            key={s.part}
            type="button"
            className="opt"
            aria-label={`${s.part}: ${CUT_NAMES[s.kind].name.toLowerCase()} at about ${hzText(sliderToCutoff(cutoffToSlider(s.hz)))}`}
            onClick={() => {
              setKind(s.kind);
              setCut(cutoffToSlider(s.hz));
            }}
          >
            {s.part}
          </button>
        ))}
      </div>

      <p className="m-0 text-[14px] text-dim">
        This is the textbook 12 dB per octave filter, the gentler of the two slopes on most synths.
        A real synth filter has its own character, so use the picture for the idea and your ears for
        the amount.
      </p>
    </section>
  );
}
