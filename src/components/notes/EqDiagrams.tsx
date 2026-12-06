/**
 * @file src/components/notes/EqDiagrams.tsx
 * @author Asifur Rahman
 * @description Drawings for the "EQ in depth" note. Every curve is computed from the biquad filters
 * in `src/theory/eq.ts`, so a band drawn at 300 Hz, −4 dB, Q 1.4 is what that setting does.
 *
 * The displays are HTML with a stretched SVG inside: the curves scale with the box, while the
 * axis labels and the band dots stay at the site's own text sizes at 375px and at 1440px.
 */

import type { ReactNode } from 'react';
import {
  BAND_GUIDE,
  COLLISIONS,
  DISPLAY_EXAMPLE,
  EQ_EIGHT_PARTS,
  EQ_EXAMPLES,
  EQ_EIGHT_DEFAULT,
  EQ_TYPE_CHOOSER,
  EQ_TYPE_NAMES,
  PART_GROUP_COLORS,
  PART_GROUPS,
  PART_RANGES,
  Q_DEMO,
  RESONANCE_DEMO,
  SLOPE_DEMO,
  formatDb,
  formatHz,
  shortHz,
  type EqExample,
  type ExampleBand,
} from '@/content/eq';
import {
  FLAT_Q,
  bandDb,
  bellWidthOctaves,
  eqDb,
  hasGain,
  logFrequencies,
  spectrumDb,
  type EqBand,
  type EqType,
  type SpectrumModel,
} from '@/theory/eq';
import { Caption, Figure, Name, Tiny, logHz } from './figureKit';

/* ------------------------------------------------------------------ words */

const spokenHz = (hz: number) =>
  hz >= 1000 ? `${+(hz / 1000).toFixed(2)} kilohertz` : `${hz} hertz`;
const spokenDb = (db: number) => `${db < 0 ? 'minus' : 'plus'} ${Math.abs(db)} dB`;
const SPOKEN_TYPE: Record<EqType, string> = {
  lowcut48: 'low cut, 48 dB per octave',
  lowcut12: 'low cut, 12 dB per octave',
  lowshelf: 'low shelf',
  bell: 'bell',
  notch: 'notch',
  highshelf: 'high shelf',
  highcut12: 'high cut, 12 dB per octave',
  highcut48: 'high cut, 48 dB per octave',
};
const qOf = (band: EqBand) => band.q ?? FLAT_Q;
const spokenBand = (band: ExampleBand, i: number) =>
  `Band ${i + 1}: ${SPOKEN_TYPE[band.type]}, at ${spokenHz(band.freq)}${
    hasGain(band.type) ? `, ${spokenDb(band.gain ?? 0)}` : ''
  }, Q ${qOf(band)}: ${band.job}`;

/* ------------------------------------------------------------------ the plot */

/** The SVG's own units. It is stretched to its box, so only the proportions matter. */
const VB = { w: 1000, h: 400 } as const;
// 261 frequencies spaced evenly on the log axis, one per drawn point of every curve.
const FREQS = logFrequencies(260);
const xOf = (f: number) => logHz(f) * VB.w;
const pct = (f: number) => `${(logHz(f) * 100).toFixed(2)}%`;

interface DbRange {
  top: number;
  bottom: number;
}
const EQ_RANGE: DbRange = { top: 15, bottom: -15 };
const fracOf = (db: number, r: DbRange) => (r.top - db) / (r.top - r.bottom);

/** A path for a gain curve. Values far outside the box are held just beyond its edge. */
function curvePath(gain: (f: number) => number, r: DbRange): string {
  return FREQS.map((f, i) => {
    const y = Math.max(-0.1, Math.min(1.1, fracOf(gain(f), r))) * VB.h;
    return `${i ? 'L' : 'M'}${xOf(f).toFixed(1)} ${y.toFixed(1)}`;
  }).join(' ');
}

/** A curve closed back along the 0 dB line, for the soft fill under each band. */
const areaPath = (gain: (f: number) => number, r: DbRange) =>
  `${curvePath(gain, r)} L${VB.w} ${(fracOf(0, r) * VB.h).toFixed(1)} L0 ${(fracOf(0, r) * VB.h).toFixed(1)} Z`;

/** The analyser's own scale: −4 dBFS at the top of the box, −76 at the bottom. */
const SPECTRUM_RANGE: DbRange = { top: -4, bottom: -76 };

/** Steps inside one drawn point. An analyser shows the loudest thing in each pixel. */
// Neighbouring points differ by a factor of 1000 ** (1 / 260), so these sit at ±1/8 and ±3/8
// of the way to the next point.
const SUB_STEPS = [-0.375, -0.125, 0.125, 0.375].map((k) => Math.pow(1000, k / 260));

