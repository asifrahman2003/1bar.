/**
 * @file src/components/notes/StabDiagram.tsx
 * @author Asifur Rahman
 * @description The stabs figure for the notes: one bar of a held chord beside the same chord played
 * as stabs, each row on a 16-step grid with a "Hear it" button. Exports `StabDiagram`.
 *
 * It is a client component because it plays the row through the rhythm grid demo
 * (`audio/gridDemo.ts`) and shows its playhead. The rows come from `content/stabs.ts`.
 */

'use client';

import { useEffect } from 'react';
import { DemoButton, DemoPlayhead, useGridDemoId } from '@/components/rhythm/DemoPlayhead';
import { stopGridDemo, toggleGridDemo } from '@/audio/gridDemo';
import { STAB_ROWS, stepPosition } from '@/content/stabs';
import { Caption, Name, Tiny } from './figureKit';

const STRUCK = 'var(--color-orange)';
// A darker STRUCK, so a ringing cell reads as the same chord still sounding.
const RINGING = '#8A4F30';
const EMPTY = 'var(--color-well)';
const BEAT = '#2E2E2E';

/** The cells of one bar: where the chord is struck, still ringing, or silent. */
function cells(hits: readonly number[], len: number): ('hit' | 'held' | 'rest')[] {
  const out: ('hit' | 'held' | 'rest')[] = Array.from({ length: 16 }, () => 'rest');
  for (const h of hits)
    for (let i = 0; i < len && h + i < 16; i++) out[h + i] = i === 0 ? 'hit' : 'held';
  return out;
}

/**
 * A held chord beside the same chord as stabs: one bar each, the kick on every beat, and a
 * "Hear it" that plays the row. The chord is the first chord of the key set on the site.
 */
export function StabDiagram() {
  const running = useGridDemoId();
  // Cleanup only: leaving the note stops the row that is playing.
  useEffect(() => stopGridDemo, []);
  return (
    <section
      aria-label="Stabs · the same chord, held and short"
      className="@container flex flex-col gap-3.5 rounded-[4px] border border-line bg-panel p-5"
    >
      <p className="label">Stabs · the same chord, held and short</p>
      {STAB_ROWS.map((r) => {
        const playing = running === r.id;
        return (
          // Square steps, like Live's step sequencer: the grid (and the name and button over it)
          // stops growing, not the steps. The line under it keeps the figure's width.
          <div key={r.id} className="flex flex-col gap-1.5">
            <div className="flex max-w-[620px] flex-wrap items-center justify-between gap-2">
              <span className="text-[15px] font-semibold">{r.name}</span>
              <DemoButton
                small
                playing={playing}
                label={`${playing ? 'Stop' : 'Hear'} ${r.name.toLowerCase()}`}
                onClick={() => toggleGridDemo(r.id, { kind: 'rhythm', hits: r.hits, len: r.len })}
              >
                Hear it
              </DemoButton>
            </div>
            <div
              role="img"
              aria-label={`${r.name}: one bar, the chord struck at ${r.hits.map(stepPosition).join(', ')}, each hit lasting ${r.len === 1 ? 'one sixteenth' : `${r.len} sixteenths`}, with a kick on every beat. ${r.note}`}
              className="relative grid max-w-[620px] grid-cols-16 gap-[3px]"
            >
              {cells(r.hits, r.len).map((c, q) => (
                <div
                  key={q}
                  className="flex aspect-square items-end justify-center rounded-[3px] pb-1"
                  style={{
                    background:
                      c === 'hit' ? STRUCK : c === 'held' ? RINGING : q % 4 === 0 ? BEAT : EMPTY,
                  }}
                >
                  {q % 4 === 0 ? <span className="size-1.5 rounded-full bg-white/85" /> : null}
                </div>
              ))}
              <DemoPlayhead id={r.id} />
            </div>
            <p className="m-0 text-[14px] text-dim">{r.note}</p>
          </div>
        );
      })}
      <div className="flex flex-wrap gap-x-[18px] gap-y-1.5">
        <Tiny className="flex items-center gap-1.5">
          <span className="size-3 rounded-[2px]" style={{ background: STRUCK }} />
          CHORD STRUCK
        </Tiny>
        <Tiny className="flex items-center gap-1.5">
          <span className="size-3 rounded-[2px]" style={{ background: RINGING }} />
          STILL RINGING
        </Tiny>
        <Tiny className="flex items-center gap-1.5">
          <span
            className="grid size-3 place-items-center rounded-[2px]"
            style={{ background: BEAT }}
          >
            <span className="size-1 rounded-full bg-white/85" />
          </span>
          KICK, ON EVERY BEAT
        </Tiny>
      </div>
      <Caption>
        <Name>A stab is a chord cut short.</Name> The notes are the same in every row; only how long
        they last and where they land changes. The chord is the first chord of the key set at the
        top of the Chords page.
      </Caption>
    </section>
  );
}
