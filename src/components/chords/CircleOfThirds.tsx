/**
 * @file src/components/chords/CircleOfThirds.tsx
 * @author Asifur Rahman
 * @description The Circle view of the Chords page. Exports `CircleOfThirds`: the seven notes
 * of the key round a circle, a third apart, in the workspace, and the chord it builds in the
 * guide. Tap a note to build and hear the chord that starts there, grow it up to a 13th, swap
 * its 3rd for a sus2 or sus4, and swap it for the chord one step either way.
 *
 * It follows the key and scale in the transport, and lights the notes held on a connected MIDI
 * instrument.
 */
'use client';

import { useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { Button, Columns, Label, Panel, PlayGlyph, Segmented } from '@/components/v3';
import { CIRCLE_COPY as COPY, CIRCLE_SECTION } from '@/content/circleOfThirds';
import { midiLabel } from '@/theory/notes';
import {
  CIRCLE_SIZES,
  CIRCLE_SWAPS,
  circleChord,
  circleNeighbours,
  circleOfThirds,
  circlePositionsOf,
  circleSwapBlock,
  type CircleNeighbour,
  type CircleRole,
  type CircleSize,
  type CircleSwap,
} from '@/theory/circleOfThirds';
import { useMidiInput } from '@/store/midiInput';
import { previewChord, previewSequence } from '@/audio/engine';
import { useKey } from './useKey';

const SIZE_OPTIONS = CIRCLE_SIZES.map((s) => ({ value: s, label: COPY.sizes[s] }));

// The drawing's own units: a 360 square with the notes on a ring round the middle.
const VIEW = 360;
/** Shorter than it is wide: nothing is drawn under the lowest numerals. */
const VIEW_HEIGHT = 344;
const MID = VIEW / 2;
const RING = 118;
/** Rings inside the note ring for the two neighbouring chords. */
const ABOVE_RING = 84;
const BELOW_RING = 74;
/** The dashed arc from a sus chord's root back to its 2nd or 4th: outside the notes' centres. */
const SWAP_RING = 135;
/** Roman numerals sit outside the notes. */
const NUMERAL_RING = 160;
/** The "a third up" arrow runs outside the first step of the circle. */
const ARROW_RING = 153;

/** Rounded, so the server and the browser print the same number. */
const round = (n: number): number => Math.round(n * 100) / 100;
/** Degrees round the drawing for a place on the circle. Place 0 is at the top; clockwise. */
const angleOf = (place: number): number => -90 + (place * 360) / 7;
/** The point `r` from the middle at `deg` degrees. */
function point(deg: number, r: number): readonly [number, number] {
  const a = (deg * Math.PI) / 180;
  return [round(MID + r * Math.cos(a)), round(MID + r * Math.sin(a))];
}
/** An SVG arc clockwise from `fromDeg` to `toDeg` at radius `r`. */
function arc(fromDeg: number, toDeg: number, r: number): string {
  const [x0, y0] = point(fromDeg, r);
  const [x1, y1] = point(toDeg, r);
  return `M${x0} ${y0}A${r} ${r} 0 ${toDeg - fromDeg > 180 ? 1 : 0} 1 ${x1} ${y1}`;
}
/** The arc through a run of neighbouring places, first to last. */
const arcOver = (places: readonly number[], r: number): string =>
  arc(angleOf(places[0] ?? 0), angleOf((places[0] ?? 0) + places.length - 1), r);

/** The chord name shrinks as it gets longer, so it always fits inside the rings. */
function nameSize(name: string): number {
  const n = name.length;
  return n <= 2 ? 46 : n <= 4 ? 38 : n <= 6 ? 30 : n <= 8 ? 24 : 19;
}

const PLACES = [0, 1, 2, 3, 4, 5, 6] as const;

/**
 * The sus switch: a radio group like `Segmented`, but a sus that is not offered on this note is
 * a disabled radio, described by the line that says why.
 */
function SwapSwitch({
  value,
  onChange,
  blocked,
}: {
  value: CircleSwap;
  onChange: (swap: CircleSwap) => void;
  /** The id of the line that says why, for each swap that is not offered. */
  blocked: Partial<Record<CircleSwap, string>>;
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const open = CIRCLE_SWAPS.filter((s) => !blocked[s]);
  const onKey = (e: KeyboardEvent) => {
    const dir =
      e.key === 'ArrowRight' || e.key === 'ArrowDown'
        ? 1
        : e.key === 'ArrowLeft' || e.key === 'ArrowUp'
          ? -1
          : 0;
    if (!dir) return;
    e.preventDefault();
    // Arrow keys skip the swaps that are not offered.
    const next = open[(open.indexOf(value) + dir + open.length) % open.length] ?? 'third';
    onChange(next);
    refs.current[CIRCLE_SWAPS.indexOf(next)]?.focus();
  };
  return (
    <div className="flex flex-none items-center gap-2">
      <span aria-hidden="true" className="v3-label whitespace-nowrap">
        {COPY.swapLabel}
      </span>
      <div
        role="radiogroup"
        aria-label={COPY.swapLabel}
        onKeyDown={onKey}
        className="v3-segs inline-flex flex-none overflow-hidden rounded border border-line-strong"
      >
        {CIRCLE_SWAPS.map((s, i) => {
          const on = s === value;
          return (
            <button
              key={s}
              ref={(el) => {
                refs.current[i] = el;
              }}
              type="button"
              role="radio"
              aria-checked={on}
              disabled={!!blocked[s]}
              aria-describedby={blocked[s]}
              tabIndex={on ? 0 : -1}
              onClick={() => onChange(s)}
              className={`v3-seg h-7 border-l border-line-strong px-2.5 font-mono text-[12.5px] whitespace-nowrap first:border-l-0 disabled:cursor-not-allowed disabled:bg-panel disabled:text-faint/60 disabled:line-through ${
                on
                  ? 'bg-amber font-semibold text-on-amber'
                  : 'bg-raised font-medium text-dim hover:text-ink'
              }`}
            >
              {COPY.swaps[s]}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** The circle of thirds for the current key, as a playable chord builder. */
export function CircleOfThirds() {
  const k = useKey();
  const held = useMidiInput((s) => s.held);
  const midiReady = useMidiInput((s) => s.status === 'ready');
  const [place, setPlace] = useState(0);
  const [size, setSize] = useState<CircleSize>(3);
  const [swap, setSwap] = useState<CircleSwap>('third');
  const reasonId = useId();

  const { root, scale } = k;
  const model = useMemo(() => {
    const circle = circleOfThirds(root, scale);
    if (circle.length !== 7) return null;
    return {
      circle,
      // The chord each note would start at this size: its name for the button, its numeral
      // for the marking beside it.
      starts: circle.map((n) => circleChord(root, scale, n.position, size, swap).chord),
      here: circleChord(root, scale, place, size, swap),
      ...circleNeighbours(root, scale, place, size, swap),
      blocks: {
        sus2: circleSwapBlock(root, scale, place, size, 'sus2'),
        sus4: circleSwapBlock(root, scale, place, size, 'sus4'),
      },
    };
  }, [root, scale, place, size, swap]);

  const title = `${CIRCLE_SECTION.title} ${k.title}`;
  if (!model) {
    return (
      <Columns>
        <Panel title={title} color="var(--color-violet)" grow>
          <p className="rounded border border-dashed border-line-strong p-3 text-[13.5px] text-pretty text-dim">
            {COPY.noCircle(scale.name, scale.intervals.length)}
          </p>
        </Panel>
      </Columns>
    );
  }

  const { circle, starts, here, below, above, blocks } = model;
  const chord = here.chord;
  const heldPlaces = circlePositionsOf(circle, held);
  const pianoRoll = chord.midi.map((m, i) => midiLabel(m, chord.noteNames[i] ?? '')).join(' ');
  const toneOf = (role: CircleRole) => chord.tones[here.roles.indexOf(role)] ?? '';
  const thirdName = here.dropped === null ? '' : (circle[here.dropped]?.name ?? '');
  const swapRole = here.swap === 'sus2' ? '2nd' : '4th';
  const swapText =
    here.swapped === null
      ? null
      : COPY.swapNote(circle[here.swapped]?.name ?? '', swapRole, thirdName);
  const reasons = (['sus2', 'sus4'] as const).flatMap((s) => {
    const b = blocks[s];
    return b ? [{ swap: s, id: `${reasonId}-${s}`, text: COPY.swapBlocked(b, chord.root) }] : [];
  });

  /**
   * Move the chord to a place, size and swap, and play it. A sus that is not offered there
   * goes back to the 3rd.
   */
  const select = (nextPlace: number, nextSize: CircleSize = size, nextSwap: CircleSwap = swap) => {
    const s = circleSwapBlock(root, scale, nextPlace, nextSize, nextSwap) ? 'third' : nextSwap;
    setPlace(nextPlace);
    setSize(nextSize);
    setSwap(s);
    previewChord(circleChord(root, scale, nextPlace, nextSize, s).chord.midi);
  };

  // The notes on the run round the circle (the 2nd or 4th of a sus steps off it), by how many
  // places they are past the root, split where the run breaks.
  const offsetOf = (q: number) => (q - here.position + 7) % 7;
  const onRun = here.positions.filter((q) => q !== here.swapped).map(offsetOf);
  const runs: number[][] = [];
  for (const o of [...onRun].sort((a, b) => a - b)) {
    const last = runs.at(-1);
    if (last && last.at(-1) === o - 1) last.push(o);
    else runs.push([o]);
  }

  const [arrowX, arrowY] = point(angleOf(1) - 15, ARROW_RING);
  const [labelX, labelY] = point(angleOf(0.5), ARROW_RING + 13);

  const neighbourArc = (n: CircleNeighbour, r: number, className: string) => (
    <g className={className}>
      <path
        d={arcOver(n.positions, r)}
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.55"
      />
      {n.positions.map((_, i) => {
        const [x, y] = point(angleOf((n.positions[0] ?? 0) + i), r);
        return <circle key={i} cx={x} cy={y} r="4.5" fill="currentColor" />;
      })}
    </g>
  );

  const swapButton = (n: CircleNeighbour, direction: string, colour: string) => (
    <button
      type="button"
      aria-label={`${COPY.swap(n.chord.name)}: ${COPY.shares(n.shared)}`}
      onClick={() => select(n.position, size, 'third')}
      className="flex min-h-[44px] min-w-0 items-stretch gap-2.5 rounded border border-line bg-inset/60 p-2.5 text-left transition-colors hover:border-line-strong active:scale-[0.98] motion-reduce:transition-none"
    >
      <span
        aria-hidden="true"
        className="w-1.5 shrink-0 rounded-[2px]"
        style={{ background: colour }}
      />
      <span className="flex min-w-0 flex-col gap-0.5">
        <span
          className="font-mono text-[10.5px] tracking-[0.1em] whitespace-nowrap uppercase"
          style={{ color: colour }}
        >
          {direction}
        </span>
        <span className="text-[14px] font-semibold whitespace-nowrap text-ink">
          {COPY.swap(n.chord.name)}
        </span>
        <span className="text-[12.5px] text-pretty text-dim">{COPY.shares(n.shared)}</span>
      </span>
    </button>
  );

  const guide = (
    <Panel
      title={COPY.chordPanel}
      color="var(--color-violet)"
      meta={<span className="normal-case">{chord.roman}</span>}
      grow
      bodyClassName="[&>*]:flex-none"
    >
      <div className="flex flex-col gap-1">
        <span className="text-[28px] leading-none font-semibold tracking-[-0.02em] whitespace-nowrap text-ink">
          {chord.name}
        </span>
        <span className="mt-1.5 text-[13px] text-dim">{COPY.draw}</span>
        <span className="font-mono text-[14px] font-semibold text-amber-text">{pianoRoll}</span>
        {here.fallback ? (
          <span className="text-[13px] text-pretty text-dim">
            {COPY.fallback(here.fallback, chord.root, toneOf('5th'), here.size)}
          </span>
        ) : null}
        {here.clash ? (
          <span className="text-[13px] text-pretty text-dim">{COPY.clash(here.size)}</span>
        ) : null}
        {here.swap !== 'third' ? (
          <span className="text-[13px] text-pretty text-dim">{COPY.susLine}</span>
        ) : null}
        {reasons.map((r) => (
          <span key={r.swap} id={r.id} className="text-[13px] text-pretty text-faint">
            {r.text}
          </span>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <Button variant="primary" onClick={() => previewChord(chord.midi, 1.6)}>
          <PlayGlyph />
          {COPY.play(chord.name)}
        </Button>
        <Button
          onClick={() =>
            previewSequence(
              chord.midi.map((m) => [m]),
              0.22,
              0.5,
            )
          }
        >
          {COPY.arpeggio}
        </Button>
      </div>

      <div role="group" aria-label={COPY.swapTitle} className="flex flex-col gap-1.5">
        <Label>{COPY.swapTitle}</Label>
        <div className="grid grid-cols-1 gap-1.5 min-[480px]:max-[1179px]:grid-cols-2">
          {swapButton(below, COPY.below, 'var(--color-pink)')}
          {swapButton(above, COPY.above, 'var(--color-blue)')}
        </div>
      </div>

      <div className="flex flex-col gap-1.5 border-t border-line pt-3">
        <h3 className="v3-label">{COPY.howToTitle}</h3>
        <ol className="flex flex-col gap-1.5">
          {COPY.howTo(k.title).map((line) => (
            <li key={line.lead} className="text-[13.5px] leading-relaxed text-pretty text-dim">
              <span className="mr-1.5 font-mono text-[10.5px] tracking-[0.1em] whitespace-nowrap text-amber-text uppercase">
                {line.lead}
              </span>
              {line.body}
            </li>
          ))}
        </ol>
      </div>

      <p className="sr-only" aria-live="polite">
        {COPY.status(chord.name, chord.roman, chord.tones)}
      </p>
    </Panel>
  );

  return (
    <Columns guide={guide}>
      <Panel title={title} color="var(--color-violet)" grow bodyClassName="items-center">
        <div className="flex w-full flex-wrap items-center justify-between gap-2">
          <p className="min-w-0 flex-[1_1_260px] text-[13.5px] text-pretty text-dim">
            {CIRCLE_SECTION.intro}
          </p>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <Segmented
              label={COPY.sizeLabel}
              items={SIZE_OPTIONS}
              value={size}
              onChange={(s) => select(place, s)}
              size="sm"
            />
            <SwapSwitch
              value={here.swap}
              onChange={(s) => select(place, size, s)}
              blocked={Object.fromEntries(reasons.map((r) => [r.swap, r.id]))}
            />
          </div>
        </div>
        {/*
          The drawing takes the height that is left on a desktop screen and keeps its shape; on a
          smaller screen it takes the width. The inner box is a container too, so the note names
          scale with the drawing.
        */}
        <div className="flex aspect-[360/344] w-full max-w-[470px] items-center justify-center [container-type:size] min-[1180px]:aspect-auto min-[1180px]:max-w-none min-[1180px]:min-h-[300px] min-[1180px]:flex-1">
          <div className="@container relative aspect-[360/344] w-[min(100cqw,calc(100cqh*360/344))]">
            <svg
              role="img"
              aria-label={COPY.imgLabel(
                k.title,
                circle.map((n) => n.name),
                chord.name,
                chord.roman,
                chord.tones,
                below.chord.name,
                above.chord.name,
                swapText,
              )}
              viewBox={`0 0 ${VIEW} ${VIEW_HEIGHT}`}
              className="absolute inset-0 size-full"
            >
              <circle
                cx={MID}
                cy={MID}
                r={RING}
                fill="none"
                className="stroke-line"
                strokeWidth="2"
              />

              {/* The chord: a band through its notes, so "neighbours" is something you can see.
                  A sus leaves out the 3rd, so the band breaks there. */}
              {runs.map((run) => (
                <path
                  key={run[0]}
                  d={arcOver(
                    run.map((o) => here.position + o),
                    RING,
                  )}
                  fill="none"
                  className="stroke-amber"
                  strokeWidth="22"
                  strokeLinecap="round"
                  opacity="0.3"
                />
              ))}

              {/* A sus steps off the run: a dashed arc from the root back to its 2nd or 4th. */}
              {here.swapped !== null ? (
                <path
                  d={arc(
                    angleOf(here.position + offsetOf(here.swapped) - 7) + 10,
                    angleOf(here.position) - 10,
                    SWAP_RING,
                  )}
                  fill="none"
                  className="stroke-amber"
                  strokeWidth="2"
                  strokeDasharray="5 5"
                  strokeLinecap="round"
                />
              ) : null}

              {/* Every step round the ring points the same way: clockwise, a third up. */}
              {PLACES.map((p) => {
                const deg = angleOf(p + 0.5);
                const [x, y] = point(deg, RING);
                // Lit between two notes of the run: a third up inside the chord.
                const o = offsetOf(p);
                const inChord = o < 6 && onRun.includes(o) && onRun.includes(o + 1);
                return (
                  <path
                    key={p}
                    d="M-4 -6L4 0L-4 6"
                    transform={`translate(${x} ${y}) rotate(${round(deg + 90)})`}
                    fill="none"
                    className={inChord ? 'stroke-amber' : 'stroke-faint'}
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                );
              })}

              {/* The first step, named. */}
              <g className="text-dim">
                <path
                  d={arc(angleOf(0) + 14, angleOf(1) - 15, ARROW_RING)}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
                <path
                  d="M-5 -5L1 0L-5 5"
                  transform={`translate(${arrowX} ${arrowY}) rotate(${round(angleOf(1) - 15 + 90)})`}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* One line higher than the arc's midpoint: both lines then sit above the arc as it
                    curves down towards the arrowhead, instead of the second line crossing it. */}
                <text
                  x={labelX}
                  y={round(labelY - 14)}
                  fill="currentColor"
                  className="font-mono text-[12px]"
                >
                  <tspan x={labelX}>{COPY.thirdUp}</tspan>
                  <tspan x={labelX} dy="14">
                    {COPY.thirdUpHint}
                  </tspan>
                </text>
              </g>

              {neighbourArc(above, ABOVE_RING, 'text-blue')}
              {neighbourArc(below, BELOW_RING, 'text-pink')}

              {/* Which chord starts on each note. */}
              {circle.map((n) => {
                const [x, y] = point(angleOf(n.position), NUMERAL_RING);
                const on = n.position === here.position;
                return (
                  <text
                    key={n.position}
                    x={x}
                    y={y}
                    textAnchor="middle"
                    dominantBaseline="central"
                    className={`font-mono text-[13px] ${on ? 'fill-amber font-bold' : 'fill-dim'}`}
                  >
                    {starts[n.position]?.roman}
                  </text>
                );
              })}

              <text
                x={MID}
                y={MID - 30}
                textAnchor="middle"
                className="fill-amber font-mono text-[15px]"
              >
                {chord.roman}
              </text>
              <text
                x={MID}
                y={MID + 12}
                textAnchor="middle"
                className="fill-ink font-display font-medium"
                style={{ fontSize: nameSize(chord.name), letterSpacing: '-0.02em' }}
                // Names from unusual scales can run long; squeeze those to the space inside the rings.
                textLength={chord.name.length > 10 ? 128 : undefined}
                lengthAdjust="spacingAndGlyphs"
              >
                {chord.name}
              </text>
              <text
                x={MID}
                y={MID + 36}
                textAnchor="middle"
                className="fill-dim font-mono text-[12px]"
                style={{ letterSpacing: '0.1em' }}
              >
                {chord.tones.join(' ')}
              </text>
            </svg>

            {circle.map((n) => {
              const [x, y] = point(angleOf(n.position), RING);
              const index = here.positions.indexOf(n.position);
              const lit = index >= 0;
              const swapped = n.position === here.swapped;
              const dropped = n.position === here.dropped;
              const roleKey = lit ? here.roles[index] : dropped ? '3rd' : undefined;
              const role = roleKey ? COPY.roles[roleKey] : null;
              const start = starts[n.position];
              const isHeld = heldPlaces.includes(n.position);
              return (
                <button
                  key={n.position}
                  type="button"
                  aria-pressed={n.position === here.position}
                  aria-label={COPY.noteLabel(
                    n.name,
                    start?.name ?? n.name,
                    start?.roman ?? '',
                    dropped ? null : role,
                    chord.name,
                    isHeld,
                    dropped,
                  )}
                  data-held={isHeld ? 'true' : undefined}
                  onClick={() => select(n.position)}
                  className={`absolute flex aspect-square w-[15%] min-w-[44px] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center gap-[0.5cqw] rounded-full border-2 font-mono leading-none transition-colors active:scale-[0.96] data-held:shadow-[0_0_0_4px_var(--color-green)] motion-reduce:transition-none ${
                    swapped
                      ? 'border-dashed border-amber bg-[color-mix(in_srgb,var(--color-amber)_22%,var(--color-raised))] text-amber-text'
                      : lit
                        ? 'border-amber bg-amber text-on-amber'
                        : dropped
                          ? 'border-dashed border-faint bg-panel text-faint'
                          : 'border-line-strong bg-raised text-ink hover:border-faint'
                  }`}
                  style={{
                    left: `${round((x / VIEW) * 100)}%`,
                    top: `${round((y / VIEW_HEIGHT) * 100)}%`,
                  }}
                >
                  <span
                    className={`text-[clamp(15px,4.6cqw,20px)] font-bold ${dropped ? 'line-through' : ''}`}
                  >
                    {n.name}
                  </span>
                  {role ? (
                    <span
                      className={`text-[clamp(8px,2.6cqw,11px)] font-semibold tracking-[0.04em] uppercase ${dropped ? 'line-through' : ''}`}
                    >
                      {role}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>
        {midiReady ? <p className="text-[13px] text-dim">{COPY.held}</p> : null}
      </Panel>
    </Columns>
  );
}
