/**
 * @file src/components/drums/GridDemos.tsx
 * @author Asifur Rahman
 * @description Two rhythm teaching panels for the Drums page's Grid basics view: GridDemoPanel
 * (one bar cut into 1/4, 1/8, 1/16, 1/32 or triplets) and SyncopationPanel (six off-beat shapes
 * that can be copied to the clap row). Both play through the grid demo in src/audio/gridDemo.ts.
 */
'use client';

import Link from 'next/link';
import { useState } from 'react';
import { beatLabels, stepLabel } from '@/theory/position';
import { Button, Panel } from '@/components/v3';
import {
  DEFAULT_GRID,
  DEFAULT_SYNCOPATION,
  DRUMS_VIEW_COPY,
  GRID_OPTIONS,
  GRID_PANEL,
  SYNCOPATION,
  SYNCOPATION_OPTIONS,
  syncopationCount,
} from '@/content/drums';
import { isBeatStep, stepsPerBeat, stopGridDemo, toggleGridDemo } from '@/audio/gridDemo';
import { DemoPlayhead, useGridDemoId } from '@/components/rhythm/DemoPlayhead';
import { useDrums } from '@/store/drums';

const EMPTY = 'var(--color-inset)';
const KICK = 'var(--color-step)';
const LINK = 'text-amber-text underline underline-offset-2 hover:text-amber';

/** The beat ruler above a one-bar row, like Live's: 1, 1.2, 1.3, 1.4. The only position label. */
function BeatLabels() {
  return (
    <div
      aria-hidden="true"
      className="grid grid-cols-4 gap-[2px] font-mono text-[11px] text-faint tabular-nums sm:gap-[3px]"
    >
      {beatLabels(1).map((b) => (
        <span key={b}>{b}</span>
      ))}
    </div>
  );
}

function Swatch({ color, children }: { color: string; children: string }) {
  return (
    <span className="flex items-center gap-1.5 whitespace-nowrap">
      <span aria-hidden="true" className="size-3 rounded-[2px]" style={{ background: color }} />
      {children}
    </span>
  );
}

/** The panel's play button: amber, "Stop" while its demo plays. */
function DemoPlay({
  playing,
  onClick,
  children,
}: {
  playing: boolean;
  onClick: () => void;
  children: string;
}) {
  return (
    <Button
      variant="primary"
      aria-pressed={playing}
      onClick={onClick}
      className="ml-auto max-[759px]:h-11"
    >
      {playing ? 'Stop' : children}
    </Button>
  );
}

/** A row of toggle buttons, one pressed. Wraps whole buttons on narrow panels. */
function Picker({
  label,
  items,
  value,
  onPick,
}: {
  label: string;
  items: readonly { label: string }[];
  value: number;
  onPick: (i: number) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-1">
      {items.map((o, i) => (
        <Button
          key={o.label}
          size="sm"
          pressed={i === value}
          onClick={() => onPick(i)}
          className="max-[759px]:h-11"
        >
          {o.label}
        </Button>
      ))}
    </div>
  );
}

/** One bar sliced into 1/4, 1/8, 1/16, 1/32 or triplets, with a two-bar listen. */
export function GridDemoPanel() {
  const [sel, setSel] = useState(DEFAULT_GRID);
  const running = useGridDemoId();
  const g = GRID_OPTIONS[sel]!;
  const playing = running === 'grid';
  const per = stepsPerBeat(g.steps);

  // Changing the grid stops the sound, so what you hear always matches the drawing.
  const pick = (i: number) => {
    if (playing) stopGridDemo();
    setSel(i);
  };

  return (
    <Panel
      title={GRID_PANEL.title}
      color="var(--color-blue)"
      meta={`One bar · ${g.steps} steps`}
      className="flex-none"
      scroll={false}
    >
      <div className="flex flex-wrap items-center gap-2">
        <Picker label="Grid size" items={GRID_OPTIONS} value={sel} onPick={pick} />
        <DemoPlay
          playing={playing}
          onClick={() => toggleGridDemo('grid', { kind: 'grid', steps: g.steps })}
        >
          {GRID_PANEL.play}
        </DemoPlay>
      </div>

      <div className="flex flex-col gap-1 rounded border border-line bg-well p-2.5">
        <BeatLabels />
        <div
          role="img"
          aria-label={`One bar on the ${g.label} grid: ${g.steps} steps, ${per} per beat, with the beats highlighted.`}
          className="relative flex gap-[2px] sm:gap-[3px]"
        >
          {Array.from({ length: g.steps }, (_, i) => (
            <div
              key={i}
              className="h-9 min-w-0 flex-1 rounded-[2px]"
              style={{ background: isBeatStep(i, g.steps) ? 'var(--color-blue)' : '#3E5A6E' }}
            />
          ))}
          <DemoPlayhead id="grid" />
        </div>
      </div>
      <p className="text-[14px] leading-relaxed text-pretty text-ink">
        {g.what} <span className="text-dim">{g.use}</span>
      </p>
    </Panel>
  );
}

