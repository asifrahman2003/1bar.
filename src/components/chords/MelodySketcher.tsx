/**
 * @file src/components/chords/MelodySketcher.tsx
 * @author Asifur Rahman
 * @description The melody sketch panel on the Chords page. Exports `MelodySketcher`: a scale-locked
 * step grid with idea generators, modifiers and three keep slots. The .mid export sits in the
 * melody guide's "In Live" tab.
 */
'use client';

import { useState, type CSSProperties } from 'react';
import { Button, Panel } from '@/components/v3';
import { LengthGridControls } from '@/components/ui/LengthGridControls';
import { StepGrid, type StepGridRow } from '@/components/ui/StepGrid';
import { ToolsReveal } from '@/components/ui/ToolsReveal';
import {
  COUNTER_MELODY,
  MELODY_GENERATORS,
  MELODY_MODIFIERS,
  REST,
  generateMelody,
  melodyBarsForLoop,
  melodyContext,
  melodyRowMidis,
  repitchMelody,
  retimeMelody,
  sameMelody,
  type Melody,
} from '@/theory/melody';
import { stepsPerCell } from '@/theory/grid';
import { MELODY_COPY } from '@/content/chords';
import { MELODY_OPTIONS_COPY as OPTIONS } from '@/content/chordLoop';
import { useChords, type MelodySlot } from '@/store/chords';
import { useTransport } from '@/store/transport';
import { previewChord } from '@/audio/engine';
import { LoopButton } from './LoopBuilder';
import { useKey } from './useKey';
import { useLoop } from './useLoop';
import { ChoiceGroup } from '@/components/ui/ChoiceGroup';

const MIN_BAR = { 16: 506, 8: 264 } as const;
const PLAY_MODES = ['loop'] as const;
const OPTIONS_ID = 'melody-options';
const SLOT_NAMES = ['A', 'B', 'C'] as const;
const LIME = { '--on': 'var(--color-lime)' } as CSSProperties;
const IDEAS = MELODY_GENERATORS.map((g, i) => ({ value: i, label: g.name, group: g.group }));
const AGAIN = MELODY_COPY.again;
const SLOTS = MELODY_COPY.slots;

const RowLabel = ({ children }: { children: string }) => (
  <span aria-hidden="true" className="v3-label whitespace-nowrap min-[821px]:mr-2">
    {children}
  </span>
);

/** A tiny piano roll of a kept idea, so the slots can be told apart at a glance. */
function MiniRoll({ melody, rows }: { melody: Melody; rows: number }) {
  const w = Math.max(1, melody.length / 32);
  return (
    <svg
      aria-hidden="true"
      width="34"
      height="14"
      viewBox={`0 0 ${melody.length} ${rows}`}
      preserveAspectRatio="none"
      className="ml-1.5 hidden shrink-0 min-[821px]:block"
    >
      {melody.map((r, s) =>
        r >= 0 ? (
          <rect key={s} x={s} y={rows - 1 - r} width={w} height={1} fill="currentColor" />
        ) : null,
      )}
    </svg>
  );
}

/**
 * A melody grid (1–4 bars of 16ths) locked to the scale. Out of the box it shows
 * the ideas, grouped by what they are for, the buttons that change or keep an
 * idea, and the grid; "More options" opens the modifiers, Length and Grid. Every
 * idea follows the chord loop: it knows which chord sounds under each step.
 */
