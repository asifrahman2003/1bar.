/**
 * @file src/components/bass/BassBuilder.tsx
 * @author Asifur Rahman
 * @description The Bassline builder panel on the Bass page: preset patterns, an editable step grid
 * with the kick row above it, sound choice and the chord loop the bass follows. Exports
 * BassBuilder.
 *
 * Every note is stored as a role (root, fifth, octave, approach) rather than a pitch, so edits keep
 * following the chords when the key or loop changes.
 */
'use client';

import {
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Panel } from '@/components/ui/Panel';
import { OptionButton } from '@/components/ui/OptionButton';
import { StepGrid, type StepGridCell, type StepGridRow } from '@/components/ui/StepGrid';
import { EASE_OUT } from '@/components/motion/Reveal';
import { useKey } from '@/components/chords/useKey';
import { useLoop } from '@/components/chords/useLoop';
import { CHORD_LOOP_COPY } from '@/content/chordLoop';
import { sameDegrees } from '@/theory/loop';
import { BASS_PATTERNS, BASS_ROLES } from '@/theory/bass';
import {
  ROLE_NAMES,
  describeNote,
  kickAt,
  lineCells,
  noteAt,
  type BassCellView,
} from '@/theory/bassline';
import { positionName } from '@/theory/grid';
import { CHANGE_OPTIONS } from '@/theory/rhythms';
import { chordIndexAt } from '@/theory/progressions';
import { BASS_SOUNDS } from '@/audio/bassVoice';
import { previewBass, previewBassNote, togglePlayback } from '@/audio/engine';
import { BASSLINE_COPY as COPY } from '@/content/bassline';
import { useBass } from '@/store/bass';
import { useChords } from '@/store/chords';
import { useDrums } from '@/store/drums';
import { useTransport } from '@/store/transport';
import { BassEditTools } from './BassEditTools';
import { BassMidiExport } from './BassMidiExport';
import { BassNoteToolbar } from './BassNoteToolbar';
import { ChoiceGroup } from '@/components/ui/ChoiceGroup';

const MIN_BAR = { 16: 458, 8: 240 } as const;
const PLAY_MODES = ['bass'] as const;
const HELD = '#5A3A2A';
const TOOLS_ID = 'bass-edit-tools';
const NOTE_TOOLS_ID = 'bass-note-tools';
const LABEL = (color: string, text: string) => (
  <span className="font-mono text-[12px] font-bold" style={{ color }}>
    {text}
  </span>
);

/** A softer note is drawn faded, like a lower velocity in Live's piano roll. */
const soft = (color: string) => `color-mix(in srgb, ${color} 52%, #262626)`;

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
            className="-mx-1 overflow-hidden px-1"
          >
            <div className="py-1">{children}</div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

/**
 * Plays a bassline with the drums and the chord loop. Out of the box it is a
 * preset picker; "Edit this bassline" opens the grid for editing, with
 * generators, Length and Grid. Every note is a role, so edits follow the chords.
 */