function spectrumPath(level: (f: number) => number, close: boolean): string {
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
const MAJOR_HZ = [100, 1000, 10000];
const TICKS_FULL = [20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000];
const TICKS_FEW = [20, 100, 1000, 10000];

const thin = { vectorEffect: 'non-scaling-stroke' } as const;

/** Frequency labels under a log axis. On a phone the last one, 20k, would touch 10k, so it goes. */
function HzAxis({ ticks }: { ticks: readonly number[] }) {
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
function Plot({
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
            style={{ top: `${fracOf(db, range) * 100}%` }}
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
const dotDb = (band: EqBand) => (band.type === 'notch' ? 0 : bandDb(band, band.freq));

/** A numbered band dot, like the handles you drag in an EQ's display. */
function Dot({
  n,
  band,
  color,
  range = EQ_RANGE,
}: {
  n: number;
  band: EqBand;
  color: string;
  range?: DbRange;
}) {
  return (
    <span
      className="absolute flex size-[18px] -translate-1/2 items-center justify-center rounded-full bg-bg font-mono text-[10px] font-bold text-ink"
      style={{
        left: pct(band.freq),
        top: `${Math.max(0.05, Math.min(0.95, fracOf(dotDb(band), range))) * 100}%`,
        border: `1.5px solid ${color}`,
      }}
    >
      {n}
    </span>
  );
}

/** A number in a filled circle: the key between a drawing and its list. */
const Badge = ({ n, className = '' }: { n: number | string; className?: string }) => (
  <span
    className={`inline-flex size-[18px] flex-none items-center justify-center rounded-full bg-amber font-mono text-[10px] leading-none font-bold text-bg ${className}`}
  >
    {n}
  </span>
);

/**
 * A full EQ display: the sound's spectrum behind, each band's own curve drawn faintly, the sum
 * of all bands drawn strongly, and a numbered dot per band.
 */
function EqDisplay({
  bands,
  spectrum,
  color,
}: {
  bands: readonly EqBand[];
  spectrum: SpectrumModel;
  color: string;
}) {
  const before = (f: number) => spectrumDb(spectrum, f);
  const after = (f: number) => spectrumDb(spectrum, f) + eqDb(bands, f);
  return (
    <Plot
      overlay={bands.map((b, i) => (
        <Dot key={i} n={i + 1} band={b} color={color} />
      ))}
    >
      <path d={spectrumPath(before, true)} fill="var(--color-dim)" fillOpacity="0.2" />
      <path
        d={spectrumPath(after, false)}
        fill="none"
        stroke="var(--color-dim)"
        strokeOpacity="0.75"
        strokeWidth="1"
        strokeLinejoin="round"
        {...thin}
      />
      {bands.map((b, i) => (
        <g key={i}>
          <path d={areaPath((f) => bandDb(b, f), EQ_RANGE)} fill={color} fillOpacity="0.07" />
          <path
            d={curvePath((f) => bandDb(b, f), EQ_RANGE)}
            fill="none"
            stroke={color}
            strokeOpacity="0.5"
            strokeWidth="1"
            strokeDasharray="3 3"
            {...thin}
          />
        </g>
      ))}
      <path
        d={curvePath((f) => eqDb(bands, f), EQ_RANGE)}
        fill="none"
        stroke={color}
        strokeWidth="2.5"
        strokeLinejoin="round"
        {...thin}
      />
    </Plot>
  );
}

/** The settings of each band, like the row of numbers under an EQ's display. */
function BandTable({ bands }: { bands: readonly ExampleBand[] }) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <div className="grid grid-cols-[18px_minmax(0,1fr)_54px_34px_28px] gap-x-2 font-mono text-[10px] tracking-[0.06em] text-dim">
        <span />
        <span>TYPE</span>
        <span className="text-right">FREQ</span>
        <span className="text-right">GAIN</span>
        <span className="text-right">Q</span>
      </div>
      {bands.map((b, i) => (
        <div
          key={i}
          className="grid grid-cols-[18px_minmax(0,1fr)_54px_34px_28px] items-baseline gap-x-2 border-t border-line pt-1 font-mono text-[12px]"
        >
          <Badge n={i + 1} className="self-center" />
          <span className="truncate text-ink">{EQ_TYPE_NAMES[b.type]}</span>
          <span className="text-right text-ink">{formatHz(b.freq)}</span>
          <span className="text-right text-ink">
            {hasGain(b.type) ? formatDb(b.gain ?? 0).replace(' dB', '') : '–'}
          </span>
          <span className="text-right text-ink">{qOf(b)}</span>
          <span className="col-span-4 col-start-2 font-sans text-[13px] text-dim">{b.job}</span>
        </div>
      ))}
    </div>
  );
}

const Swatch = ({ children }: { children: ReactNode }) => (
  <span className="flex items-center gap-1.5 text-[13px] text-dim">{children}</span>
);

/** What the marks in a display mean. */
function DisplayKey({ color }: { color: string }) {
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-1">
      <Swatch>
        <span aria-hidden="true" className="h-0.5 w-5 flex-none" style={{ background: color }} />
        all bands together
      </Swatch>
      <Swatch>
        <span
          aria-hidden="true"
          className="h-0 w-5 flex-none border-t border-dashed"
          style={{ borderColor: color }}
        />
        one band alone
      </Swatch>
      <Swatch>
        <span
          aria-hidden="true"
          className="h-2.5 w-5 flex-none rounded-[1px]"
          style={{ background: 'color-mix(in srgb, var(--color-dim) 28%, transparent)' }}
        />
        the sound going in
      </Swatch>
      <Swatch>
        <span aria-hidden="true" className="h-px w-5 flex-none bg-dim" />
        the sound coming out
      </Swatch>
    </div>
  );
}

const SIDE_BY_SIDE =
  'grid grid-cols-1 gap-4 @[680px]:grid-cols-[minmax(0,1fr)_280px] @[680px]:items-start';

/* ------------------------------------------------------------------ reading the display */

/** One realistic EQ display with every kind of move in it, and how to read each mark. */
export function EqDisplayDiagram() {
  const { bands, spectrum, spectrumIs } = DISPLAY_EXAMPLE;
  const at = (hz: number) => eqDb(bands, hz);
  const boost = bands[2]!;
  const cut = bands[3]!;
  return (
    <Figure
      title="Reading an EQ display"
      layout="one"
      label={`A parametric EQ display. Across is frequency on a log scale, labelled 20, 50, 100, 200 and 500 hertz, then 1, 2, 5, 10 and 20 kilohertz, so every octave is the same width. Up is gain, from minus 15 to plus 15 dB, with 0 dB, no change, in the middle. Behind the curves is the spectrum of the sound, ${spectrumIs}: a filled shape for the sound going in and a thin line for the sound coming out. Five numbered dots mark five bands. ${bands.map(spokenBand).join('. ')}. Each band's own curve is drawn faintly and the sum of all five is drawn strongly. Where bands overlap they add: at ${spokenHz(cut.freq)} the wide boost alone would read ${spokenDb(+bandDb(boost, cut.freq).toFixed(1))}, the narrow cut alone ${spokenDb(+bandDb(cut, cut.freq).toFixed(1))}, and the summed curve reads ${spokenDb(+at(cut.freq).toFixed(1))}.`}
    >
      <div className={SIDE_BY_SIDE}>
        <div className="flex min-w-0 flex-col gap-2.5">
          <EqDisplay bands={bands} spectrum={spectrum} color="var(--color-amber)" />
          <DisplayKey color="var(--color-amber)" />
        </div>
        <BandTable bands={bands} />
      </div>
      <Caption>
        <Name>The strong line is what you hear: the bands added together.</Name> Band 4 sits inside
        band 3, so at {formatHz(cut.freq)} the curve reads {formatDb(+at(cut.freq).toFixed(1))}, not{' '}
        {formatDb(cut.gain ?? 0)}. Each dot sits on its own band&apos;s curve. Every line across is
        3 dB; every line down is one step of 10, 100 or 1,000 Hz.
      </Caption>
    </Figure>
  );
}

/* ------------------------------------------------------------------ Q and slope */

const CUT_RANGE: DbRange = { top: 6, bottom: -54 };
const RES_RANGE: DbRange = { top: 18, bottom: -24 };
const SMALL_PLOT = 'h-[150px]';

const Key = ({ color, children }: { color: string; children: ReactNode }) => (
  <span className="flex items-center gap-1.5 font-mono text-[12px] text-ink">
    <span aria-hidden="true" className="h-0.5 w-4 flex-none" style={{ background: color }} />
    {children}
  </span>
);

const line = (d: string, color: string) => (
  <path
    key={color}
    d={d}
    fill="none"
    stroke={color}
    strokeWidth="2.25"
    strokeLinejoin="round"
    {...thin}
  />
);

/** A bell at three Q values, a low cut at two slopes, and a low cut with resonance. */
export function QAndSlopeDiagram() {
  const bell = (q: number): EqBand => ({ type: 'bell', freq: Q_DEMO.freq, gain: Q_DEMO.gain, q });
  const slope = (type: EqType): EqBand => ({ type, freq: SLOPE_DEMO.freq, q: FLAT_Q });
  const resonant = (q: number): EqBand => ({ type: 'lowcut12', freq: RESONANCE_DEMO.freq, q });
  const octaveDown = SLOPE_DEMO.freq / 2;
  const widths = Q_DEMO.qs.map((x) => bellWidthOctaves(x.q));
  const down = SLOPE_DEMO.slopes.map((s) => Math.round(bandDb(slope(s.type), octaveDown)));
  const peaks = RESONANCE_DEMO.qs.map((x) => bandDb(resonant(x.q), RESONANCE_DEMO.freq));
  return (
    <Figure
      title="Q and slope"
      layout="three"
      note="Drawn from the standard filter formulas, the Audio EQ Cookbook, not from EQ Eight's own code. Expect its curves to be close to these, not identical."
      label={`Three frequency-response plots, each computed from the standard filter formulas. First, a bell at ${spokenHz(Q_DEMO.freq)} boosted by ${Q_DEMO.gain} dB at three Q values: ${Q_DEMO.qs.map((x, i) => `Q ${x.q} is about ${widths[i]!.toFixed(1)} octaves wide`).join(', ')}. All three reach the same ${Q_DEMO.gain} dB at the centre; a higher Q is narrower. Second, a low cut at ${spokenHz(SLOPE_DEMO.freq)} at two slopes: ${SLOPE_DEMO.slopes.map((s, i) => `${s.name} is ${Math.abs(down[i]!)} dB down one octave below, at ${spokenHz(octaveDown)}`).join('; ')}. Both are 3 dB down at ${spokenHz(SLOPE_DEMO.freq)} itself. Third, a 12 dB per octave low cut at ${spokenHz(RESONANCE_DEMO.freq)} at three Q values: ${RESONANCE_DEMO.qs.map((x, i) => `Q ${x.q} reads ${spokenDb(+peaks[i]!.toFixed(0))} at the cutoff`).join(', ')}. Above 0.71 the Q is resonance: a peak right at the cutoff.`}
    >
      <div className="flex min-w-0 flex-col gap-2">
        <Plot ticks="few" size={SMALL_PLOT}>
          {Q_DEMO.qs.map((x) =>
            line(
              curvePath((f) => bandDb(bell(x.q), f), EQ_RANGE),
              x.color,
            ),
          )}
        </Plot>
        <div className="flex flex-wrap gap-x-3 gap-y-1">
          {Q_DEMO.qs.map((x, i) => (
            <Key key={x.q} color={x.color}>
              Q {x.q} · {widths[i]!.toFixed(1)} oct
            </Key>
          ))}
        </div>
        <Caption>
          <Name>On a bell, Q is width.</Name> The same {formatDb(Q_DEMO.gain)} at{' '}
          {formatHz(Q_DEMO.freq)}, from {widths[0]!.toFixed(1)} octaves wide down to{' '}
          {widths[2]!.toFixed(1)}. Wide for tone, narrow for one problem.
        </Caption>
      </div>
      <div className="flex min-w-0 flex-col gap-2">
        <Plot
          ticks="few"
          size={SMALL_PLOT}
          range={CUT_RANGE}
          dbTicks={[0, -12, -24, -36, -48]}
          dbStep={6}
        >
          <path
            d={`M${xOf(octaveDown).toFixed(1)} 0 V${VB.h} M${xOf(SLOPE_DEMO.freq).toFixed(1)} 0 V${VB.h}`}
            stroke="var(--color-dim)"
            strokeDasharray="3 3"
            {...thin}
          />
          {SLOPE_DEMO.slopes.map((s) =>
            line(
              curvePath((f) => bandDb(slope(s.type), f), CUT_RANGE),
              s.color,
            ),
          )}
        </Plot>
        <div className="flex flex-wrap gap-x-3 gap-y-1">
          {SLOPE_DEMO.slopes.map((s, i) => (
            <Key key={s.type} color={s.color}>
              {s.name.replace(' per octave', '/oct')} · {formatDb(down[i]!)}
            </Key>
          ))}
        </div>
        <Caption>
          <Name>On a cut, slope is how fast it falls.</Name> Both start at{' '}
          {formatHz(SLOPE_DEMO.freq)}. One octave lower, at {formatHz(octaveDown)} (the dashed
          lines), the gentle one is {Math.abs(down[0]!)} dB down and the steep one{' '}
          {Math.abs(down[1]!)}.
        </Caption>
      </div>
      <div className="flex min-w-0 flex-col gap-2">
        <Plot ticks="few" size={SMALL_PLOT} range={RES_RANGE} dbTicks={[12, 0, -12]} dbStep={6}>
          {RESONANCE_DEMO.qs.map((x) =>
            line(
              curvePath((f) => bandDb(resonant(x.q), f), RES_RANGE),
              x.color,
            ),
          )}
        </Plot>
        <div className="flex flex-wrap gap-x-3 gap-y-1">
          {RESONANCE_DEMO.qs.map((x, i) => (
            <Key key={x.q} color={x.color}>
              Q {x.q} · {formatDb(+peaks[i]!.toFixed(0))}
            </Key>
          ))}
        </div>
        <Caption>
          <Name>On a cut, Q is resonance.</Name> At 0.71 the corner is smooth. Higher, and the
          filter boosts a peak right at {formatHz(RESONANCE_DEMO.freq)} before it cuts: a synth
          filter sound, rarely what a mix needs.
        </Caption>
      </div>
    </Figure>
  );
}

/* ------------------------------------------------------------------ the seven bands */

/** The seven bands the site uses, with what lives in each and how too much or too little sounds. */
export function FrequencyBandsDiagram() {
  return (
    <Figure
      title="The seven bands · too much, too little"
      layout="one"
      label={`The frequency range split into seven bands on a log axis. ${BAND_GUIDE.map((b) => `${b.name}, ${shortHz(b.lo)} to ${shortHz(b.hi)} hertz: ${b.lives}. Too much: ${b.tooMuch}. Too little: ${b.tooLittle}`).join('. ')}.`}
    >
      <div className="flex flex-col gap-1">
        <div className="relative h-7 overflow-hidden rounded-[3px]">
          {BAND_GUIDE.map((b) => (
            <span
              key={b.name}
              className="absolute inset-y-0 border-r border-bg"
              style={{
                left: pct(b.lo),
                width: `calc(${pct(b.hi)} - ${pct(b.lo)})`,
                background: b.color,
              }}
            />
          ))}
        </div>
        <div className="relative h-3 font-mono text-[10px] leading-none text-dim">
          {[20, 60, 250, 500, 2000, 6000, 20000].map((f, i, all) => (
            <span
              key={f}
              className="absolute top-0 whitespace-nowrap"
              style={{
                left: pct(f),
                transform:
                  i === 0
                    ? undefined
                    : i === all.length - 1
                      ? 'translateX(-100%)'
                      : 'translateX(-50%)',
              }}
            >
              {shortHz(f)}
              {i === all.length - 1 ? ' Hz' : ''}
            </span>
          ))}
        </div>
      </div>
      <ul className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(min(250px,100%),1fr))] gap-x-5 gap-y-3 p-0">
        {BAND_GUIDE.map((b) => (
          <li key={b.name} className="flex gap-2 text-[14px]">
            <span
              aria-hidden="true"
              className="mt-1.5 size-2.5 flex-none rounded-[2px]"
              style={{ background: b.color }}
            />
            <span className="flex min-w-0 flex-col gap-0.5">
              <span>
                <Name>{b.name}</Name>{' '}
                <span className="font-mono text-[12px] text-dim">
                  {shortHz(b.lo)}–{shortHz(b.hi)} Hz
                </span>
              </span>
              <span className="text-dim">
                <Tiny style={{ color: 'var(--color-amber)' }}>TOO MUCH</Tiny> {b.tooMuch}
              </span>
              <span className="text-dim">
                <Tiny style={{ color: 'var(--color-blue)' }}>TOO LITTLE</Tiny> {b.tooLittle}
              </span>
            </span>
          </li>
        ))}
      </ul>
      <Caption>
        The edges are a rough guide, not hard lines. These are the same seven bands as the frequency
        map on the Synths page. Use them to put a name to what you hear, then find the exact spot
        with EQ Eight.
      </Caption>
    </Figure>
  );
}

