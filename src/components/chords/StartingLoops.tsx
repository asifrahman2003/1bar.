/**
 * @file src/components/chords/StartingLoops.tsx
 * @author Asifur Rahman
 * @description The starting-loop cards on the Chords page, grouped by style. Exports
 * `StartingLoops`.
 */
'use client';

import { useChords } from '@/store/chords';
import { useTransport } from '@/store/transport';
import { previewSequence } from '@/audio/engine';
import { ChordBlock } from './ChordBlock';
import { PlayIcon } from './PlayIcon';
import { useKey } from './useKey';
import { useLoop } from './useLoop';
import { loopChordNotes, sameDegrees } from '@/theory/loop';

/** The starting-loop cards. The play button plays a loop and loads it into the loop builder. */
export function StartingLoops() {
  const k = useKey();
  const loop = useLoop();
  const mode = useTransport((s) => s.mode);

  if (k.progressions.length === 0) {
    return (
      <p className="rounded-[4px] border border-dashed border-faint p-4 text-[15px] text-dim">
        Progressions need a seven-note scale. Pick one of the modes, or any scale marked “7 notes,
        chords” in the chart below.
      </p>
    );
  }

  const running = mode === 'loop';

  // One labelled group of cards per style, in the order the styles are listed.
  const styles = [...new Set(k.progressions.map((p) => p.style))];

  return (
    <div className="flex flex-col gap-6">
      {styles.map((style) => (
        <section key={style} aria-label={style} className="flex flex-col gap-2">
          <p className="label tracking-[0.14em]">{style}</p>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(360px,100%),1fr))] gap-2">
            {k.progressions.map((p, ix) => {
              if (p.style !== style) return null;
              // In the loop only while the loop plays exactly this progression.
              const on = sameDegrees(loop.degrees, p.degrees);
              return (
                <div
                  key={p.title}
                  className={`flex flex-col gap-3.5 rounded-[4px] border-2 bg-panel p-4 transition-colors ${on ? 'border-amber' : 'border-line'}`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex min-w-0 flex-col gap-0.5">
                      <h3 className="font-sans text-[16px] leading-snug font-semibold tracking-normal">
                        {p.title}{' '}
                        {on ? (
                          <span className="font-mono text-[11px] font-medium text-amber">
                            IN THE LOOP
                          </span>
                        ) : null}
                      </h3>
                      <span className="text-[13px] text-dim">{p.vibe}</span>
                    </div>
                    <button
                      type="button"
                      aria-pressed={on}
                      aria-label={`Play ${p.title} and use it in the loop builder`}
                      onClick={() => {
                        useChords.getState().loadProgression(ix);
                        // No preview while the loop runs: it picks up the new progression itself.
                        // The loop as it plays: voice-led when Smooth voicing is on.
                        if (!running)
                          previewSequence(
                            loopChordNotes(p.degrees, k.root, k.scale, useChords.getState()),
                            0.97,
                            0.95,
                          );
                      }}
                      className="grid size-11 shrink-0 place-items-center rounded-[4px] border border-amber transition-transform hover:bg-amber/10 active:scale-95"
                    >
                      <PlayIcon color="var(--color-amber)" />
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-[3px]">
                    {p.degrees.map((d, i) => (
                      <ChordBlock
                        key={i}
                        className="flex-[1_1_64px]"
                        roman={k.chords[d]!.roman}
                        name={k.chords[d]!.name}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
