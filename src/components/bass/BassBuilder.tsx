/**
 * @file src/components/bass/BassBuilder.tsx
 * @author Asifur Rahman
 * @description The Bassline builder panel on the Bass page: the play row, the roots of the chord
 * loop the bass follows, the loop and how often its chords change, and the step grid with the kick
 * row above the bass. "Edit this bassline" opens the generators and the note toolbar. Exports
 * BassBuilder.
 *
 * Every note is stored as a role (root, fifth, octave, approach) rather than a pitch, so edits keep
 * following the chords when the key or loop changes.
 */
'use client';

import type { CSSProperties, KeyboardEvent, MouseEvent, ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { StepGrid } from '@/components/ui/StepGrid';
import { EASE_OUT } from '@/components/motion/Reveal';
import { Button, Label, Panel, Segmented, Select, cx, evenColumns } from '@/components/v3';
import { useKey } from '@/components/chords/useKey';
import { useLoop } from '@/components/chords/useLoop';
import { CHORD_LOOP_COPY } from '@/content/chordLoop';
import { BASSLINE_COPY as COPY } from '@/content/bassline';
import { sameDegrees } from '@/theory/loop';
import { BASS_PATTERNS } from '@/theory/bass';
import { noteAt } from '@/theory/bassline';
import { CHANGE_OPTIONS } from '@/theory/rhythms';
import { chordIndexAt } from '@/theory/progressions';
import { previewBassNote } from '@/audio/engine';
import { useBass } from '@/store/bass';
import { useChords } from '@/store/chords';
import { useTransport } from '@/store/transport';
import { BassControls } from './BassControls';
import { BassEditTools } from './BassEditTools';
import { BassMidiExport } from './BassMidiExport';
import { BassNoteToolbar } from './BassNoteToolbar';
import { BassSound } from './BassSound';
import { HELD, MIN_BAR, soft, useBassRows } from './bassRows';

const PLAY_MODES = ['bass'] as const;
/**
 * With one bar, a bass step is about as tall as it is wide, like Live's step sequencer: the cell
 * width is the grid's width (a container query) less the row names and gaps, over 16. Longer
 * lines have narrower cells, so those keep a fixed height instead of turning into thin slabs.
 */
const SQUARE = 'h-[clamp(32px,calc((100cqw_-_103px)/16),44px)]';
const TOOLS_ID = 'bass-edit-tools';
const NOTE_TOOLS_ID = 'bass-note-tools';

/** Opens and closes a block of tools with a short height and fade. */
function ToolsReveal({ open, id, children }: { open: boolean; id: string; children: ReactNode }) {
  const reduce = useReducedMotion();
  return (
    <div id={id} className="contents">
      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            key="tools"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.28, ease: EASE_OUT }}
            className="-mx-1 flex-none overflow-hidden px-1"
          >
            <div className="py-0.5">{children}</div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

/** A small pill next to the pattern name: "Edited", "2 bars". */
function Pill({ children, color }: { children: ReactNode; color: string }) {
  return (
    <span
      className="rounded-[3px] border px-1.5 font-mono text-[10.5px] leading-4 font-semibold whitespace-nowrap"
      style={{ color, borderColor: `color-mix(in srgb, ${color} 55%, transparent)` }}
    >
      {children}
    </span>
  );
}

/**
 * Plays a bassline with the drums and the chord loop. Out of the box it shows the preset picked
 * in the Patterns list; "Edit this bassline" opens the grid for editing, with generators, Length
 * and Grid. `selected` is the note the toolbar edits, kept by the page so picking a preset can
 * clear it.
 */
export function BassBuilder({
  editing,
  onEditing,
  selected,
  onSelect,
}: {
  editing: boolean;
  onEditing: (open: boolean) => void;
  selected: number;
  onSelect: (step: number) => void;
}) {
  const k = useKey();
  const patternIndex = useBass((s) => s.patternIndex);
  const edited = useBass((s) => s.edited);
  const bars = useBass((s) => s.bars);
  const grid = useBass((s) => s.grid);
  const { degrees, changeEvery, hasChords } = useLoop();
  const progIndex = useChords((s) => s.progIndex);
  const progEdited = useChords((s) => s.progEdited);
  const playing = useTransport((s) => s.mode === 'bass');
  const { rows: laneRows, isOn } = useBassRows({ editing, selected });
  const rows =
    bars === 1
      ? laneRows.map((r) => (r.id === 'bass' ? { ...r, cellClass: SQUARE } : r))
      : laneRows;
  // Actions are read through getState() in handlers, so the component does not subscribe to them.
  const b = useBass.getState;

  const prog = progEdited ? undefined : k.progressions[progIndex];
  const loop = degrees.map((d) => k.chords[d]!);
  // Only the chord index is selected, so this re-renders on a chord change, not every step.
  const nowChord = useTransport((s) =>
    s.mode === 'bass' && s.step >= 0 && loop.length
      ? chordIndexAt(s.bar, s.step, changeEvery, loop.length)
      : -1,
  );
  const pattern = BASS_PATTERNS[patternIndex]!;
  const loopIndex = k.progressions.findIndex((p) => sameDegrees(degrees, p.degrees));

  /** Preview one note after an edit, unless the bassline is already playing. */
  const hear = (step: number) => {
    // Fresh from the store: the line may have changed in this same click.
    const n = useBass.getState().line[step];
    if (n && useTransport.getState().mode !== 'bass') previewBassNote(n, step);
  };

  // Click cycles a cell's role; Shift+click stretches the note before it up to this step.
  const onCell = (row: string, s: number, e: MouseEvent<HTMLButtonElement>) => {
    if (row !== 'bass') return;
    if (e.shiftKey) {
      b().stretch(s);
      const at = noteAt(useBass.getState().line, s);
      if (at >= 0) onSelect(at);
    } else {
      b().cycle(s);
      onSelect(s);
      hear(s);
    }
  };

  // Keyboard editing: Delete removes the note under the cell, Shift+Left/Right changes its length.
  const onKey = (row: string, s: number, e: KeyboardEvent<HTMLButtonElement>) => {
    if (row !== 'bass') return;
    const at = noteAt(useBass.getState().line, s);
    if (at < 0) return;
    if (e.key === 'Delete' || e.key === 'Backspace') {
      e.preventDefault();
      b().remove(at);
    } else if (e.shiftKey && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
      e.preventDefault();
      b().nudgeLength(at, e.key === 'ArrowRight' ? 1 : -1);
      onSelect(at);
    }
  };

  const tiles = hasChords ? loop : [null];

  return (
    <Panel
      title="Bassline builder"
      color="var(--color-orange)"
      meta={`${hasChords ? `${prog?.title ?? CHORD_LOOP_COPY.ownTitle} · ` : ''}${k.title}`}
      actions={<BassMidiExport />}
      grow
    >
      <BassControls />

      <div className="@container flex flex-col gap-1.5">
        <Label>Roots of the loop</Label>
        {/*
          Whole rows only: 4 chords sit 4 across, or 2 and 2 in a narrow panel, never 3 and 1.
          A chord name never breaks inside its tile.
        */}
        <div
          aria-live="polite"
          className="grid grid-cols-[repeat(var(--narrow),minmax(0,1fr))] gap-1 @min-[380px]:grid-cols-[repeat(var(--wide),minmax(0,1fr))]"
          style={
            {
              '--wide': evenColumns(tiles.length, 4),
              '--narrow': evenColumns(tiles.length, 2),
            } as CSSProperties
          }
        >
          {tiles.map((c, i) => {
            const now = i === nowChord || (!hasChords && playing);
            return (
              <div
                key={i}
                className={cx(
                  'v3-lcd !h-auto min-w-0 flex-col !items-start justify-center px-2.5 py-1.5',
                  now && 'shadow-[inset_0_0_0_1px_var(--color-amber)]',
                )}
              >
                <span className="font-mono text-[10.5px] leading-tight whitespace-nowrap text-faint">
                  {c ? `${c.roman} · ${c.name}` : k.title}
                </span>
                <span
                  className={cx(
                    'font-mono text-[14px] leading-tight font-semibold whitespace-nowrap',
                    now ? 'text-amber-text' : 'text-ink',
                  )}
                >
                  Bass {c ? c.root : k.names[0]}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label>Sound</Label>
        <BassSound />
      </div>

      {hasChords ? (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <Select
            label="Chord loop"
            showLabel
            className="min-w-[230px] flex-1"
            options={k.progressions.map((p, i) => ({ value: i, label: p.title, group: p.style }))}
            value={loopIndex < 0 ? null : loopIndex}
            onChange={(i) => useChords.getState().loadProgression(i)}
            placeholder="Your own loop"
          />
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <span aria-hidden="true" className="v3-label whitespace-nowrap">
              Change every
            </span>
            <Segmented
              label="Change chord every"
              size="sm"
              value={changeEvery}
              onChange={(steps) => useChords.getState().set({ changeEvery: steps })}
              items={CHANGE_OPTIONS.map((c) => ({ value: c.steps, label: c.label }))}
            />
          </div>
          {progEdited ? (
            <p className="w-full text-[13.5px] text-pretty text-dim">{CHORD_LOOP_COPY.bassOwn}</p>
          ) : null}
        </div>
      ) : (
        <p className="text-[13.5px] text-pretty text-dim">
          This scale has no chord row, so the bass stays on the root of the key.
        </p>
      )}

      <div className="flex flex-col gap-2.5">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5">
          <Label>Pattern</Label>
          <span className="text-[13.5px] font-semibold whitespace-nowrap text-ink">
            {edited ? 'Your own line' : pattern.name}
          </span>
          {edited ? <Pill color="var(--color-orange)">{COPY.edited}</Pill> : null}
          {bars > 1 ? <Pill color="var(--color-faint)">{bars} bars</Pill> : null}
          {edited || bars > 1 ? (
            <Button
              size="sm"
              variant="ghost"
              title={COPY.backToPresetHint}
              className="!px-1.5 text-amber-text underline underline-offset-2"
              onClick={() => {
                b().resetToPreset();
                onSelect(-1);
              }}
            >
              {COPY.backToPreset}
            </Button>
          ) : null}
          <Button
            size="sm"
            className="ml-auto"
            aria-expanded={editing}
            aria-controls={`${TOOLS_ID} ${NOTE_TOOLS_ID}`}
            onClick={() => onEditing(!editing)}
          >
            {editing ? COPY.editClose : COPY.editOpen}
          </Button>
        </div>

        <ToolsReveal open={editing} id={TOOLS_ID}>
          <BassEditTools />
        </ToolsReveal>

        <div className="@container rounded border border-line bg-well p-2.5 max-[759px]:p-1.5">
          <StepGrid
            label={COPY.gridLabel}
            rows={rows}
            isOn={isOn}
            onToggle={onCell}
            onCellKeyDown={onKey}
            bars={bars}
            grid={grid}
            playModes={PLAY_MODES}
            labelWidth={52}
            minBarWidth={MIN_BAR}
            cellClass="h-9"
            rowGap={3}
            beatColor="var(--color-step)"
          />
        </div>

        <ToolsReveal open={editing} id={NOTE_TOOLS_ID}>
          <BassNoteToolbar step={selected} onChange={hear} />
        </ToolsReveal>

        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-[12.5px] text-dim">
          <li className="flex items-center gap-1.5 whitespace-nowrap">
            <span
              aria-hidden="true"
              className="size-3 rounded-[2px]"
              style={{ background: HELD }}
            />
            {COPY.legendHeld}
          </li>
          <li className="flex items-center gap-1.5 whitespace-nowrap">
            <span
              aria-hidden="true"
              className="size-3 rounded-[2px]"
              style={{ background: soft('var(--color-orange)') }}
            />
            {COPY.legendSoft}
          </li>
          <li className="whitespace-nowrap">{COPY.legendOctave}</li>
        </ul>
        <p className="text-[13.5px] leading-relaxed text-pretty text-dim">
          {edited ? (
            COPY.editedNote
          ) : (
            <>
              <b className="font-semibold text-ink">{pattern.name}.</b> {pattern.note}
            </>
          )}
        </p>
      </div>
    </Panel>
  );
}