export function MelodySketcher() {
  const k = useKey();
  const { degrees, changeEvery, hasChords } = useLoop();
  const melody = useChords((s) => s.melody);
  const bars = useChords((s) => s.melodyBars);
  const grid = useChords((s) => s.melodyGrid);
  const how = useChords((s) => s.melodyHow);
  const matchLoop = useChords((s) => s.melodyMatchLoop);
  const slots = useChords((s) => s.melodySlots);
  const set = useChords((s) => s.set);
  const mode = useTransport((s) => s.mode);
  const [open, setOpen] = useState(false);
  const running = mode === 'loop';
  // Handlers read the store through getState, so they always see the latest melody and settings.
  const c = useChords.getState;

  const n = k.scale.intervals.length;
  const rowMidis = melodyRowMidis(k.root, k.scale.intervals);
  // Every idea knows the chord under each step: the loop's chords at "Change chord every",
  // with a sus chord's 2nd or 4th in place of its third.
  const context = (current?: Melody) =>
    melodyContext(k.scale.intervals, degrees, changeEvery, current, c().chordType);
  const loopLength = hasChords ? melodyBarsForLoop(degrees.length, changeEvery) : null;
  const hasNotes = melody.some((r) => r >= 0);
  // While the length follows the loop, the Match the loop button already says how long it is.
  const matched = matchLoop && loopLength === bars;
  const status = OPTIONS.status(matched ? 1 : bars, grid);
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

  /** Write idea `i` over the loop (or the length you set). Counter-melody answers what is there. */
  const write = (i: number) => {
    const g = MELODY_GENERATORS[i];
    if (!g) return;
    const s = c();
    const length = s.melodyMatchLoop && loopLength ? loopLength : s.melodyBars;
    // Again on a Counter-melody answers the same melody, not the answer.
    const call =
      i === COUNTER_MELODY ? (s.melodyHow === i && s.melodyCall ? s.melodyCall : s.melody) : null;
    set({
      melody: generateMelody(g, context(call ?? undefined), Math.random, length, s.melodyGrid),
      melodyBars: length,
      melodyHow: i,
      melodyCall: call,
    });
  };

  const isLoaded = (slot: MelodySlot | null) =>
    !!slot && slot.bars === bars && sameMelody(slot.melody, melody);

  return (
    // Not grown: the piano roll keeps its fixed rows and the panel ends right under them.
    <Panel
      title="Melody sketch"
      color="var(--color-lime)"
      meta={
        <>
          {bars === 1 ? 'One bar' : `${bars} bars`} · <span className="normal-case">{k.title}</span>
        </>
      }
      bodyClassName="[&>*]:flex-none"
    >
      {/* The ideas on top; under them the buttons that change or keep one, then Play, above the grid. */}
      <div className="flex flex-col gap-3">
        <div className="flex min-w-0 flex-col gap-2">
          <ChoiceGroup
            label={MELODY_COPY.ideasLabel}
            labelClassName="v3-label"
            options={IDEAS}
            value={how}
            onChange={write}
            color="var(--color-lime)"
            ghost
            resetSelect
            placeholder={MELODY_COPY.ideasPlaceholder}
          />
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-line pt-3">
          <div
            role="group"
            aria-label={AGAIN.label}
            className="flex min-w-0 flex-col gap-1.5 min-[821px]:flex-row min-[821px]:items-center min-[821px]:gap-0"
          >
            <RowLabel>{AGAIN.label}</RowLabel>
            <div className="flex flex-wrap gap-1">
              <button
                type="button"
                className="opt opt-ghost disabled:cursor-not-allowed disabled:opacity-40"
                title={AGAIN.anotherHint}
                disabled={how < 0}
                onClick={() => write(c().melodyHow)}
              >
                {AGAIN.another}
              </button>
              <button
                type="button"
                className="opt opt-ghost disabled:cursor-not-allowed disabled:opacity-40"
                title={AGAIN.newNotesHint}
                disabled={!hasNotes}
                onClick={() => set({ melody: repitchMelody(c().melody, context(), Math.random) })}
              >
                {AGAIN.newNotes}
              </button>
              <button
                type="button"
                className="opt opt-ghost disabled:cursor-not-allowed disabled:opacity-40"
                title={AGAIN.newRhythmHint}
                disabled={!hasNotes}
                onClick={() =>
                  set({
                    melody: retimeMelody(
                      c().melody,
                      context(),
                      Math.random,
                      stepsPerCell(c().melodyGrid),
                    ),
                  })
                }
              >
                {AGAIN.newRhythm}
              </button>
            </div>
          </div>

          <div
            role="group"
            aria-label={SLOTS.label}
            title={SLOTS.hint}
            className="flex min-w-0 flex-col gap-1.5 min-[821px]:flex-row min-[821px]:items-center min-[821px]:gap-0"
          >
            <RowLabel>{SLOTS.label}</RowLabel>
            {/* Three even columns on phones; a row of pairs from 821px. */}
            <div className="grid grid-cols-3 gap-1.5 min-[821px]:flex min-[821px]:gap-2.5">
              {SLOT_NAMES.map((name, i) => {
                const slot = slots[i] ?? null;
                const loaded = isLoaded(slot);
                return (
                  <span key={name} className="flex min-w-0 gap-px">
                    <button
                      type="button"
                      className="opt opt-key min-w-[40px] disabled:cursor-not-allowed disabled:opacity-40"
                      style={LIME}
                      aria-pressed={loaded}
                      aria-label={slot ? SLOTS.loadName(name) : SLOTS.emptyName(name)}
                      disabled={!slot}
                      onClick={() => c().loadMelody(i)}
                    >
                      {name}
                      {slot ? <MiniRoll melody={slot.melody} rows={n + 1} /> : null}
                    </button>
                    <button
                      type="button"
                      className="opt opt-ghost flex-1 px-2 min-[821px]:flex-none min-[821px]:px-2.5"
                      aria-label={SLOTS.keepName(name)}
                      onClick={() => c().keepMelody(i)}
                    >
                      {SLOTS.keep}
                    </button>
                  </span>
                );
              })}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              aria-expanded={open}
              aria-controls={OPTIONS_ID}
              onClick={() => setOpen((o) => !o)}
            >
              {open ? OPTIONS.close : OPTIONS.open}
            </Button>
            {loopLength ? (
              <button
                type="button"
                className="opt opt-ghost"
                style={LIME}
                aria-pressed={matchLoop}
                title={MELODY_COPY.matchHint}
                onClick={() => set({ melodyMatchLoop: !matchLoop })}
              >
                {MELODY_COPY.match(loopLength)}
              </button>
            ) : null}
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

      <p className="text-[13.5px] leading-relaxed text-pretty">
        <span className="hl">
          {how >= 0 ? (MELODY_GENERATORS[how]?.explain ?? MELODY_COPY.idle) : MELODY_COPY.idle}
        </span>
      </p>

      <ToolsReveal open={open} id={OPTIONS_ID}>
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="flex min-w-0 flex-col gap-2">
              <span className="v3-label">Change the one you have</span>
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
              onBars={(b) => {
                // A length set by hand wins over the loop's length.
                set({ melodyMatchLoop: false });
                c().setMelodyBars(b);
              }}
              onGrid={(g) => c().setMelodyGrid(g)}
            />
          </div>
          <p className="text-[13.5px] text-pretty text-dim">{MELODY_COPY.gridNote(k.title)}</p>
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
        cellClass="h-[30px] min-[1180px]:h-[25px]"
        rowGap={3}
        beatColor="#424242"
      />
    </Panel>
  );
}
