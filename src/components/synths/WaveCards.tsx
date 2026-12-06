/**
 * @file src/components/synths/WaveCards.tsx
 * @author Asifur Rahman
 * @description The four basic waveforms (sine, triangle, square and saw) as cards with their shape,
 * harmonics and a button to hear each. Exports WaveCards and the shared HEAR_BUTTON class string.
 */
'use client';

import { useSynth } from '@/store/synth';
import { playSynthNote } from '@/audio/synth';
import { harmonics, wavePath } from '@/theory/synth';
import { PREVIEW_MIDI, WAVES } from '@/content/synths';
import { Graph, HarmonicBars } from './parts';

/** Hear-it buttons that read like the prototype's outlined amber links. */
export const HEAR_BUTTON =
  'opt self-start border-amber bg-transparent font-semibold text-amber hover:border-amber hover:bg-amber/10';

/** Sine, triangle, square and saw: shape, harmonics and what each is for. */
export function WaveCards() {
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(min(270px,100%),1fr))] gap-2">
      {WAVES.map((w) => (
        <article
          key={w.wave}
          className="flex flex-col gap-3 rounded-[4px] border border-line bg-panel p-4"
        >
          <h3 className="text-[24px] tracking-[-0.01em]">{w.name}</h3>
          <Graph
            path={wavePath(w.wave)}
            color="var(--color-amber)"
            baseline={60}
            height={80}
            label={`${w.name} wave, two cycles`}
          />
          <HarmonicBars
            levels={harmonics(w.wave)}
            height={56}
            label={`${w.name} harmonics: ${w.harmonicsLabel.toLowerCase()}`}
          />
          <p className="text-[15px]">{w.sound}</p>
          <p className="text-[14px] text-dim">{w.use}</p>
          <button
            type="button"
            className={HEAR_BUTTON}
            aria-label={`Hear it: ${w.name}`}
            onClick={() => {
              useSynth.getState().apply({ wave: w.wave });
              playSynthNote(PREVIEW_MIDI);
            }}
          >
            Hear it
          </button>
        </article>
      ))}
    </div>
  );
}
