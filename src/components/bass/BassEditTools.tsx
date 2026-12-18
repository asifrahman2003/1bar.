/**
 * @file src/components/bass/BassEditTools.tsx
 * @author Asifur Rahman
 * @description The bassline's edit tools: generators that write a new line, modifiers that change
 * the current one, and the Length / Grid controls.
 */
'use client';

import { LengthGridControls } from '@/components/ui/LengthGridControls';
import { BASSLINE_COPY as COPY, BASS_GENERATORS, BASS_MODIFIERS } from '@/content/bassline';
import { useBass, type WriteInput } from '@/store/bass';
import { useChords } from '@/store/chords';
import { useDrums } from '@/store/drums';
import { Button, Label } from '@/components/v3';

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
    <div className="flex flex-col gap-2.5 rounded border border-line bg-inset/60 p-3">
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2.5">
        <div className="flex min-w-0 flex-col gap-1.5">
          <Label>{COPY.writeLabel}</Label>
          <div className="flex flex-wrap gap-1">
            {BASS_GENERATORS.map((g) => (
              <Button
                key={g.id}
                size="sm"
                pressed={g.id === how}
                onClick={() => b().generate(g.id, writeInput())}
              >
                {g.name}
              </Button>
            ))}
          </div>
          <Label className="pt-1">{COPY.changeLabel}</Label>
          <div className="flex flex-wrap gap-1">
            {BASS_MODIFIERS.map((m) => (
              <Button key={m.id} size="sm" onClick={() => b().modify(m.id, writeInput())}>
                {m.name}
              </Button>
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
      <p className="text-[13.5px] text-pretty text-amber-text empty:hidden" aria-live="polite">
        {explain ?? null}
      </p>
      <p className="text-[13px] leading-relaxed text-pretty text-dim">{COPY.editHint}</p>
    </div>
  );
}