/* ------------------------------------------------------------------ the spectrum map */

const edge = (hz: number, color: string) =>
  `${color} calc(${pct(hz)} - 0.5px), ${color} calc(${pct(hz)} + 0.5px)`;

/** Band edges as hairlines and collision zones as a tint, behind every lane. */
const LANE_BACKGROUND = [
  `linear-gradient(90deg, ${BAND_GUIDE.slice(1)
    .map(
      (b) =>
        `transparent calc(${pct(b.lo)} - 0.5px), ${edge(b.lo, 'var(--color-line)')}, transparent calc(${pct(b.lo)} + 0.5px)`,
    )
    .join(', ')})`,
  `linear-gradient(90deg, ${COLLISIONS.map(
    (c) =>
      `transparent ${pct(c.range[0])}, rgba(237,237,237,0.09) ${pct(c.range[0])}, rgba(237,237,237,0.09) ${pct(c.range[1])}, transparent ${pct(c.range[1])}`,
  ).join(', ')})`,
].join(', ');

const MAP_ROW =
  'flex flex-col gap-0.5 @[600px]:grid @[600px]:grid-cols-[132px_minmax(0,1fr)] @[600px]:items-center @[600px]:gap-2';
const MAP_NAME = 'text-[12px] leading-tight text-dim @[600px]:text-[13px] @[600px]:text-ink';

