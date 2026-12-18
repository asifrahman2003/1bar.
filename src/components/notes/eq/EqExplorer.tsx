/**
 * @file src/components/notes/eq/EqExplorer.tsx
 * @author Asifur Rahman
 * @description The EQ displays you can play with in "EQ in depth": a row of numbered band switches
 * like EQ Eight's, under a display whose summed curve and "sound coming out" line follow them.
 * Pick a band (hover, focus or tap it) and its dot, its own curve and its row light up, and a
 * readout says what the band is for and what it adds at its frequency.
 *
 * Exports `EqDisplayExplorer` (all eight bands, with lettered marks on how to read a display) and
 * `EqExamplesExplorer` (the six worked settings behind one part picker). Every curve is computed
 * from the filter maths in `theory/eq.ts`; the paths are redrawn only when a switch changes.
 */

'use client';

import { useMemo, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react';
import { OptionButton } from '@/components/ui/OptionButton';
import type { EqExample, ExampleBand } from '@/content/eq';
import {
  EQ_TYPE_NAMES,
  bandDb,
  eqDb,
  formatDb,
  formatHz,
  hasGain,
  spectrumDb,
  type SpectrumModel,
} from '@/theory/eq';
import { Caption, Name, Tiny, logHz } from '../figureKit';
import {
  EQ_RANGE,
  Plot,
  TypeGlyph,
  VB,
  areaPath,
  curvePath,
  dotTop,
  fracOf,
  fracPct,
  pct,
  spectrumPath,
  thin,
  xOf,
} from './plot';
import { COUNT_WORDS, qOf, spokenBand, spokenDb, spokenHz } from './words';

/** EQ Eight has eight bands. The row always shows eight places, used or not. */
const SLOTS = 8;

/** One decimal, the way a display's readout rounds. */
const r1 = (db: number) => +db.toFixed(1);

/** Hovering picks a band only with a mouse: on a touch screen the tap itself does it. */
const onHover = (pick: () => void) => (e: PointerEvent) => {
  if (e.pointerType === 'mouse') pick();
};

interface Mark {
  tag: string;
  name: string;
  text: string;
}

/** Which bands are switched on, and which one is picked. */
function useBands(bands: readonly ExampleBand[], startBand: number | null) {
  const [on, setOn] = useState<readonly boolean[]>(() => bands.map((b) => !b.off));
  const [picked, setPicked] = useState<number | null>(startBand);
  const toggle = (i: number) => {
    setOn((now) => now.map((x, k) => (k === i ? !x : x)));
    setPicked(i);
  };
  const active = useMemo(() => bands.filter((_, i) => on[i]), [bands, on]);
  return { on, picked, setPicked, toggle, active };
}
type BandState = ReturnType<typeof useBands>;

/* ------------------------------------------------------------------ the display */

/** A lettered mark on the display: the key to the legend under it. */
const MarkChip = ({ tag, style }: { tag: string; style?: CSSProperties }) => (
  <span
    className="flex size-4 flex-none items-center justify-center rounded-[2px] border border-amber bg-well font-mono text-[10px] leading-none font-bold text-amber"
    style={style}
  >
    {tag}
  </span>
);

/**
 * Where each lettered mark sits on the display. A marks the middle of the frequency axis, B the
 * 0 dB line, C a dot, D the summed curve (it rides the curve as bands switch) and E the spectrum.
 */
function markStyles(
  bands: readonly ExampleBand[],
  spectrum: SpectrumModel,
  sumAt: (f: number) => number,
): Record<string, CSSProperties> {
  const top = (db: number) => fracPct(Math.max(0.12, Math.min(0.88, fracOf(db, EQ_RANGE))));
  const dot = bands[2] ?? bands[0];
  // Between the dots: far enough from every band's frequency to stay readable.
  const onCurve = 1250;
  const inShape = 450;
  // The spectrum uses the analyser's scale, −4 to −76 dBFS: sit just inside the top of the shape.
  const shapeTop = Math.max(0.08, (-4 - spectrumDb(spectrum, inShape)) / 72 + 0.1);
  return {
    A: { left: '50%', bottom: 3, transform: 'translateX(-50%)' },
    B: { left: 3, top: `calc(${top(0)} - 20px)` },
    C: dot
      ? { left: `calc(${pct(dot.freq)} - 8px)`, top: `calc(${dotTop(dot)} + 13px)` }
      : { display: 'none' },
    D: { left: `calc(${pct(onCurve)} - 8px)`, top: `calc(${top(sumAt(onCurve))} - 22px)` },
    E: { left: `calc(${pct(inShape)} - 8px)`, top: fracPct(shapeTop) },
  };
}

/**
 * The picked band's job, written at the top of the display over its dot. The dashed line at the
 * band's frequency ties the two together, and up there the words cover no other dot.
 */
function JobTag({ band, color }: { band: ExampleBand; color: string }) {
  const x = logHz(band.freq);
  // Anchor the text so it stays inside the box at either end of the axis.
  const shift = x < 0.3 ? '-12px' : x > 0.7 ? 'calc(-100% + 12px)' : '-50%';
  return (
    <span
      className="pointer-events-none absolute top-1 z-20 rounded-[2px] bg-bg/90 px-1 py-0.5 font-sans text-[11px] leading-none whitespace-nowrap text-ink"
      style={{
        left: pct(band.freq),
        transform: `translateX(${shift})`,
        boxShadow: `inset 0 -1.5px 0 ${color}`,
      }}
    >
      {band.job}
    </span>
  );
}

/**
 * The display itself: the spectrum going in and coming out, every band's own curve, the sum of
 * the bands that are on, and a dot per band. It is one image to a screen reader; the switches
 * under it are the real controls, so the dots only answer the pointer.
 */
function Display({
  bands,
  spectrum,
  color,
  label,
  state,
  marks,
}: {
  bands: readonly ExampleBand[];
  spectrum: SpectrumModel;
  color: string;
  label: string;
  state: BandState;
  marks?: readonly Mark[];
}) {
  const { on, picked, setPicked, active } = state;
  // Fixed for a set of bands: only the sum and the outgoing spectrum follow the switches.
  const fixed = useMemo(
    () => ({
      before: spectrumPath((f) => spectrumDb(spectrum, f), true),
      curves: bands.map((b) => curvePath((f) => bandDb(b, f), EQ_RANGE)),
      areas: bands.map((b) => areaPath((f) => bandDb(b, f), EQ_RANGE)),
    }),
    [bands, spectrum],
  );
  const live = useMemo(
    () => ({
      sum: curvePath((f) => eqDb(active, f), EQ_RANGE),
      after: spectrumPath((f) => spectrumDb(spectrum, f) + eqDb(active, f), false),
    }),
    [active, spectrum],
  );
  const pickedBand = picked === null ? undefined : bands[picked];
  const places = marks ? markStyles(bands, spectrum, (f) => eqDb(active, f)) : null;

  return (
    <div role="img" aria-label={label}>
      <Plot
        overlay={
          <>
            {marks?.map((m) => (
              <MarkChip
                key={m.tag}
                tag={m.tag}
                style={{ position: 'absolute', ...places?.[m.tag] }}
              />
            ))}
            {pickedBand ? (
              // Where the summed curve is at the picked band's frequency: the readout's number.
              <span
                className="absolute size-2 -translate-1/2 rounded-full bg-ink ring-2 ring-bg"
                style={{
                  left: pct(pickedBand.freq),
                  top: fracPct(
                    Math.max(0.02, Math.min(0.98, fracOf(eqDb(active, pickedBand.freq), EQ_RANGE))),
                  ),
                }}
              />
            ) : null}
            {bands.map((b, i) => {
              const isOn = on[i] ?? false;
              const isPicked = picked === i;
              return (
                <span
                  key={i}
                  onPointerEnter={onHover(() => setPicked(i))}
                  onClick={() => setPicked(i)}
                  // The ::before widens the 18px dot to a finger-sized target.
                  className={`absolute flex size-[18px] -translate-1/2 cursor-pointer items-center justify-center rounded-full font-mono text-[10px] font-bold before:absolute before:-inset-2 before:content-[''] ${
                    isPicked ? 'z-10' : ''
                  } ${isOn ? '' : 'border-dashed'}`}
                  style={{
                    left: pct(b.freq),
                    top: dotTop(b),
                    borderWidth: 1.5,
                    borderColor: isOn ? color : 'var(--color-faint)',
                    background: isPicked && isOn ? color : 'var(--color-bg)',
                    color:
                      isPicked && isOn
                        ? 'var(--color-bg)'
                        : isOn
                          ? 'var(--color-ink)'
                          : 'var(--color-faint)',
                    boxShadow: isPicked
                      ? `0 0 0 3px color-mix(in srgb, ${isOn ? color : 'var(--color-faint)'} 35%, transparent)`
                      : undefined,
                  }}
                >
                  {i + 1}
                </span>
              );
            })}
            {pickedBand ? <JobTag band={pickedBand} color={color} /> : null}
          </>
        }
      >
        <path d={fixed.before} fill="var(--color-dim)" fillOpacity="0.2" />
        <path
          d={live.after}
          fill="none"
          stroke="var(--color-dim)"
          strokeOpacity="0.75"
          strokeWidth="1"
          strokeLinejoin="round"
          {...thin}
        />
        {bands.map((_, i) => {
          const isOn = on[i] ?? false;
          const isPicked = picked === i;
          return (
            <g key={i}>
              {isOn ? (
                <path d={fixed.areas[i]} fill={color} fillOpacity={isPicked ? 0.22 : 0.06} />
              ) : null}
              <path
                d={fixed.curves[i]}
                fill="none"
                stroke={isOn ? color : 'var(--color-dim)'}
                strokeOpacity={isPicked ? 1 : isOn ? 0.5 : 0.4}
                strokeWidth={isPicked ? 1.75 : 1}
                strokeDasharray={isPicked && isOn ? undefined : '3 3'}
                {...thin}
              />
            </g>
          );
        })}
        {pickedBand ? (
          <path
            d={`M${xOf(pickedBand.freq).toFixed(1)} 0 V${VB.h}`}
            stroke="var(--color-dim)"
            strokeOpacity="0.6"
            strokeDasharray="2 4"
            {...thin}
          />
        ) : null}
        <path
          d={live.sum}
          fill="none"
          stroke={color}
          strokeWidth="2.5"
          strokeLinejoin="round"
          {...thin}
        />
      </Plot>
    </div>
  );
}

/* ------------------------------------------------------------------ the band switches */

/**
 * The row under the display, as on EQ Eight: each band's shape above its numbered switch. A
 * switch turns its band off or on; resting on one picks that band. Places a setting does not use
 * are drawn empty, so the row always has EQ Eight's eight.
 */
function BandRow({
  bands,
  color,
  state,
}: {
  bands: readonly ExampleBand[];
  color: string;
  state: BandState;
}) {
  const { on, picked, setPicked, toggle } = state;
  return (
    <div className="flex flex-col gap-1">
      <Tiny>BANDS · TAP TO SWITCH OFF OR ON</Tiny>
      <div role="group" aria-label="Band switches" className="grid grid-cols-8 gap-1">
        {bands.map((b, i) => {
          const isOn = on[i] ?? false;
          return (
            <button
              key={i}
              type="button"
              aria-pressed={isOn}
              aria-label={`Band ${i + 1}: ${EQ_TYPE_NAMES[b.type]} at ${formatHz(b.freq)}`}
              onClick={() => toggle(i)}
              onFocus={() => setPicked(i)}
              onPointerEnter={onHover(() => setPicked(i))}
              className="flex min-h-11 min-w-0 cursor-pointer flex-col items-center justify-center gap-1 rounded-[3px] border bg-raised px-0.5 py-1 hover:border-faint min-[821px]:min-h-9"
              style={{ borderColor: picked === i ? color : 'var(--color-line)' }}
            >
              <TypeGlyph type={b.type} color={isOn ? 'var(--color-ink)' : 'var(--color-faint)'} />
              <span
                className="flex items-center gap-1 font-mono text-[11px] leading-none font-bold"
                style={{ color: isOn ? 'var(--color-ink)' : 'var(--color-faint)' }}
              >
                <span
                  aria-hidden="true"
                  className="size-2 flex-none rounded-[1px] border"
                  style={{
                    borderColor: isOn ? color : 'var(--color-faint)',
                    background: isOn ? color : 'transparent',
                  }}
                />
                {i + 1}
              </span>
            </button>
          );
        })}
        {Array.from({ length: Math.max(0, SLOTS - bands.length) }, (_, k) => (
          <span
            key={k}
            aria-hidden="true"
            className="flex min-w-0 flex-col items-center justify-end gap-1 rounded-[3px] border border-dashed border-line px-0.5 py-1 font-mono text-[11px] leading-none text-faint"
          >
            {bands.length + k + 1}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ the readout */

/** A band's reason, with its one line to remember highlighted. */
function Why({ band }: { band: ExampleBand }) {
  const at = band.hl ? band.why.indexOf(band.hl) : -1;
  if (!band.hl || at < 0) return <>{band.why}</>;
  return (
    <>
      {band.why.slice(0, at)}
      <mark className="hl">{band.hl}</mark>
      {band.why.slice(at + band.hl.length)}
    </>
  );
}

const settingsOf = (b: ExampleBand) =>
  [
    EQ_TYPE_NAMES[b.type],
    formatHz(b.freq),
    ...(hasGain(b.type) ? [formatDb(b.gain ?? 0)] : []),
    `Q ${qOf(b)}`,
  ].join(' · ');

/**
 * What the picked band is for, and what it adds where it sits: the band's own gain at its
 * frequency beside the whole curve's. When the two differ, another band is adding to it.
 */
function Readout({
  bands,
  color,
  state,
}: {
  bands: readonly ExampleBand[];
  color: string;
  state: BandState;
}) {
  const { on, picked, active } = state;
  const band = picked === null ? undefined : bands[picked];
  const isOn = picked !== null && (on[picked] ?? false);
  return (
    <p
      role="status"
      className="m-0 flex min-h-[92px] flex-col gap-1.5 rounded-[3px] bg-inset p-2.5 text-[14px] text-dim"
      style={{ boxShadow: `inset 2px 0 0 ${band && isOn ? color : 'var(--color-line)'}` }}
    >
      {band && picked !== null ? (
        <>
          <span className="font-mono text-[12px] text-ink">
            BAND {picked + 1} · {settingsOf(band)}
            {isOn ? '' : ' · OFF'}
          </span>
          <span>
            <Why band={band} />
          </span>
          <span className="font-mono text-[12px]">
            {isOn
              ? `At ${formatHz(band.freq)}: this band ${formatDb(r1(bandDb(band, band.freq)))}, the whole curve ${formatDb(r1(eqDb(active, band.freq)))}.`
              : `Off, so it adds nothing. On, it would add ${formatDb(r1(bandDb(band, band.freq)))} at ${formatHz(band.freq)}.`}
          </span>
        </>
      ) : (
        <span>
          Rest on a band, or tap its dot, to see what it is for. Tap its number to switch it off or
          on and watch the strong line move.
        </span>
      )}
    </p>
  );
}

/* ------------------------------------------------------------------ the settings table */

const TABLE_COLS = 'grid grid-cols-[18px_minmax(0,1fr)_54px_34px_28px] gap-x-2';

/** The settings of each band, like the row of numbers under an EQ's display. */
function BandTable({
  bands,
  color,
  state,
}: {
  bands: readonly ExampleBand[];
  color: string;
  state: BandState;
}) {
  const { on, picked, setPicked } = state;
  return (
    <div className="flex min-w-0 flex-col">
      <div className={`${TABLE_COLS} px-1.5 pb-1 font-mono text-[10px] tracking-[0.06em] text-dim`}>
        <span />
        <span>TYPE</span>
        <span className="text-right">FREQ</span>
        <span className="text-right">GAIN</span>
        <span className="text-right">Q</span>
      </div>
      {bands.map((b, i) => {
        const isOn = on[i] ?? false;
        const isPicked = picked === i;
        const text = isOn ? 'text-ink' : 'text-faint';
        return (
          <div
            key={i}
            data-band={i + 1}
            data-picked={isPicked}
            onPointerEnter={onHover(() => setPicked(i))}
            onClick={() => setPicked(i)}
            className={`${TABLE_COLS} cursor-pointer items-baseline border-t border-line px-1.5 py-1 font-mono text-[12px] ${
              isPicked ? 'bg-raised' : ''
            }`}
            style={
              isPicked
                ? { boxShadow: `inset 2px 0 0 ${isOn ? color : 'var(--color-faint)'}` }
                : undefined
            }
          >
            <span
              className="flex size-[18px] flex-none items-center justify-center self-center rounded-full border font-mono text-[10px] leading-none font-bold"
              style={{
                borderColor: isOn ? color : 'var(--color-faint)',
                background: isOn ? color : 'transparent',
                color: isOn ? 'var(--color-bg)' : 'var(--color-faint)',
              }}
            >
              {i + 1}
            </span>
            <span className={`truncate ${text}`}>{EQ_TYPE_NAMES[b.type]}</span>
            <span className={`text-right ${text}`}>{formatHz(b.freq)}</span>
            <span className={`text-right ${text}`}>
              {hasGain(b.type) ? formatDb(b.gain ?? 0).replace(' dB', '') : '–'}
            </span>
            <span className={`text-right ${text}`}>{qOf(b)}</span>
            <span
              className={`col-span-4 col-start-2 font-sans text-[13px] ${isOn ? 'text-dim' : 'text-faint'}`}
            >
              {b.job}
              {isOn ? '' : ' · off'}
            </span>
          </div>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ the card */

const CARD = '@container flex flex-col gap-3.5 rounded-[4px] border border-line bg-panel p-5';
const SIDE_BY_SIDE =
  'grid grid-cols-1 gap-4 @[680px]:grid-cols-[minmax(0,1fr)_280px] @[680px]:items-start';

const Swatch = ({ children }: { children: ReactNode }) => (
  <span className="flex items-center gap-1.5 text-[13px] text-dim">{children}</span>
);

/** What the lines in a display mean. */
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

/** The display, its switches and readout on the left; the settings table on the right. */
function Body({
  bands,
  spectrum,
  color,
  label,
  state,
  marks,
}: {
  bands: readonly ExampleBand[];
  spectrum: SpectrumModel;
  color: string;
  label: string;
  state: BandState;
  marks?: readonly Mark[];
}) {
  const readout = <Readout bands={bands} color={color} state={state} />;
  return (
    <div className={SIDE_BY_SIDE}>
      <div className="flex min-w-0 flex-col gap-2.5">
        <Display
          bands={bands}
          spectrum={spectrum}
          color={color}
          label={label}
          state={state}
          marks={marks}
        />
        <BandRow bands={bands} color={color} state={state} />
        {marks ? readout : <DisplayKey color={color} />}
      </div>
      {/*
        A worked example has four or five bands, so its table is short: the readout goes under
        it, rather than leaving the column beside the band row empty. The full display has eight
        rows, which already fill that column.
      */}
      {marks ? (
        <BandTable bands={bands} color={color} state={state} />
      ) : (
        <div className="flex min-w-0 flex-col gap-2.5">
          <BandTable bands={bands} color={color} state={state} />
          {readout}
        </div>
      )}
    </div>
  );
}

/** "bands 2 and 8", "band 3", "no bands". */
function bandList(indexes: readonly number[]): string {
  const n = indexes.map((i) => `${i + 1}`);
  if (n.length === 0) return 'no bands';
  if (n.length === 1) return `band ${n[0]}`;
  return `bands ${n.slice(0, -1).join(', ')} and ${n.at(-1)}`;
}

/* ------------------------------------------------------------------ reading the display */

export interface EqDisplayExplorerProps {
  bands: readonly ExampleBand[];
  spectrum: SpectrumModel;
  spectrumIs: string;
  /** The wide band and the narrow band inside it, as positions in `bands`. */
  overlap: { wide: number; narrow: number };
  marks: readonly Mark[];
  /** How many bands the worked settings use, fewest and most, for the caption. */
  typical: readonly [fewest: number, most: number];
}

/**
 * "Reading an EQ display": all eight bands of an EQ Eight on one display, each one a switch, with
 * lettered marks for the axes, the dots, the summed curve and the spectrum.
 */
export function EqDisplayExplorer({
  bands,
  spectrum,
  spectrumIs,
  overlap,
  marks,
  typical,
}: EqDisplayExplorerProps) {
  const state = useBands(bands, overlap.narrow);
  const { on, active } = state;
  const wide = bands[overlap.wide];
  const narrow = bands[overlap.narrow];
  if (!wide || !narrow) return null;

  const count = COUNT_WORDS[bands.length] ?? `${bands.length}`;
  const onCount = on.filter(Boolean).length;
  const alone = (b: ExampleBand) => r1(bandDb(b, narrow.freq));
  const label = `A parametric EQ display with ${count} bands, as on EQ Eight. Across is frequency on a log scale, labelled 20, 50, 100, 200 and 500 hertz, then 1, 2, 5, 10 and 20 kilohertz, so every octave is the same width. Up is gain, from minus 15 to plus 15 dB, with 0 dB, no change, in the middle. Behind the curves is the spectrum of the sound, ${spectrumIs}: a filled shape for the sound going in and a thin line for the sound coming out. ${count.charAt(0).toUpperCase()}${count.slice(1)} numbered dots mark the ${count} bands; ${onCount} of them are switched on. ${bands.map((b, i) => spokenBand(b, i, on[i])).join('. ')}. Each band's own curve is drawn faintly and the sum of the bands that are on is drawn strongly. Where bands overlap they add: at ${spokenHz(narrow.freq)} the wide boost alone reads ${spokenDb(alone(wide))}, the narrow cut alone ${spokenDb(alone(narrow))}, and the summed curve reads ${spokenDb(r1(eqDb(active, narrow.freq)))}.`;

  // The caption's numbers describe the drawing as it first shows, so they are worked out from
  // the data's own switches, not from the reader's.
  const starting = bands.filter((b) => !b.off);
  const waiting = bands.flatMap((b, i) => (b.off ? [i] : []));
  const together = r1(eqDb(starting, narrow.freq));
  const withoutWide = r1(
    eqDb(
      starting.filter((b) => b !== wide),
      narrow.freq,
    ),
  );

  return (
    <section aria-label="Reading an EQ display" className={CARD}>
      <p className="label">Reading an EQ display · switch the bands</p>
      <Body
        bands={bands}
        spectrum={spectrum}
        color="var(--color-amber)"
        label={label}
        state={state}
        marks={marks}
      />
      <ol className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(min(250px,100%),1fr))] gap-x-5 gap-y-2.5 p-0">
        {marks.map((m) => (
          <li key={m.tag} className="flex gap-2 text-[14px]">
            <MarkChip tag={m.tag} style={{ marginTop: 2 }} />
            <span className="min-w-0 text-dim">
              <Name>{m.name}</Name> {m.text}
            </span>
          </li>
        ))}
      </ol>
      <Caption>
        <Name>Bands add.</Name> Band {overlap.narrow + 1} sits inside band {overlap.wide + 1}, so at{' '}
        {formatHz(narrow.freq)} the curve reads {formatDb(together)}, not{' '}
        {formatDb(narrow.gain ?? 0)}. Switch band {overlap.wide + 1} off and it reads{' '}
        {formatDb(withoutWide)}. <Name>You rarely need all eight:</Name> here {bandList(waiting)}{' '}
        wait switched off, and the worked settings further down use {typical[0]} to {typical[1]}.
        Every line across is 3 dB; every line down is one step of 10, 100 or 1,000 Hz.
      </Caption>
    </section>
  );
}

/* ------------------------------------------------------------------ worked examples */

/** One part's display. Keyed by part where it is used, so its switches start fresh each time. */
function ExampleBody({ ex }: { ex: EqExample }) {
  const state = useBands(ex.bands, 0);
  const { on, active } = state;
  const label = `Worked example: EQ settings for the ${ex.name.toLowerCase()}, on an EQ display from 20 hertz to 20 kilohertz and from minus 15 to plus 15 dB. Behind the curve is the spectrum of ${ex.spectrumIs}. ${ex.bands.map((b, i) => `${spokenBand(b, i, on[i])}. ${b.why}`).join(' ')} The summed curve reads ${ex.bands.map((b) => `${spokenDb(r1(eqDb(active, b.freq)))} at ${spokenHz(b.freq)}`).join(', ')}. ${ex.note}`;
  return (
    <>
      <Body bands={ex.bands} spectrum={ex.spectrum} color={ex.color} label={label} state={state} />
      <Caption>
        <Name>Behind the curve:</Name> {ex.spectrumIs}. {ex.note}
      </Caption>
    </>
  );
}

/**
 * The six worked settings in one card: pick a part, then switch its bands to see what each one
 * is doing.
 */
export function EqExamplesExplorer({ examples }: { examples: readonly EqExample[] }) {
  const [part, setPart] = useState(examples[0]?.id);
  const ex = examples.find((e) => e.id === part) ?? examples[0];
  if (!ex) return null;
  return (
    <section aria-label="Worked examples" className={CARD}>
      <p className="label">Worked examples · pick a part</p>
      <div role="group" aria-label="Part" className="flex flex-wrap gap-[3px]">
        {examples.map((e) => (
          <OptionButton
            key={e.id}
            on={e.id === ex.id}
            color={e.color}
            onClick={() => setPart(e.id)}
          >
            {e.name}
          </OptionButton>
        ))}
      </div>
      <ExampleBody key={ex.id} ex={ex} />
    </section>
  );
}
