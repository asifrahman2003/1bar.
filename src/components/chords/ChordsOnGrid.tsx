/**
 * @file src/components/chords/ChordsOnGrid.tsx
 * @author Asifur Rahman
 * @description The "chords on the grid" lesson: one chord in four rhythms, each with a demo
 * playhead and a "Use this rhythm" button that loads it into the loop builder. Exports
 * `ChordsOnGrid`.
 */
'use client';

import Link from 'next/link';
import { Panel } from '@/components/ui/Panel';
import { DemoButton, DemoPlayhead, useGridDemoId } from '@/components/rhythm/DemoPlayhead';
import { CHORD_RHYTHM_ROWS, CHORDS_ON_GRID, chordRowCells } from '@/content/chords';
import { rhythmPresetIndex, rhythmSteps, sameSteps } from '@/theory/loop';
import { stepLabel } from '@/theory/position';
import { stopGridDemo, toggleGridDemo } from '@/audio/gridDemo';
import { useChords } from '@/store/chords';
import { BeatLabels } from './LoopBuilder';
import { useLoop } from './useLoop';

const STRUCK = 'var(--color-orange)';
const RINGING = '#8A4F30';
const KICK = 'var(--color-step)';
const EMPTY = '#2E2E2E';

/** The loop builder's preset rhythm with the same hits and length, if there is one. */
const loopRhythmIndex = (hits: readonly number[], len: number) =>
  rhythmPresetIndex(rhythmSteps({ hits, length: len }));

function Swatch({ color, children }: { color: string; children: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span aria-hidden="true" className="size-3.5 rounded-[3px]" style={{ background: color }} />
      {children}
    </span>
  );
}

/**
 * One chord in four rhythms, from held to the 3-3-2 push. "Use this rhythm" loads it
 * into the loop builder below, so the lesson and the tool sit together.
 */
export function ChordsOnGrid() {
  const running = useGridDemoId();
  const { rhythm } = useLoop();

  return (
    <Panel
      title={CHORDS_ON_GRID.title}
      color="var(--color-orange)"
      meta={CHORDS_ON_GRID.meta}
      bodyClassName="flex flex-col gap-[18px] p-4 sm:p-5"
    >
      <p className="text-[16px]">
        {CHORDS_ON_GRID.body} <span className="hl">{CHORDS_ON_GRID.highlight}</span>
      </p>
      <p className="text-[14px] text-dim">
        {CHORDS_ON_GRID.basics}{' '}
        <Link
          href="/drums#gridbasics"
          className="text-amber underline underline-offset-2 hover:text-[#FFD27A]"
        >
          {CHORDS_ON_GRID.basicsLink}
        </Link>
        .
      </p>
      {CHORD_RHYTHM_ROWS.map((r, ri) => {
        const id = `chord-${ri}`;
        const playing = running === id;
        const cells = chordRowCells(r);
        const loopIndex = loopRhythmIndex(r.hits, r.len);
        // In the loop only while the loop plays exactly this rhythm.
        const inLoop =
          loopIndex >= 0 && sameSteps(rhythm, rhythmSteps({ hits: r.hits, length: r.len }));
        return (
          <div key={r.name} className="flex flex-col gap-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-baseline gap-2.5">
                <span className="text-[16px] font-semibold">{r.name}</span>
                <span className="font-mono text-[12px] uppercase text-amber">{r.grid}</span>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {loopIndex >= 0 ? (
                  <button
                    type="button"
                    className="opt opt-ghost"
                    aria-pressed={inLoop}
                    aria-label={`${inLoop ? 'In the loop' : 'Use this rhythm'}: ${r.name}`}
                    onClick={() => {
                      stopGridDemo();
                      useChords.getState().loadRhythm(loopIndex);
                    }}
                  >
                    {inLoop ? CHORDS_ON_GRID.inUse : CHORDS_ON_GRID.use}
                  </button>
                ) : null}
                <DemoButton
                  small
                  playing={playing}
                  label={`${playing ? 'Stop' : 'Hear'} ${r.name}`}
                  onClick={() => toggleGridDemo(id, { kind: 'rhythm', hits: r.hits, len: r.len })}
                >
                  {CHORDS_ON_GRID.play}
                </DemoButton>
              </div>
            </div>
            <BeatLabels />
            <div
              role="img"
              aria-label={`${r.name}: chord struck at ${r.hits.map(stepLabel).join(', ')} (bar.beat.sixteenth), each lasting ${r.len} sixteenths.`}
              className="relative grid grid-cols-16 gap-[3px]"
            >
              {cells.map((c, q) => (
                <div
                  key={q}
                  className="flex h-7 items-end justify-center rounded-[3px] pb-1"
                  style={{
                    background:
                      c === 'hit' ? STRUCK : c === 'held' ? RINGING : q % 4 === 0 ? KICK : EMPTY,
                  }}
                >
                  {/* The kick lands on every beat, whatever the chord does. */}
                  {q % 4 === 0 ? <span className="size-1.5 rounded-full bg-white/85" /> : null}
                </div>
              ))}
              <DemoPlayhead id={id} />
            </div>
            <p className="text-[14px] text-dim">{r.note}</p>
          </div>
        );
      })}
      <div className="flex flex-wrap gap-x-[18px] gap-y-1.5 text-[13px] text-dim">
        <Swatch color={STRUCK}>{CHORDS_ON_GRID.legend.struck}</Swatch>
        <Swatch color={RINGING}>{CHORDS_ON_GRID.legend.ringing}</Swatch>
        <span className="flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="grid size-3.5 place-items-center rounded-[3px]"
            style={{ background: KICK }}
          >
            <span className="size-1.5 rounded-full bg-white/85" />
          </span>
          {CHORDS_ON_GRID.legend.kick}
        </span>
      </div>
    </Panel>
  );
}