const between = (lo: number, hi: number) => ({
  left: pct(lo),
  width: `calc(${pct(hi)} - ${pct(lo)})`,
});

const hatch = (color: string) =>
  `repeating-linear-gradient(135deg, ${color} 0 2px, color-mix(in srgb, ${color} 30%, transparent) 2px 5px)`;

/** Every part of a track on one log axis: fundamental, character and reach, with the collisions. */
export function SpectrumMapDiagram() {
  return (
    <Figure
      title="Where to put what · the spectrum map"
      layout="one"
      label={`${PART_RANGES.length} parts of an electronic track as ranges on one frequency axis from 20 hertz to 20 kilohertz, under the seven band names: ${BAND_GUIDE.map((b) => b.name).join(', ')}. For each part a solid block marks its fundamental, or the main body of a sound with no clear note, and a striped block marks the range that carries its character. ${PART_RANGES.map((p) => `${p.name}: fundamental ${shortHz(p.fundamental[0])} to ${shortHz(p.fundamental[1])} hertz, character, ${p.characterIs}, ${shortHz(p.character[0])} to ${shortHz(p.character[1])} hertz`).join('. ')}. Four zones are tinted where parts collide. ${COLLISIONS.map((c) => `${c.tag}, ${shortHz(c.range[0])} to ${shortHz(c.range[1])} hertz: ${c.who}; ${c.fix}`).join('. ')}.`}
    >
      <div className="flex flex-col gap-1 rounded-[3px] bg-well p-3">
        <div className={MAP_ROW}>
          <span className={MAP_NAME}>Bands</span>
          <div className="flex flex-col gap-0.5">
            {[0, 1].map((row) => (
              <div key={row} className="relative h-3 font-mono text-[10px] leading-none">
                {BAND_GUIDE.map((b, i) =>
                  i % 2 === row ? (
                    <span
                      key={b.name}
                      className="absolute top-0 -translate-x-1/2 whitespace-nowrap"
                      style={{
                        left: `${((logHz(b.lo) + logHz(b.hi)) / 2) * 100}%`,
                        color: b.color,
                      }}
                    >
                      {b.name}
                    </span>
                  ) : null,
                )}
              </div>
            ))}
            <div className="relative h-1.5 overflow-hidden rounded-[2px]">
              {BAND_GUIDE.map((b) => (
                <span
                  key={b.name}
                  className="absolute inset-y-0 border-r border-well"
                  style={{ ...between(b.lo, b.hi), background: b.color }}
                />
              ))}
            </div>
          </div>
        </div>
        {PART_GROUPS.map((group) => (
          <div key={group} className="mt-1.5 flex flex-col gap-1">
            {PART_RANGES.filter((p) => p.group === group).map((p) => {
              const color = PART_GROUP_COLORS[p.group];
              return (
                <div key={p.name} className={MAP_ROW}>
                  <span className={MAP_NAME}>{p.name}</span>
                  <span
                    className="relative h-3.5 rounded-[2px] bg-raised"
                    style={{ backgroundImage: LANE_BACKGROUND }}
                  >
                    <span
                      className="absolute inset-y-0 rounded-[2px]"
                      style={{ ...between(...p.span), background: color, opacity: 0.22 }}
                    />
                    <span
                      className="absolute inset-y-0 rounded-[2px]"
                      style={{ ...between(...p.character), backgroundImage: hatch(color) }}
                    />
                    <span
                      className="absolute inset-y-0 rounded-[2px]"
                      style={{ ...between(...p.fundamental), background: color }}
                    />
                  </span>
                </div>
              );
            })}
          </div>
        ))}
        <div className={`${MAP_ROW} mt-1.5`}>
          <span className={MAP_NAME}>Collisions</span>
          <span className="relative h-[18px]">
            {COLLISIONS.map((c) => (
              <span
                key={c.tag}
                className="absolute inset-y-0 flex items-center justify-center rounded-[2px] border border-amber font-mono text-[10px] font-bold text-amber"
                style={between(...c.range)}
              >
                {c.tag}
              </span>
            ))}
          </span>
        </div>
        <div className={MAP_ROW}>
          <span aria-hidden="true" />
          <HzAxis ticks={TICKS_FULL} />
        </div>
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1">
        <Swatch>
          <span aria-hidden="true" className="h-2.5 w-5 flex-none rounded-[1px] bg-dim" />
          fundamental, or main body
        </Swatch>
        <Swatch>
          <span
            aria-hidden="true"
            className="h-2.5 w-5 flex-none rounded-[1px]"
            style={{ backgroundImage: hatch('var(--color-dim)') }}
          />
          character
        </Swatch>
        <Swatch>
          <span
            aria-hidden="true"
            className="h-2.5 w-5 flex-none rounded-[1px] bg-dim opacity-25"
          />
          everything else it reaches
        </Swatch>
        {PART_GROUPS.map((g) => (
          <Swatch key={g}>
            <span
              aria-hidden="true"
              className="size-2.5 flex-none rounded-[1px]"
              style={{ background: PART_GROUP_COLORS[g] }}
            />
            {g}
          </Swatch>
        ))}
      </div>
      <ul className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(min(250px,100%),1fr))] gap-x-5 gap-y-2 p-0">
        {COLLISIONS.map((c) => (
          <li key={c.tag} className="flex gap-2 text-[14px]">
            <span className="mt-0.5 flex size-[18px] flex-none items-center justify-center rounded-[2px] border border-amber font-mono text-[10px] font-bold text-amber">
              {c.tag}
            </span>
            <span className="min-w-0">
              <Name>{c.who}</Name>{' '}
              <span className="font-mono text-[12px] whitespace-nowrap text-dim">
                {shortHz(c.range[0])}–{shortHz(c.range[1])} Hz
              </span>
              <span className="block text-dim">{c.fix}</span>
            </span>
          </li>
        ))}
      </ul>
      <Caption>
        <Name>Read down a column to see who shares it.</Name> Solid blocks that line up fight over
        the same notes; striped blocks that line up fight to be heard. The ranges are typical for
        house and techno, not limits: your kick and your singer decide the real numbers.
      </Caption>
    </Figure>
  );
}

