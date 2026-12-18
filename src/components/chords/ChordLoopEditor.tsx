/**
 * @file src/components/chords/ChordLoopEditor.tsx
 * @author Asifur Rahman
 * @description The editing tools behind "Edit this loop" in the loop builder. Exports `ChordSlots`
 * (the clickable chord blocks), `ProgressionTools` (pick, add and remove chords), `RhythmEditor`
 * (one bar of chord rhythm on a step grid) and `CHORD_SLOT` (a chord's width, shared with the
 * builder's chord row).
 *
 * Rhythm is stored per sixteenth step: a number above zero is a hit and its length in steps.
 */
'use client';

import { useState, type KeyboardEvent, type MouseEvent } from 'react';
import { OptionButton } from '@/components/ui/OptionButton';
import { LengthGridControls } from '@/components/ui/LengthGridControls';
import { StepGrid, type StepGridCell, type StepGridRow } from '@/components/ui/StepGrid';
import { CHORD_LOOP_COPY as COPY } from '@/content/chordLoop';
import { STEP_GRID_COPY } from '@/content/stepGrid';
import { MAX_CHORDS, MIN_CHORDS, chordStepCells, hitAt, maxHitLength } from '@/theory/loop';
import { chordIndexAt } from '@/theory/progressions';
import { positionName } from '@/theory/grid';
import { lengthName } from '@/theory/bassline';
import { currentChordLoop, previewChord } from '@/audio/engine';
import { sixteenth } from '@/audio/scheduler';
import { useChords } from '@/store/chords';
import { useTransport } from '@/store/transport';
import { useKey } from './useKey';
import { useLoop } from './useLoop';
import { VoicedNotes } from './LoopVoicing';

const ORANGE = 'var(--color-orange)';
const HELD = '#8A4F30';
const MIN_BAR = { 16: 458, 8: 240 } as const;
const PLAY_MODES = ['loop'] as const;
const LABEL = 'font-mono text-[11px] uppercase tracking-[0.1em] text-dim';

/**
 * One chord of the loop and its notes. The chords share the row's width (up to 200px each), like
 * clips in a row of Session View slots, instead of bunching up at the left of a wide panel.
 */
export const CHORD_SLOT = 'flex min-w-[76px] max-w-[200px] flex-1 flex-col gap-1 sm:min-w-[96px]';

// Preview a chord only while the loop is stopped; a playing loop already sounds the change.
const hear = (midis: readonly number[], dur = 0.9) => {
  if (useTransport.getState().mode !== 'loop') previewChord(midis, dur);
};

/** The loop chord in `slot` as the loop plays it (voice-led when Smooth voicing is on). */
const loopChord = (slot: number): number[] | undefined => currentChordLoop()[slot];

interface SlotProps {
  /** The selected slot, or -1. */
  slot: number;
  onSlot: (slot: number) => void;
}

/** The loop's chords as orange blocks you can click to pick a slot. */
export function ChordSlots({ slot, onSlot, nowChord }: SlotProps & { nowChord: number }) {
  const k = useKey();
  const { degrees } = useLoop();

  return (
    <>
      {degrees.map((d, i) => {
        const c = k.chords[d]!;
        const on = i === slot;
        return (
          <div key={i} className={CHORD_SLOT}>
            <button
              type="button"
              aria-pressed={on}
              aria-label={COPY.slotName(i + 1, c.roman, c.name)}
              onClick={() => {
                onSlot(on ? -1 : i);
                if (!on) hear(loopChord(i) ?? c.midi);
              }}
              className="relative flex flex-col gap-0.5 rounded-[3px] px-2.5 py-1.5 text-left text-on-amber transition-[background-color,transform] duration-100 active:scale-[0.97]"
              style={{ background: i === nowChord ? '#FFFFFF' : ORANGE }}
            >
              <span className="font-mono text-[11px] font-medium whitespace-nowrap">{c.roman}</span>
              <span className="text-[16px] leading-tight font-semibold tracking-[-0.01em] whitespace-nowrap">
                {c.name}
              </span>
              {on ? (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-[3px] rounded-[2px] border-2 border-bg"
                />
              ) : null}
            </button>
            <VoicedNotes index={i} />
          </div>
        );
      })}
    </>
  );
}

