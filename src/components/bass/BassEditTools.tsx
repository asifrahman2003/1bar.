/**
 * @file src/components/bass/BassEditTools.tsx
 * @author Asifur Rahman
 * @description The bassline's edit tools: generators that write a new line, modifiers that change
 * the current one, and the Length / Grid controls.
 */
'use client';

import type { CSSProperties } from 'react';
import { LengthGridControls } from '@/components/ui/LengthGridControls';
import { BASSLINE_COPY as COPY, BASS_GENERATORS, BASS_MODIFIERS } from '@/content/bassline';
import { useBass, type WriteInput } from '@/store/bass';
import { useChords } from '@/store/chords';
import { useDrums } from '@/store/drums';

const ORANGE = { '--on': 'var(--color-orange)' } as CSSProperties;

/** What the generators read, fresh from the stores when the button is pressed. */
function writeInput(): WriteInput {
  const d = useDrums.getState();
  return { kicks: { row: d.hits.k, bars: d.bars }, changeEvery: useChords.getState().changeEvery };
}

/** Generators, modifiers, and Length / Grid for the bassline. */
export function BassEditTools() {
  const how = useBass((s) => s.how);
  const bars = useBass((s) => s.bars);
  const grid = useBass((s) => s.grid);
  const b = useBass.getState;
  const explain = [...BASS_GENERATORS, ...BASS_MODIFIERS].find((x) => x.id === how)?.explain;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-2">
          <span className="label">{COPY.writeLabel}</span>
          <div className="flex flex-wrap gap-1">
            {BASS_GENERATORS.map((g) => (
              <button
                key={g.id}
                type="button"
                aria-pressed={g.id === how}
                className="opt opt-ghost"
                style={ORANGE}
                onClick={() => b().generate(g.id, writeInput())}
              >
                {g.name}
              </button>
            ))}
          </div>
          <span className="label pt-1.5">{COPY.changeLabel}</span>
          <div className="flex flex-wrap gap-1">
            {BASS_MODIFIERS.map((m) => (
              <button
                key={m.id}
                type="button"
                className="opt opt-ghost"
                onClick={() => b().modify(m.id, writeInput())}
              >
                {m.name}
              </button>
            ))}
          </div>
        </div>
        <LengthGridControls
          bars={bars}
          grid={grid}
          color="var(--color-orange)"
          onBars={(n) => b().setBars(n)}
          onGrid={(g) => b().setGrid(g)}
        />
      </div>
      <p className="text-[15px] empty:hidden" aria-live="polite">
        {explain ? <span className="hl">{explain}</span> : null}
      </p>
      <p className="text-[14px] text-dim">{COPY.editHint}</p>
    </div>
  );
}