/* ------------------------------------------------------------------ worked examples */

const exampleLabel = (ex: EqExample) =>
  `Worked example: EQ settings for the ${ex.name.toLowerCase()}, on an EQ display from 20 hertz to 20 kilohertz and from minus 15 to plus 15 dB. Behind the curve is the spectrum of ${ex.spectrumIs}. ${ex.bands.map(spokenBand).join('. ')}. The summed curve reads ${ex.bands.map((b) => `${spokenDb(+eqDb(ex.bands, b.freq).toFixed(1))} at ${spokenHz(b.freq)}`).join(', ')}. ${ex.note}`;

/** One part's spectrum with its EQ curve and the settings of each band. */
export function EqExampleDiagram({ part }: { part: EqExample['id'] }) {
  const ex = EQ_EXAMPLES.find((e) => e.id === part);
  if (!ex) return null;
  return (
    <Figure title={`Worked example · ${ex.name}`} layout="one" label={exampleLabel(ex)}>
      <div className={SIDE_BY_SIDE}>
        <div className="flex min-w-0 flex-col gap-2.5">
          <EqDisplay bands={ex.bands} spectrum={ex.spectrum} color={ex.color} />
          <DisplayKey color={ex.color} />
        </div>
        <BandTable bands={ex.bands} />
      </div>
      <Caption>
        <Name>Behind the curve:</Name> {ex.spectrumIs}. {ex.note}
      </Caption>
    </Figure>
  );
}