/** Six syncopation shapes on the 1/16 grid, played as a clap over a kick and hats. */
export function SyncopationPanel() {
  const [sel, setSel] = useState(DEFAULT_SYNCOPATION);
  const [added, setAdded] = useState(false);
  const running = useGridDemoId();
  const sy = SYNCOPATION_OPTIONS[sel]!;
  const playing = running === 'sync';

  const pick = (i: number) => {
    if (playing) stopGridDemo();
    setSel(i);
    setAdded(false);
  };

  const toClap = () => {
    stopGridDemo();
    useDrums.getState().setRowRhythm('cl', sy.hits);
    setAdded(true);
  };

  return (
    // Not grown: the panel ends under its last line instead of carrying a blank band. On a short
    // screen it still shrinks to the column and its body scrolls.
    <Panel title={SYNCOPATION.title} color="var(--color-pink)" meta={SYNCOPATION.meta}>
      <div className="flex flex-wrap items-start gap-x-4 gap-y-2">
        <p className="min-w-[260px] flex-1 text-[14px] leading-relaxed text-pretty text-dim">
          <b className="font-semibold text-ink">{SYNCOPATION.lead}</b> {SYNCOPATION.body}
        </p>
        <DemoPlay
          playing={playing}
          onClick={() => toggleGridDemo('sync', { kind: 'perc', hits: sy.hits })}
        >
          {SYNCOPATION.play}
        </DemoPlay>
      </div>
      <Picker label="Syncopation" items={SYNCOPATION_OPTIONS} value={sel} onPick={pick} />

      <div className="flex flex-col gap-1.5 rounded border border-line bg-well p-2.5">
        <BeatLabels />
        <div
          role="img"
          aria-label={`${sy.label} on the 1/16 grid. Notes at ${sy.hits.map(stepLabel).join(', ')} (bar.beat.sixteenth). The kick plays every beat.`}
          className="relative flex gap-[2px] sm:gap-[3px]"
        >
          {Array.from({ length: 16 }, (_, i) => {
            const hit = sy.hits.includes(i);
            const beat = i % 4 === 0;
            const bg = hit
              ? beat
                ? 'var(--color-amber)'
                : 'var(--color-pink)'
              : beat
                ? KICK
                : EMPTY;
            return (
              <div
                key={i}
                className="h-9 min-w-0 flex-1 rounded-[2px]"
                style={{ background: bg }}
              />
            );
          })}
          <DemoPlayhead id="sync" />
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-dim">
          <Swatch color="var(--color-amber)">{SYNCOPATION.legend.onBeat}</Swatch>
          <Swatch color="var(--color-pink)">{SYNCOPATION.legend.between}</Swatch>
          <Swatch color={KICK}>{SYNCOPATION.legend.kick}</Swatch>
        </div>
      </div>
      <p className="text-[14px] leading-relaxed text-pretty text-ink">{sy.what}</p>
      <p className="text-[13.5px] leading-relaxed text-pretty text-dim">
        {SYNCOPATION.countExplainer} {SYNCOPATION.countPrefix}{' '}
        <span className="font-mono text-[13px] whitespace-nowrap text-ink max-[420px]:whitespace-normal">
          {syncopationCount(sy.hits)}
        </span>
      </p>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <Button size="sm" onClick={toClap} className="max-[759px]:h-11">
          {SYNCOPATION.toClap}
        </Button>
        <Link href="/chords?view=builder" className={`text-[13.5px] text-pretty ${LINK}`}>
          {SYNCOPATION.link}
        </Link>
      </div>
      <p aria-live="polite" className="text-[13.5px] text-pretty text-dim">
        {added ? (
          <>
            {SYNCOPATION.toClapDone}{' '}
            <Link href="/drums" className={LINK}>
              {DRUMS_VIEW_COPY.gridBasics.toSequencer}
            </Link>
          </>
        ) : null}
      </p>
    </Panel>
  );
}
