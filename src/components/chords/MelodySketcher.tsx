'use client';

import { useState, type CSSProperties } from 'react';
import { Panel } from '@/components/ui/Panel';
import { LengthGridControls } from '@/components/ui/LengthGridControls';
import { StepGrid, type StepGridRow } from '@/components/ui/StepGrid';
import { RevealToggle, ToolsReveal } from '@/components/ui/ToolsReveal';
import {
  MELODY_GENERATORS,
  MELODY_MODIFIERS,
  REST,
  generateMelody,
  melodyContext,
  melodyRowMidis,
} from '@/theory/melody';
import { stepsPerCell } from '@/theory/grid';
import { MELODY_COPY } from '@/content/chords';
import { MELODY_OPTIONS_COPY as OPTIONS } from '@/content/chordLoop';
import { useChords } from '@/store/chords';
import { useTransport } from '@/store/transport';
import { previewChord } from '@/audio/engine';
import { LoopButton } from './LoopBuilder';
import { useKey } from './useKey';
import { useLoop } from './useLoop';
import { MidiExport } from './MidiExport';
import { ChoiceGroup } from '@/components/ui/ChoiceGroup';

const MIN_BAR = { 16: 506, 8: 264 } as const;
const PLAY_MODES = ['loop'] as const;
const OPTIONS_ID = 'melody-options';

/**
 * A melody grid (1–4 bars of 16ths) locked to the scale. Out of the box it shows
 * the generators and the grid; "More options" opens the modifiers, Length and Grid.
 */
export function MelodySketcher() {
  const k = useKey();
  const { degrees } = useLoop();
  const melody = useChords((s) => s.melody);
  const bars = useChords((s) => s.melodyBars);
  const grid = useChords((s) => s.melodyGrid);
  const how = useChords((s) => s.melodyHow);
  const set = useChords((s) => s.set);
  const mode = useTransport((s) => s.mode);
  const [open, setOpen] = useState(false);
  const running = mode === 'loop';
  const c = useChords.getState;

  const n = k.scale.intervals.length;
  const rowMidis = melodyRowMidis(k.root, k.scale.intervals);
  // The generators aim at the first chord of the loop that plays.
  const ctx = melodyContext(k.scale.intervals, degrees[0] ?? 0);
  const status = OPTIONS.status(bars, grid);
  const rows: StepGridRow[] = Array.from({ length: n + 1 }, (_, i) => {
    const row = n - i;
    return {
      id: String(row),
      name: k.names[row % n] ?? '',
      color: 'var(--color-lime)',
      label: (
        <span
          className={`font-mono text-[13px] font-bold ${row % n === 0 ? 'text-amber' : 'text-ink'}`}
        >
          {k.names[row % n]}
        </span>
      ),
    };
  });

  const toggle = (row: number, col: number) => {
    const m = [...melody];
    const on = m[col] === row;
    m[col] = on ? REST : row;
    set({ melody: m });
    if (!on && !running) previewChord([rowMidis[row]!], 0.3);
  };

  return (
    <Panel
      title="Melody sketch"
      color="var(--color-lime)"
      meta={
        <>
          {bars === 1 ? 'One bar' : `${bars} bars`} · <span className="normal-case">{k.title}</span>
        </>
      }
      bodyClassName="flex flex-col gap-[18px] p-4 sm:p-5"
    >
      {/* The ideas on top; under them the options on the left and Play on the right, above the grid. */}
      <div className="flex flex-col gap-3">
        <div className="flex min-w-0 flex-col gap-2">
          <ChoiceGroup
            label="Write a new idea"
            labelClassName="label"
            options={MELODY_GENERATORS.map((g, i) => ({ value: i, label: g.name }))}
            value={how}
            onChange={(i) =>
              set({
                melody: generateMelody(
                  MELODY_GENERATORS[i]!,
                  ctx,
                  Math.random,
                  c().melodyBars,
                  c().melodyGrid,
                ),
                melodyHow: i,
              })
            }
            color="var(--color-lime)"
            ghost
            resetSelect
            placeholder="Pick a method"
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <RevealToggle
              open={open}
              onToggle={() => setOpen((o) => !o)}
              controls={OPTIONS_ID}
              openLabel={OPTIONS.open}
              closeLabel={OPTIONS.close}
              color="var(--color-lime)"
            />
            {status ? (
              <span
                className="tag"
                title={OPTIONS.statusHint}
                style={{ '--tag': 'var(--color-faint)' } as CSSProperties}
              >
                {status}
              </span>
            ) : null}
          </div>
          <div className="ml-auto">
            <LoopButton running={running} />
          </div>
        </div>
      </div>

      <p className="text-[15px]">
        <span className="hl">
          {how >= 0 ? (MELODY_GENERATORS[how]?.explain ?? MELODY_COPY.idle) : MELODY_COPY.idle}
        </span>
      </p>

      <ToolsReveal open={open} id={OPTIONS_ID}>
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="flex min-w-0 flex-col gap-2">
              <span className="label">Change the one you have</span>
              <div className="flex flex-wrap gap-1">
                {MELODY_MODIFIERS.map((m) => (
                  <button
                    key={m.name}
                    type="button"
                    className="opt opt-ghost"
                    onClick={() =>
                      set({ melody: m.run(c().melody, n, stepsPerCell(c().melodyGrid)) })
                    }
                  >
                    {m.name}
                  </button>
                ))}
              </div>
            </div>
            <LengthGridControls
              bars={bars}
              grid={grid}
              color="var(--color-lime)"
              onBars={(b) => c().setMelodyBars(b)}
              onGrid={(g) => c().setMelodyGrid(g)}
            />
          </div>
          <p className="text-[14px] text-dim">{MELODY_COPY.gridNote(k.title)}</p>
        </div>
      </ToolsReveal>

      <StepGrid
        label="Melody notes"
        rows={rows}
        isOn={(row, i) => melody[i] === Number(row)}
        onToggle={(row, i) => toggle(Number(row), i)}
        bars={bars}
        grid={grid}
        playModes={PLAY_MODES}
        labelWidth={44}
        compactLabels={24}
        minBarWidth={MIN_BAR}
        cellClass="h-[30px]"
        rowGap={3}
        beatColor="#424242"
      />

      <div className="flex flex-wrap items-center gap-3 border-t border-line pt-4">
        <MidiExport what="melody" />
        <span className="text-[13px] text-dim">
          Drag the file onto a MIDI track in Live to keep the idea.
        </span>
      </div>
    </Panel>
  );
}