/* ------------------------------------------------------------------ EQ Eight's parts */

const Box = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <span
    className={`flex min-w-0 items-center justify-center gap-1 rounded-[3px] border border-line bg-raised px-1.5 py-1 font-mono text-[11px] leading-tight text-ink ${className}`}
  >
    {children}
  </span>
);

/** The filter each of the eight bands holds in the map's little display. */
const MAP_BANDS: readonly EqBand[] = [
  { type: 'lowcut12', freq: 70 },
  { type: 'lowshelf', freq: 120, gain: 0 },
  { type: 'bell', freq: 300, gain: -5, q: 1.4 },
  { type: 'bell', freq: 900, gain: 0 },
  { type: 'bell', freq: 2800, gain: 4, q: 0.8 },
  { type: 'bell', freq: 6000, gain: 0 },
  { type: 'highshelf', freq: 9000, gain: 3 },
  { type: 'highcut12', freq: 18000 },
];
const MAP_ON = [true, false, true, false, true, false, true, false];
const MAP_ACTIVE = MAP_BANDS.filter((_, i) => MAP_ON[i]);
const MAP_SPECTRUM: SpectrumModel = {
  humps: [
    { f: 60, width: 1.2, db: -38 },
    { f: 300, width: 2, db: -42 },
    { f: 1500, width: 2.6, db: -48 },
    { f: 7000, width: 2.2, db: -56 },
  ],
  rough: 2.6,
};