/** The picker for the selected slot, Add a chord and Remove. */
export function ProgressionTools({ slot, onSlot }: SlotProps) {
  const k = useKey();
  const { degrees, hasChords } = useLoop();
  // Store actions are called through getState, so click handlers never act on stale render values.
  const c = useChords.getState;

  if (!hasChords) return <p className="text-[14px] text-dim">{COPY.noChords}</p>;

  const len = degrees.length;
  const current = slot >= 0 && slot < len ? degrees[slot]! : -1;

  return (
    <div className="flex flex-col gap-2">
      <span className="label">{COPY.progressionLabel}</span>
      {current >= 0 ? (
        <div
          role="group"
          aria-label={COPY.pickFor(slot + 1)}
          className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-[4px] border border-line bg-inset px-3 py-2"
        >
          <span className={LABEL}>{COPY.pickFor(slot + 1)}</span>
          <div className="flex flex-wrap gap-1">
            {k.chords.map((ch, d) => (
              <OptionButton
                key={d}
                on={d === current}
                color={ORANGE}
                label={`${ch.roman} ${ch.name}`}
                onClick={() => {
                  c().setChord(slot, d);
                  hear(loopChord(slot) ?? ch.midi);
                }}
              >
                <span className="pr-1.5 font-mono text-[11px] font-medium">{ch.roman}</span>
                {ch.name}
              </OptionButton>
            ))}
          </div>
          <button
            type="button"
            className="opt opt-ghost aria-disabled:opacity-40"
            aria-disabled={len <= MIN_CHORDS}
            onClick={() => {
              if (len <= MIN_CHORDS) return;
              c().removeChord(slot);
              onSlot(Math.min(slot, len - 2));
            }}
          >
            {COPY.remove}
          </button>
        </div>
      ) : (
        <p className="text-[13px] text-dim">{COPY.noneSelected}</p>
      )}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <button
          type="button"
          className="opt aria-disabled:opacity-40"
          aria-disabled={len >= MAX_CHORDS}
          onClick={() => {
            if (len >= MAX_CHORDS) return;
            c().addChord();
            onSlot(len);
          }}
        >
          + {COPY.addChord}
        </button>
        <p className="text-[14px] text-dim">{COPY.progressionHint}</p>
      </div>
    </div>
  );
}

