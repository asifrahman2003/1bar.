/**
 * @file src/components/chords/ChordsOnGrid.tsx
 * @author Asifur Rahman
 * @description The "chords on the grid" lesson, for the Builder view's guide: one chord in four
 * rhythms, each drawn as a one-bar MIDI clip (like the loop builder's) over a kick lane, with a
 * demo playhead and a "Use this rhythm" button that loads it into the loop builder. Exports
 * `ChordsOnGrid`.
 */
'use client';

import Link from 'next/link';
import { Button } from '@/components/v3';
import { DemoButton, DemoPlayhead, useGridDemoId } from '@/components/rhythm/DemoPlayhead';
import { CHORD_RHYTHM_ROWS, CHORDS_ON_GRID } from '@/content/chords';
import { rhythmPresetIndex, rhythmSteps, sameSteps } from '@/theory/loop';
import { stepLabel } from '@/theory/position';
import { stopGridDemo, toggleGridDemo } from '@/audio/gridDemo';
import { useChords } from '@/store/chords';
import { RhythmClip } from './LiveClipViews';
import { useLoop } from './useLoop';

/** The loop builder's first chord colour, so the guide's clips match the builder's. */
const CHORD = '#FF8A4C';
/** The drums' track colour, as in the loop bar under the page. */
const KICK = 'var(--color-pink)';
const LINK = 'text-amber-text underline underline-offset-2 hover:text-amber';

/** The loop builder's preset rhythm with the same hits and length, if there is one. */
const loopRhythmIndex = (hits: readonly number[], len: number) =>
  rhythmPresetIndex(rhythmSteps({ hits, length: len }));

function Swatch({ color, children }: { color: string; children: string }) {
  return (
    <span className="flex items-center gap-1.5 whitespace-nowrap">
      <span aria-hidden="true" className="size-3 rounded-[2px]" style={{ background: color }} />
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
    <div className="flex flex-col gap-3.5">
      <p className="text-[13.5px] leading-relaxed text-pretty text-dim">
        {CHORDS_ON_GRID.body} <span className="hl">{CHORDS_ON_GRID.highlight}</span>
      </p>
      <p className="text-[13.5px] leading-relaxed text-pretty text-dim">
        {CHORDS_ON_GRID.basics}{' '}
        <Link href="/drums?view=grid-basics" className={LINK}>
          {CHORDS_ON_GRID.basicsLink}
        </Link>
        .
      </p>
      {CHORD_RHYTHM_ROWS.map((r, ri) => {
        const id = `chord-${ri}`;
        const playing = running === id;
        const steps = rhythmSteps({ hits: r.hits, length: r.len });
        const loopIndex = loopRhythmIndex(r.hits, r.len);
        // In the loop only while the loop plays exactly this rhythm.
        const inLoop = loopIndex >= 0 && sameSteps(rhythm, steps);
        return (
          <div key={r.name} className="flex flex-col gap-1.5 border-t border-line pt-3">
            <div className="flex flex-wrap items-baseline gap-x-2">
              <span className="text-[14px] font-semibold whitespace-nowrap text-ink">{r.name}</span>
              <span className="font-mono text-[11px] whitespace-nowrap text-faint uppercase">
                {r.grid}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <DemoButton
                small
                playing={playing}
                label={`${playing ? 'Stop' : 'Hear'} ${r.name}`}
                onClick={() => toggleGridDemo(id, { kind: 'rhythm', hits: r.hits, len: r.len })}
              >
                {CHORDS_ON_GRID.play}
              </DemoButton>
              {loopIndex >= 0 ? (
                <Button
                  size="sm"
                  pressed={inLoop}
                  aria-label={`${inLoop ? 'In the loop' : 'Use this rhythm'}: ${r.name}`}
                  onClick={() => {
                    stopGridDemo();
                    useChords.getState().loadRhythm(loopIndex);
                  }}
                >
                  {inLoop ? CHORDS_ON_GRID.inUse : CHORDS_ON_GRID.use}
                </Button>
              ) : null}
            </div>
            <RhythmClip
              steps={steps}
              color={CHORD}
              kick={KICK}
              label={`${r.name}: chord struck at ${r.hits.map(stepLabel).join(', ')} (bar.beat.sixteenth), each lasting ${r.len} sixteenths, over a kick on every beat.`}
            >
              <DemoPlayhead id={id} />
            </RhythmClip>
            <p className="text-[13px] leading-relaxed text-pretty text-dim">{r.note}</p>
          </div>
        );
      })}
      <div className="flex flex-wrap gap-x-4 gap-y-1 border-t border-line pt-3 text-[12.5px] text-dim">
        <Swatch color={CHORD}>{CHORDS_ON_GRID.legend.chord}</Swatch>
        <Swatch color={KICK}>{CHORDS_ON_GRID.legend.kick}</Swatch>
      </div>
    </div>
  );
}