/** A filter type as a tiny curve, for the chooser above each band's switch. */
function TypeGlyph({ type, className = 'h-3 w-full' }: { type: EqType; className?: string }) {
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
        stroke="var(--color-ink)"
        strokeWidth="1.25"
        {...thin}
      />
    </svg>
  );
}

const AREAS =
  "[grid-template-areas:'title'_'display'_'bands'_'dials'_'side'] grid-cols-1 @[600px]:grid-cols-[84px_minmax(0,1fr)_128px] @[600px]:[grid-template-areas:'title_title_title'_'dials_display_side'_'dials_bands_side']";

/** EQ Eight as a labelled schematic: twelve numbered parts, in roughly the device's layout. */
export function EqEightMapDiagram() {
  return (
    <Figure
      title="EQ Eight · the parts"
      layout="one"
      label={`A schematic of EQ Eight with twelve numbered parts, laid out roughly as on the device: the Freq, Gain and Q dials on the left; the display in the middle with the numbered filter dots; a row of eight bands under it, each with a filter type chooser above an on and off switch; and on the right the Audition and Analyze switches, then Mode, Edit, Adapt. Q, Scale and Gain. The title bar is across the top. ${EQ_EIGHT_PARTS.map((p) => `${p.n}, ${p.name}: ${p.does} ${p.when}`).join(' ')}`}
    >
      <div className={`grid gap-2 rounded-[4px] border border-line bg-inset p-2.5 ${AREAS}`}>
        <div className="flex items-center gap-2 [grid-area:title]">
          <span aria-hidden="true" className="size-3 flex-none rounded-full bg-amber" />
          <span className="text-[13px] font-semibold">EQ Eight</span>
          <span className="ml-auto flex items-center gap-1.5">
            <Box>display ▲</Box>
            <Badge n={12} />
          </span>
        </div>

        <div className="flex flex-row items-center justify-around gap-2 rounded-[3px] border border-line bg-panel p-2 [grid-area:dials] @[600px]:flex-col">
          {['Freq', 'Gain', 'Q'].map((d) => (
            <span key={d} className="flex flex-col items-center gap-1">
              <Tiny>{d}</Tiny>
              <span
                aria-hidden="true"
                className="relative size-7 rounded-full border-2 border-faint"
              >
                <span className="absolute top-0.5 left-1/2 h-2.5 w-0.5 -translate-x-1/2 bg-ink" />
              </span>
            </span>
          ))}
          <Badge n={3} />
        </div>

        <div className="relative h-[130px] overflow-hidden rounded-[3px] bg-well [grid-area:display] @[600px]:h-[150px]">
          <svg
            viewBox={`0 0 ${VB.w} ${VB.h}`}
            preserveAspectRatio="none"
            className="absolute inset-0 size-full"
          >
            <path
              d={MAJOR_HZ.map((f) => `M${xOf(f).toFixed(1)} 0 V${VB.h}`).join(' ')}
              stroke="var(--color-line)"
              {...thin}
            />
            <path d={`M0 ${VB.h / 2} H${VB.w}`} stroke="var(--color-line)" {...thin} />
            <path
              d={spectrumPath((f) => spectrumDb(MAP_SPECTRUM, f) + eqDb(MAP_ACTIVE, f), true)}
              fill="var(--color-dim)"
              fillOpacity="0.2"
            />
            <path
              d={curvePath((f) => eqDb(MAP_ACTIVE, f), EQ_RANGE)}
              fill="none"
              stroke="var(--color-blue)"
              strokeWidth="2"
              {...thin}
            />
          </svg>
          {MAP_BANDS.map((b, i) =>
            MAP_ON[i] ? <Dot key={i} n={i + 1} band={b} color="var(--color-blue)" /> : null,
          )}
          <span className="absolute top-1.5 left-1.5 flex items-center gap-1">
            <Badge n={4} />
            <Tiny>filter dots</Tiny>
          </span>
          <span className="absolute right-1.5 bottom-1.5 flex items-center gap-1">
            <Tiny>spectrum</Tiny>
            <Badge n={5} />
          </span>
        </div>

        <div className="flex flex-col gap-1 [grid-area:bands]">
          <div className="grid grid-cols-8 gap-1">
            {MAP_BANDS.map((b, i) => (
              <span
                key={i}
                className="flex min-w-0 flex-col items-center gap-1 rounded-[3px] border border-line bg-panel px-0.5 py-1"
              >
                <span className="w-full rounded-[2px] border border-line bg-raised px-0.5 py-0.5">
                  <TypeGlyph type={b.type} />
                </span>
                <span className="flex items-center gap-1 font-mono text-[10px] leading-none text-dim">
                  <span
                    aria-hidden="true"
                    className="size-2 flex-none rounded-[1px] border border-faint"
                    style={MAP_ON[i] ? { background: 'var(--color-blue)' } : undefined}
                  />
                  {i + 1}
                </span>
              </span>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="flex items-center gap-1">
              <Badge n={2} />
              <Tiny>filter type, top</Tiny>
            </span>
            <span className="flex items-center gap-1">
              <Badge n={1} />
              <Tiny>on and off switch, bottom</Tiny>
            </span>
          </div>
        </div>

        <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)_auto] content-start items-center gap-x-1.5 gap-y-1 rounded-[3px] border border-line bg-panel p-2 [grid-area:side] @[600px]:grid-cols-[minmax(0,1fr)_auto]">
          <Box>Audition</Box>
          <Badge n={6} />
          <Box>Analyze</Box>
          <Badge n={5} />
          <Box>Mode</Box>
          <Badge n={7} />
          <Box>Edit</Box>
          <Badge n={8} />
          <Box>Adapt. Q</Box>
          <Badge n={9} />
          <Box>Scale</Box>
          <Badge n={10} />
          <Box>Gain</Box>
          <Badge n={11} />
        </div>
      </div>

      <ol className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(min(250px,100%),1fr))] gap-x-5 gap-y-2.5 p-0">
        {EQ_EIGHT_PARTS.map((p) => (
          <li key={p.n} className="flex gap-2 text-[14px]">
            <Badge n={p.n} className="mt-0.5" />
            <span className="min-w-0">
              <Name>{p.name}.</Name> <span className="text-dim">{p.does}</span>
              <span className="block text-dim">
                <Tiny style={{ color: 'var(--color-amber)' }}>WHEN</Tiny> {p.when}
              </span>
            </span>
          </li>
        ))}
      </ol>
      <Caption>
        A plan of the device, not a picture of it: the boxes are in about the right places and carry
        Live&apos;s own names. Audition is the headphone switch and Analyze the spectrum switch; on
        the device both are icons.
      </Caption>
    </Figure>
  );
}