/** One bar of chord rhythm on a step grid: strike, stretch, shorten and delete hits. */
export function RhythmEditor() {
  const { degrees, rhythm, changeEvery } = useLoop();
  const grid = useChords((s) => s.rhythmGrid);
  const [selected, setSelected] = useState(-1);
  const c = useChords.getState;
  const cells = chordStepCells(rhythm);
  const sel = selected >= 0 && (rhythm[selected] ?? 0) > 0 ? selected : -1;

  /** Hear the chord the loop plays at this step, for as long as the hit rings. */
  const hearHit = (step: number) => {
    const len = useChords.getState().rhythm[step] ?? 0;
    const chord = loopChord(chordIndexAt(0, step, changeEvery, degrees.length));
    if (len && chord) hear(chord, Math.max(0.15, len * sixteenth(useTransport.getState().bpm)));
  };

  const cell = (s: number): StepGridCell => {
    const v = cells[s];
    const isSel = s === sel;
    const extra = grid === 8 && (rhythm[s + 1] ?? 0) > 0 ? `, ${STEP_GRID_COPY.hiddenNote}` : '';
    const what =
      v === 'hit'
        ? `${COPY.hit}, ${lengthName(rhythm[s] ?? 1)}`
        : v === 'held'
          ? COPY.held
          : COPY.empty;
    return {
      label: `${COPY.rowName}, ${positionName(s)}: ${what}${isSel ? ', selected' : ''}${extra}`,
      pressed: v === 'hit',
      background: v === 'held' ? HELD : undefined,
      content: isSel ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-[3px] rounded-[2px] border-2 border-bg"
        />
      ) : undefined,
    };
  };

  const rows: StepGridRow[] = [
    {
      id: 'chord',
      name: COPY.rowName,
      label: (
        <span className="font-mono text-[12px] font-bold" style={{ color: ORANGE }}>
          CHORD
        </span>
      ),
      color: ORANGE,
      cell,
    },
  ];

  const onCell = (_row: string, s: number, e: MouseEvent<HTMLButtonElement>) => {
    if (e.shiftKey) {
      c().stretchHit(s);
      const at = hitAt(useChords.getState().rhythm, s);
      setSelected(at);
      if (at >= 0) hearHit(at);
      return;
    }
    c().strike(s);
    // Read the rhythm back from the store: `rhythm` above is still the pre-click render value.
    const on = (useChords.getState().rhythm[s] ?? 0) > 0;
    setSelected(on ? s : -1);
    if (on) hearHit(s);
  };

  const onKey = (_row: string, s: number, e: KeyboardEvent<HTMLButtonElement>) => {
    const at = hitAt(useChords.getState().rhythm, s);
    if (at < 0) return;
    if (e.key === 'Delete' || e.key === 'Backspace') {
      e.preventDefault();
      c().removeHit(at);
      setSelected(-1);
    } else if (e.shiftKey && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
      e.preventDefault();
      c().nudgeHit(at, e.key === 'ArrowRight' ? 1 : -1);
      setSelected(at);
    }
  };

  const len = sel >= 0 ? (rhythm[sel] ?? 0) : 0;
  const max = sel >= 0 ? maxHitLength(rhythm, sel) : 0;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="label">{COPY.rhythmLabel}</span>
        <LengthGridControls
          bars={1}
          grid={grid}
          color={ORANGE}
          showLength={false}
          onBars={() => {}}
          onGrid={(g) => c().setRhythmGrid(g)}
        />
      </div>
      <StepGrid
        label={COPY.rhythmGridLabel}
        rows={rows}
        isOn={(_row, s) => (rhythm[s] ?? 0) > 0}
        onToggle={onCell}
        onCellKeyDown={onKey}
        bars={1}
        grid={grid}
        playModes={PLAY_MODES}
        labelWidth={64}
        minBarWidth={MIN_BAR}
        cellClass="h-10"
        rowGap={3}
        beatColor="#424242"
      />
      {sel >= 0 ? (
        <div
          role="group"
          aria-label={`${COPY.selected}, ${positionName(sel)}`}
          className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-[4px] border border-line bg-inset px-3 py-2"
        >
          <span className="font-mono text-[12px] text-ink">
            <span className={LABEL}>{COPY.selected}</span> {positionName(sel)} · {lengthName(len)}
          </span>
          <div className="flex flex-wrap items-center gap-1">
            <button
              type="button"
              className="opt aria-disabled:opacity-40"
              aria-disabled={len <= 1}
              onClick={() => {
                if (len <= 1) return;
                c().nudgeHit(sel, -1);
                hearHit(sel);
              }}
            >
              {COPY.shorter}
            </button>
            <button
              type="button"
              className="opt aria-disabled:opacity-40"
              aria-disabled={len >= max}
              onClick={() => {
                if (len >= max) return;
                c().nudgeHit(sel, 1);
                hearHit(sel);
              }}
            >
              {COPY.longer}
            </button>
            <button
              type="button"
              className="opt opt-ghost"
              onClick={() => {
                c().removeHit(sel);
                setSelected(-1);
              }}
            >
              {COPY.delete}
            </button>
          </div>
        </div>
      ) : (
        <p className="text-[13px] text-dim">{COPY.noneSelectedHit}</p>
      )}
      <p className="text-[14px] text-dim">{COPY.rhythmHint}</p>
    </div>
  );
}
