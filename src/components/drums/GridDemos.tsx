/**
 * @file src/components/drums/GridDemos.tsx
 * @author Asifur Rahman
 * @description Two rhythm teaching panels for the Drums page: GridDemoPanel (one bar cut into 1/4,
 * 1/8, 1/16, 1/32 or triplets) and SyncopationPanel (six off-beat shapes that can be copied to the
 * clap row). Both play through the grid demo in src/audio/gridDemo.ts.
 */
'use client';

import Link from 'next/link';
import { beatLabels, stepLabel } from '@/theory/position';
import { useState } from 'react';
import { Panel } from '@/components/ui/Panel';
import { OptionButton } from '@/components/ui/OptionButton';
import {
  DEFAULT_GRID,
  DEFAULT_SYNCOPATION,
  GRID_OPTIONS,
  GRID_PANEL,
  SYNCOPATION,
  SYNCOPATION_OPTIONS,
  syncopationCount,
} from '@/content/drums';
import { isBeatStep, stepsPerBeat, stopGridDemo, toggleGridDemo } from '@/audio/gridDemo';
import { DemoButton, DemoPlayhead, useGridDemoId } from '@/components/rhythm/DemoPlayhead';
import { useDrums } from '@/store/drums';

const EMPTY = '#2E2E2E';
const KICK = 'var(--color-step)';

/** The beat ruler above a one-bar row, like Live's: 1, 1.2, 1.3, 1.4. The only position label. */
function BeatLabels() {
  return (
    <div
      aria-hidden="true"
      className="grid grid-cols-4 gap-[2px] sm:gap-[3px] font-mono text-[12px] text-dim"
    >
      {beatLabels(1).map((b) => (
        <span key={b}>{b}</span>
      ))}
    </div>
  );
}

/** Live-style position of a 16th in bar 1: "1.2.3" is beat 2, third 16th. */
const pos16 = stepLabel;

function Swatch({ color, children }: { color: string; children: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span aria-hidden="true" className="size-3.5 rounded-[3px]" style={{ background: color }} />
      {children}
    </span>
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
      bodyClassName="flex flex-col gap-4 p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="Grid size" className="flex flex-wrap gap-1">
          {GRID_OPTIONS.map((o, i) => (
            <OptionButton key={o.label} on={i === sel} onClick={() => pick(i)}>
              {o.label}
            </OptionButton>
          ))}
        </div>
        <DemoButton
          playing={playing}
          onClick={() => toggleGridDemo('grid', { kind: 'grid', steps: g.steps })}
        >
          {GRID_PANEL.play}
        </DemoButton>
      </div>

      <div className="flex flex-col gap-1">
        <BeatLabels />
        <div
          role="img"
          aria-label={`One bar on the ${g.label} grid: ${g.steps} steps, ${per} per beat, with the beats highlighted.`}
          className="relative flex gap-[2px] sm:gap-[3px]"
        >
          {Array.from({ length: g.steps }, (_, i) => (
            <div
              key={i}
              className="h-10 min-w-0 flex-1 rounded-[3px]"
              style={{ background: isBeatStep(i, g.steps) ? 'var(--color-blue)' : '#3E5A6E' }}
            />
          ))}
          <DemoPlayhead id="grid" />
        </div>
      </div>
      <p className="text-[16px]">{g.what}</p>
      <p className="text-[14px] text-dim">{g.use}</p>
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
    <Panel
      title={SYNCOPATION.title}
      color="var(--color-pink)"
      meta={SYNCOPATION.meta}
      bodyClassName="flex flex-col gap-4 p-4 sm:p-5"
    >
      <p className="text-[16px]">
        <span className="hl">{SYNCOPATION.lead}</span> {SYNCOPATION.body}
      </p>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="Syncopation" className="flex flex-wrap gap-1">
          {SYNCOPATION_OPTIONS.map((o, i) => (
            <OptionButton key={o.label} on={i === sel} onClick={() => pick(i)}>
              {o.label}
            </OptionButton>
          ))}
        </div>
        <DemoButton
          playing={playing}
          onClick={() => toggleGridDemo('sync', { kind: 'perc', hits: sy.hits })}
        >
          {SYNCOPATION.play}
        </DemoButton>
      </div>

      <div className="flex flex-col gap-1">
        <BeatLabels />
        <div
          role="img"
          aria-label={`${sy.label} on the 1/16 grid. Notes at ${sy.hits.map(pos16).join(', ')} (bar.beat.sixteenth). The kick plays every beat.`}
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
                className="h-10 min-w-0 flex-1 rounded-[3px]"
                style={{ background: bg }}
              />
            );
          })}
          <DemoPlayhead id="sync" />
        </div>
      </div>
      <div className="flex flex-wrap gap-x-[18px] gap-y-1.5 text-[13px] text-dim">
        <Swatch color="var(--color-amber)">{SYNCOPATION.legend.onBeat}</Swatch>
        <Swatch color="var(--color-pink)">{SYNCOPATION.legend.between}</Swatch>
        <Swatch color={KICK}>{SYNCOPATION.legend.kick}</Swatch>
      </div>
      <p className="text-[16px]">{sy.what}</p>
      <p className="text-[14px] text-dim">
        {SYNCOPATION.countExplainer} {SYNCOPATION.countPrefix}{' '}
        <span className="[overflow-wrap:anywhere]">{syncopationCount(sy.hits)}</span>
      </p>
      <div className="flex flex-col gap-2">
        <button type="button" className="opt opt-ghost self-start" onClick={toClap}>
          {SYNCOPATION.toClap}
        </button>
        <p aria-live="polite" className="text-[14px] text-dim">
          {added ? (
            <>
              {SYNCOPATION.toClapDone}{' '}
              <a href="#drums" className="text-amber underline underline-offset-2">
                Go to the sequencer
              </a>
            </>
          ) : null}
        </p>
      </div>
      <Link
        href="/chords#chordgrid"
        className="self-start py-2 text-[15px] font-semibold text-amber underline underline-offset-2 hover:text-[#FFD27A]"
      >
        {SYNCOPATION.link}
      </Link>
    </Panel>
  );
}