/* ------------------------------------------------------------------ the filter type chooser */

/**
 * EQ Eight's filter chooser, icon by icon: the eight shapes in the order the menu lists them,
 * and the row of bands as a new EQ Eight shows it. The shapes are drawn from the real filters.
 */
export function EqTypeChooserDiagram() {
  return (
    <Figure
      title="EQ Eight · the icon on each band"
      layout="one"
      label={`The eight filter types in EQ Eight's chooser, top to bottom, each with the small shape that stands for it. ${EQ_TYPE_CHOOSER.map((t) => `${EQ_TYPE_NAMES[t.type]}${t.steep ? ', marked times 4 for the steep slope' : ''}: ${t.use}`).join(' ')} Then the row of bands as a new EQ Eight shows it: ${EQ_EIGHT_DEFAULT.map((b, i) => `band ${i + 1}, ${EQ_TYPE_NAMES[b.type]}, ${b.on ? 'on' : 'off'}`).join('; ')}.`}
    >
      <ol className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(min(150px,100%),1fr))] gap-1.5 p-0">
        {EQ_TYPE_CHOOSER.map((t) => (
          <li key={t.type} className="flex min-w-0 flex-col gap-1.5 rounded-[3px] bg-inset p-2.5">
            <span className="relative block rounded-[2px] bg-well px-2 py-1.5">
              <TypeGlyph type={t.type} className="h-6 w-full" />
              {t.steep ? (
                <span
                  className={`absolute bottom-0.5 font-mono text-[10px] text-amber ${t.type === 'lowcut48' ? 'right-1.5' : 'left-1.5'}`}
                >
                  ×4
                </span>
              ) : null}
            </span>
            <span className="text-[13px] font-semibold">{EQ_TYPE_NAMES[t.type]}</span>
            <span className="text-[13px] leading-snug text-dim">{t.use}</span>
          </li>
        ))}
      </ol>
      <div className="flex flex-col gap-1.5 rounded-[3px] bg-well p-2.5">
        <Tiny>A NEW EQ EIGHT · BANDS 1 TO 8</Tiny>
        <div className="grid grid-cols-8 gap-1">
          {EQ_EIGHT_DEFAULT.map((b, i) => (
            <span
              key={i}
              className="flex min-w-0 flex-col items-center gap-1 rounded-[2px] bg-inset px-1 py-1.5"
              style={{ opacity: b.on ? 1 : 0.55 }}
            >
              <TypeGlyph type={b.type} className="h-3.5 w-full" />
              <span className="flex items-center gap-1 font-mono text-[11px]">
                <span
                  className="size-2.5 rounded-[2px]"
                  style={{ background: b.on ? 'var(--color-blue)' : 'var(--color-faint)' }}
                />
                {i + 1}
              </span>
            </span>
          ))}
        </div>
      </div>
      <Caption>
        <Name>The icon is the shape that band makes.</Name> ×4 marks the steep version of a cut: 48
        dB per octave, four times the slope of the 12 dB one. The square under each icon switches
        the band on (blue) or off (grey). A new EQ Eight has bands 1 to 4 on and 5 to 8 waiting.
      </Caption>
    </Figure>
  );
}