export function BassBuilder() {
  const k = useKey();
  const patternIndex = useBass((s) => s.patternIndex);
  const edited = useBass((s) => s.edited);
  const line = useBass((s) => s.line);
  const bars = useBass((s) => s.bars);
  const grid = useBass((s) => s.grid);
  const soundIndex = useBass((s) => s.soundIndex);
  const chordsOn = useBass((s) => s.chordsOn);
  const duckOn = useBass((s) => s.duck);
  const { degrees, changeEvery, hasChords } = useLoop();
  const progIndex = useChords((s) => s.progIndex);
  const progEdited = useChords((s) => s.progEdited);
  const drumsOn = useChords((s) => s.drumsInLoop);
  const setChords = useChords((s) => s.set);
  const kickRow = useDrums((s) => s.hits.k);
  const drumBars = useDrums((s) => s.bars);
  const playing = useTransport((s) => s.mode === 'bass');
  const [editing, setEditing] = useState(false);
  const [selected, setSelected] = useState(-1);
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
  const cells = lineCells(line);
  const kicks = { row: kickRow, bars: drumBars };

  /** Preview one note after an edit, unless the bassline is already playing. */
  const hear = (step: number) => {
    // Fresh from the store: the line may have changed in this same click.
    const n = useBass.getState().line[step];
    if (n && useTransport.getState().mode !== 'bass') previewBassNote(n, step);
  };

  const describeCell = (c: BassCellView | undefined) =>
    c?.kind === 'note'
      ? describeNote(c.note)
      : c?.kind === 'held'
        ? COPY.legendHeld.toLowerCase()
        : 'empty';

  const bassCell = (s: number): StepGridCell => {
    const c = cells[s];
    const isSel = editing && s === selected;
    const base: StepGridCell = {
      label: `Bass, ${positionName(s)}: ${describeCell(c)}${isSel ? ', selected' : ''}`,
      pressed: c?.kind === 'note',
    };
    if (c?.kind === 'held') return { ...base, background: HELD };
    if (c?.kind !== 'note') return base;
    const role = BASS_ROLES[c.note.role];
    const mark = c.note.octave > 0 ? '↑' : c.note.octave < 0 ? '↓' : '';
    return {
      ...base,
      background: c.note.accent ? role.color : soft(role.color),
      dot: 'var(--color-bg)',
      content: (
        <>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 grid place-items-center font-mono text-[13px] font-bold text-bg"
          >
            {role.mark}
          </span>
          {mark ? (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-[3px] z-10 font-mono text-[10px] leading-[14px] font-bold text-bg"
            >
              {mark}
            </span>
          ) : null}
          {isSel ? (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-[3px] rounded-[2px] border-2 border-bg"
            />
          ) : null}
        </>
      ),
    };
  };

  const describeBar = (bar: number) => {
    const notes: string[] = [];
    for (let s = bar * 16; s < bar * 16 + 16; s++) {
      const n = line[s];
      if (n) notes.push(`${positionName(s)} ${ROLE_NAMES[n.role]}`);
    }
    return `Bass, bar ${bar + 1}: ${notes.length ? notes.join(', ') : 'no notes'}`;
  };

  const rows: StepGridRow[] = [
    {
      id: 'kick',
      name: 'Kick',
      label: LABEL('var(--color-amber)', 'KICK'),
      color: drumsOn ? '#FFB32C' : '#6B5420',
      cellClass: 'h-[26px]',
      readOnly: {
        describe: (bar) => {
          const at: string[] = [];
          for (let s = bar * 16; s < bar * 16 + 16; s++)
            if (kickAt(kicks, s)) at.push(positionName(s));
          return `Kick, bar ${bar + 1}: ${at.length ? at.join(', ') : 'no kicks'}`;
        },
      },
    },
    {
      id: 'bass',
      name: 'Bass',
      label: LABEL('var(--color-orange)', 'BASS'),
      color: 'var(--color-orange)',
      cellClass: 'h-10',
      cell: bassCell,
      readOnly: editing ? undefined : { describe: describeBar },
    },
  ];

  // Click cycles a cell's role; Shift+click stretches the note before it up to this step.
  const onCell = (row: string, s: number, e: MouseEvent<HTMLButtonElement>) => {
    if (row !== 'bass') return;
    if (e.shiftKey) {
      b().stretch(s);
      const at = noteAt(useBass.getState().line, s);
      if (at >= 0) setSelected(at);
    } else {
      b().cycle(s);
      setSelected(s);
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
      setSelected(at);
    }
  };

  const showStatus = edited || bars > 1;

  return (
    <Panel
      title="Bassline builder"
      color="var(--color-orange)"
      meta={`${bars > 1 ? `${bars} bars · ` : ''}${hasChords ? `${prog?.title ?? CHORD_LOOP_COPY.ownTitle} · ` : ''}${k.title}`}
      bodyClassName="flex flex-col gap-5 p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1" aria-live="polite">
          {(hasChords ? loop : [null]).map((c, i) => (
            <div
              key={i}
              className="flex min-w-[84px] flex-col gap-0.5 rounded-[3px] px-3 py-2 text-bg transition-colors"
              style={{
                background:
                  i === nowChord || (!hasChords && playing) ? '#FFFFFF' : 'var(--color-orange)',
              }}
            >
              <span className="font-mono text-[12px]">
                {c ? `${c.roman} · ${c.name}` : k.title}
              </span>
              <span className="font-display text-[18px] font-semibold">
                Bass {c ? c.root : k.names[0]}
              </span>
            </div>
          ))}
        </div>
        {/* Play is always the right-most control, also when these wrap under the chord blocks. */}
        <div className="ml-auto flex flex-wrap gap-1.5">
          <OptionButton on={drumsOn} onClick={() => setChords({ drumsInLoop: !drumsOn })}>
            Drums
          </OptionButton>
          <OptionButton on={chordsOn} onClick={() => b().set({ chordsOn: !chordsOn })}>
            Chords
          </OptionButton>
          <OptionButton on={duckOn} onClick={() => b().set({ duck: !duckOn })}>
            Duck under kick
          </OptionButton>
          <button
            type="button"
            className="btn-primary ml-auto"
            aria-pressed={playing}
            onClick={() => togglePlayback('bass')}
          >
            {playing ? 'Stop' : 'Play bassline'}
          </button>
        </div>
      </div>

      {hasChords ? (
        <div className="flex flex-col gap-2">
          <span className="label">Chord loop · the bass follows the root of each chord</span>
          <ChoiceGroup
            label="Chord loop"
            options={k.progressions.map((p, i) => ({ value: i, label: p.title, group: p.style }))}
            value={k.progressions.findIndex((p) => sameDegrees(degrees, p.degrees))}
            onChange={(i) => useChords.getState().loadProgression(i)}
            minForSelect={6}
            placeholder="Your own loop"
          />
          {progEdited ? <p className="text-[14px] text-dim">{CHORD_LOOP_COPY.bassOwn}</p> : null}
        </div>
      ) : (
        <p className="text-[14px] text-dim">
          This scale has no chord row, so the bass stays on the root of the key.
        </p>
      )}

      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="label">{COPY.patternLabel}</span>
          {showStatus ? (
            <>
              {edited ? (
                <span className="tag" style={{ '--tag': 'var(--color-orange)' } as CSSProperties}>
                  {COPY.edited}
                </span>
              ) : null}
              {bars > 1 ? (
                <span className="tag" style={{ '--tag': 'var(--color-faint)' } as CSSProperties}>
                  {bars} bars
                </span>
              ) : null}
              <button
                type="button"
                className="min-h-8 px-1 text-[13px] font-semibold text-amber underline max-[820px]:min-h-11"
                title={COPY.backToPresetHint}
                onClick={() => {
                  b().resetToPreset();
                  setSelected(-1);
                }}
              >
                {COPY.backToPreset}
              </button>
            </>
          ) : null}
        </div>
        <ChoiceGroup
          label="Bass pattern"
          options={BASS_PATTERNS.map((p, i) => ({ value: i, label: p.name }))}
          value={edited ? null : patternIndex}
          onChange={(i) => {
            b().loadPattern(i);
            setSelected(-1);
          }}
          placeholder="Your own pattern"
        />
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            className="opt"
            aria-expanded={editing}
            aria-controls={`${TOOLS_ID} ${NOTE_TOOLS_ID}`}
            style={editing ? { borderColor: 'var(--color-orange)' } : undefined}
            onClick={() => setEditing((e) => !e)}
          >
            {editing ? COPY.editClose : COPY.editOpen}
          </button>
          <BassMidiExport />
        </div>

        <ToolsReveal open={editing} id={TOOLS_ID}>
          <BassEditTools />
        </ToolsReveal>

        <StepGrid
          label={COPY.gridLabel}
          rows={rows}
          isOn={(row, s) => (row === 'kick' ? kickAt(kicks, s) : !!line[s])}
          onToggle={onCell}
          onCellKeyDown={onKey}
          bars={bars}
          grid={grid}
          playModes={PLAY_MODES}
          labelWidth={64}
          minBarWidth={MIN_BAR}
          cellClass="h-10"
          rowGap={3}
          beatColor="#424242"
        />

        <ToolsReveal open={editing} id={NOTE_TOOLS_ID}>
          <BassNoteToolbar step={selected} onChange={hear} />
        </ToolsReveal>

        <div className="flex flex-wrap gap-x-[18px] gap-y-1.5 text-[13px] text-dim">
          {(['R', '5', '8', 'A'] as const)
            .map((id) => BASS_ROLES[id])
            .map((r) => (
              <span key={r.mark} className="flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className="size-3.5 rounded-[3px]"
                  style={{ background: r.color }}
                />
                {r.mark} · {r.label}
              </span>
            ))}
          <span className="flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="size-3.5 rounded-[3px]"
              style={{ background: HELD }}
            />
            {COPY.legendHeld}
          </span>
          <span className="flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="size-3.5 rounded-[3px]"
              style={{ background: soft('#FF8A4C') }}
            />
            {COPY.legendSoft}
          </span>
          <span>{COPY.legendOctave}</span>
        </div>
        <p className="text-[14px] text-dim">{edited ? COPY.editedNote : pattern.note}</p>
      </div>

      <div className="flex flex-col gap-2">
        <span className="label">Sound</span>
        <div className="flex flex-wrap gap-1">
          {BASS_SOUNDS.map((s, i) => (
            <OptionButton
              key={s.name}
              on={i === soundIndex}
              onClick={() => {
                b().set({ soundIndex: i });
                if (!playing) previewBass(i);
              }}
            >
              {s.name}
            </OptionButton>
          ))}
        </div>
        <p className="text-[14px] text-dim">{BASS_SOUNDS[soundIndex]!.note}</p>
      </div>

      <div className="flex flex-col gap-2">
        <span className="label">Change chord every</span>
        <div className="flex flex-wrap gap-1">
          {CHANGE_OPTIONS.map((c) => (
            <OptionButton
              key={c.steps}
              on={c.steps === changeEvery}
              onClick={() => setChords({ changeEvery: c.steps })}
            >
              {c.label}
            </OptionButton>
          ))}
        </div>
      </div>
    </Panel>
  );
}
