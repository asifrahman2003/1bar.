/**
 * @file src/components/synths/WaveCards.tsx
 * @author Asifur Rahman
 * @description The four basic waveforms (sine, triangle, square and saw) as tiles with their shape,
 * harmonics and a button to hear each. Exports WaveCards and the shared HEAR_BUTTON class string.
 */
'use client';

import { useSynth } from '@/store/synth';
import { playSynthNote } from '@/audio/synth';
import { harmonics, wavePath } from '@/theory/synth';
import { PREVIEW_MIDI, WAVES } from '@/content/synths';
import { Button } from '@/components/v3';
import { Graph, HarmonicBars } from './parts';

/** Hear-it buttons that read like the prototype's outlined amber links. Used by Notes. */
export const HEAR_BUTTON =
  'opt self-start border-amber bg-transparent font-semibold text-amber hover:border-amber hover:bg-amber/10';

/**
 * Sine, triangle, square and saw: shape, harmonics and what each is for. Four across on a wide
 * screen, two on a tablet, one on a phone, so the tiles always form full rows. The wave drawings
 * keep a fixed, wide aspect, so they never stretch taller than they are wide; spare panel height
 * stays at the bottom.
 */
export function WaveCards() {
  return (
    // From 1180px the four tiles share their rows (subgrid), so the drawings, bars and lines
    // line up across the tiles whatever the length of each text.
    <div className="grid grid-cols-1 gap-2 min-[600px]:grid-cols-2 min-[1180px]:grid-cols-4 min-[1180px]:grid-rows-[repeat(6,auto)] min-[1180px]:gap-x-2 min-[1180px]:gap-y-0">
      {WAVES.map((w) => (
        <article
          key={w.wave}
          className="flex min-w-0 flex-col gap-2.5 rounded border border-line bg-inset/60 p-3.5 min-[1180px]:row-span-6 min-[1180px]:grid min-[1180px]:grid-rows-subgrid min-[1180px]:gap-y-2.5"
        >
          <h3 className="text-[15px] font-semibold tracking-normal whitespace-nowrap text-ink">
            {w.name}
          </h3>
          <Graph
            path={wavePath(w.wave)}
            color="var(--color-amber)"
            baseline={60}
            aspect={5 / 2}
            label={`${w.name} wave, two cycles`}
          />
          <HarmonicBars
            levels={harmonics(w.wave)}
            height={52}
            label={`${w.name} harmonics: ${w.harmonicsLabel.toLowerCase()}`}
          />
          <p className="text-[14px] leading-snug text-pretty text-ink">{w.sound}</p>
          <p className="text-[13.5px] leading-snug text-pretty text-dim">{w.use}</p>
          <Button
            size="sm"
            className="self-start justify-self-start"
            aria-label={`Hear it: ${w.name}`}
            onClick={() => {
              useSynth.getState().apply({ wave: w.wave });
              playSynthNote(PREVIEW_MIDI);
            }}
          >
            Hear it
          </Button>
        </article>
      ))}
    </div>
  );
}
