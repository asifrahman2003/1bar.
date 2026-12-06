/**
 * @file src/components/chords/LoopBuilder.tsx
 * @author Asifur Rahman
 * @description The loop builder panel on the Chords page. Exports `LoopBuilder`, plus `LoopButton`
 * and `BeatLabels`, which the melody sketch and the chords-on-the-grid lesson reuse.
 */
'use client';

import { useState, type CSSProperties, type ReactNode } from 'react';
import { beatLabels } from '@/theory/position';
import Link from 'next/link';
import { Panel } from '@/components/ui/Panel';
import { OptionButton } from '@/components/ui/OptionButton';
import { ChoiceGroup } from '@/components/ui/ChoiceGroup';
import { RevealToggle, ToolsReveal } from '@/components/ui/ToolsReveal';
import { CHANGE_OPTIONS, CHORD_RHYTHMS } from '@/theory/rhythms';
import { chordIndexAt, loopBars } from '@/theory/progressions';
import { chordStepCells } from '@/theory/loop';
import { RHYTHM_COPY } from '@/content/chords';
import { CHORD_LOOP_COPY as COPY, VOICING_COPY } from '@/content/chordLoop';
import { useChords } from '@/store/chords';
import { useTransport } from '@/store/transport';
import { togglePlayback } from '@/audio/engine';
import { ChordBlock } from './ChordBlock';
import { ChordSlots, ProgressionTools, RhythmEditor } from './ChordLoopEditor';
import { useKey } from './useKey';
import { useLoop } from './useLoop';
import { MidiExport } from './MidiExport';
import { LOOP_KEYBOARD_ID, LoopKeyboard, VoicedNotes, VoicingToggle } from './LoopVoicing';

const BAR_COLORS = ['#FF8A4C', '#FFB32C', '#F2E55C', '#B9E86A'];
const HIT = '#FF8A4C';
const HELD = '#8A4F30';
const REST = '#323232';
const REST_BEAT = '#424242';
const PROG_TOOLS_ID = 'chord-loop-progression';
const RHYTHM_TOOLS_ID = 'chord-loop-rhythm';

/**
 * The loop builder: the loop's progression, chord rhythm, "change chord every",
 * and a bar map. Out of the box it plays presets; "Edit this loop" makes the
 * chords and the rhythm editable. What it plays is the store's active loop.
 */
export function LoopBuilder() {
  const k = useKey();
  const loop = useLoop();
  const rhythmIndex = useChords((s) => s.rhythmIndex);
  const progEdited = useChords((s) => s.progEdited);
  const rhythmEdited = useChords((s) => s.rhythmEdited);
  const drumsInLoop = useChords((s) => s.drumsInLoop);
  const set = useChords((s) => s.set);
  const mode = useTransport((s) => s.mode);
  const step = useTransport((s) => s.step);
  const bar = useTransport((s) => s.bar);
  const [editing, setEditing] = useState(false);
  const [slot, setSlot] = useState(-1);
  const [showKeys, setShowKeys] = useState(false);

  const { degrees, changeEvery, hasChords } = loop;
  const running = mode === 'loop';
  const len = degrees.length;
  const rhythm = CHORD_RHYTHMS[rhythmIndex]!;
  // Which chord and bar are sounding, from the transport's playhead; -1 while stopped.
  const nowChord = running && step >= 0 && len ? chordIndexAt(bar, step, changeEvery, len) : -1;
  const barNow = running && step >= 0 ? bar : -1;
  // The bar map shows eight bars at a time and pages along with the playhead.
  const firstBar = barNow < 0 ? 0 : barNow - (barNow % 8);
  const change = CHANGE_OPTIONS.find((c) => c.steps === changeEvery) ?? CHANGE_OPTIONS[1]!;
  const bars = loopBars(len, changeEvery);
  const meta = hasChords
    ? `Loop: ${bars} ${bars === 1 ? 'bar' : 'bars'}`
    : 'No chords in this scale';
  const edited = (hasChords && progEdited) || rhythmEdited;

  const barMap = Array.from({ length: 8 }, (_, i) => {
    const b = firstBar + i;
    if (!hasChords || !len) return { b, label: 'no chords', color: '#3A3A3A' };
    const names: string[] = [];
    for (let h = 0; h < 16; h += 8) {
      const n = k.chords[degrees[chordIndexAt(b, h, changeEvery, len)]!]!.name;
      if (names[names.length - 1] !== n) names.push(n);
    }
    return {
      b,
      label: names.join('  '),
      color: BAR_COLORS[chordIndexAt(b, 0, changeEvery, len) % 4]!,
    };
  });

  const strip = (
    <div className="flex flex-col gap-2">
      <BeatLabels />
      <div
        role="img"
        aria-label={`One bar of ${rhythmEdited ? 'your own chord rhythm' : `the ${rhythm.name} rhythm`}`}
        className="grid grid-cols-16 gap-[3px]"
      >
        {chordStepCells(loop.rhythm).map((c, i) => (
          <span
            key={i}
            className="h-[30px] rounded-[3px]"
            style={{
              background: c === 'hit' ? HIT : c === 'held' ? HELD : i % 4 === 0 ? REST_BEAT : REST,
              boxShadow: running && step === i ? 'inset 0 0 0 2px #fff' : undefined,
            }}
          />
        ))}
      </div>
    </div>
  );

  return (
    <Panel
      title="Loop builder"
      color="var(--color-orange)"
      meta={meta}
      bodyClassName="flex flex-col gap-[18px] p-4 sm:p-5"
    >
      <div className="flex flex-col gap-3">
        <span className="label">{RHYTHM_COPY.chordsLabel}</span>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1" aria-live="polite">
            {editing && hasChords ? (
              <ChordSlots slot={slot} onSlot={setSlot} nowChord={nowChord} />
            ) : (
              degrees.map((d, i) => (
                <div key={i} className="flex min-w-[76px] flex-col gap-1 sm:min-w-[100px]">
                  <ChordBlock
                    className="px-3"
                    roman={k.chords[d]!.roman}
                    name={k.chords[d]!.name}
                    lit={i === nowChord}
                  />
                  <VoicedNotes index={i} />
                </div>
              ))
            )}
          </div>
          <div className="ml-auto flex flex-wrap justify-end gap-1.5">
            <button
              type="button"
              aria-pressed={drumsInLoop}
              onClick={() => set({ drumsInLoop: !drumsInLoop })}
              className="inline-flex h-[46px] items-center rounded-[4px] border px-3.5 text-[14px] font-semibold transition-colors active:scale-[0.97]"
              style={
                drumsInLoop
                  ? {
                      background: 'var(--color-amber)',
                      borderColor: 'var(--color-amber)',
                      color: 'var(--color-bg)',
                    }
                  : { borderColor: 'var(--color-faint)' }
              }
            >
              Drums
            </button>
            <LoopButton running={running} />
          </div>
        </div>

        {hasChords ? <VoicingToggle /> : null}

        <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5">
          <RevealToggle
            open={editing}
            onToggle={() => setEditing((e) => !e)}
            controls={`${PROG_TOOLS_ID} ${RHYTHM_TOOLS_ID}`}
            openLabel={COPY.editOpen}
            closeLabel={COPY.editClose}
            color="var(--color-orange)"
          />
          {hasChords ? (
            <RevealToggle
              open={showKeys}
              onToggle={() => setShowKeys((o) => !o)}
              controls={LOOP_KEYBOARD_ID}
              openLabel={VOICING_COPY.keyboardOpen}
              closeLabel={VOICING_COPY.keyboardClose}
              color="var(--color-orange)"
            />
          ) : null}
          {edited ? (
            <>
              <span className="tag" style={{ '--tag': 'var(--color-orange)' } as CSSProperties}>
                {COPY.edited}
              </span>
              <button
                type="button"
                className="min-h-8 px-1 text-[13px] font-semibold text-amber underline max-[820px]:min-h-11"
                title={COPY.backToPresetHint}
                onClick={() => {
                  useChords.getState().resetLoopToPreset();
                  setSlot(-1);
                }}
              >
                {COPY.backToPreset}
              </button>
            </>
          ) : null}
        </div>

        <ToolsReveal open={editing} id={PROG_TOOLS_ID}>
          <ProgressionTools slot={slot} onSlot={setSlot} />
        </ToolsReveal>
        <ToolsReveal open={showKeys && hasChords} id={LOOP_KEYBOARD_ID}>
          <LoopKeyboard nowChord={nowChord} />
        </ToolsReveal>
      </div>

      <p className="text-[14px] text-dim">
        {hasChords
          ? progEdited
            ? COPY.progEditedNote
            : RHYTHM_COPY.loadHint
          : 'This scale has no chord row, so the loop plays drums and melody only. Pick a seven-note scale for chords.'}{' '}
        <Link href={RHYTHM_COPY.gridHref} className="font-semibold text-amber underline">
          {RHYTHM_COPY.gridLink}
        </Link>
      </p>

      <div className="flex flex-col gap-2">
        <span className="label">{RHYTHM_COPY.rhythmLabel}</span>
        <ChoiceGroup
          label="Chord rhythm"
          options={CHORD_RHYTHMS.map((r, i) => ({ value: i, label: r.name }))}
          value={rhythmEdited ? null : rhythmIndex}
          onChange={(i) => useChords.getState().loadRhythm(i)}
          minForSelect={6}
          placeholder="Your own rhythm"
        />
        <ToolsReveal open={!editing} id="chord-loop-strip">
          {strip}
        </ToolsReveal>
        <ToolsReveal open={editing} id={RHYTHM_TOOLS_ID}>
          <RhythmEditor />
        </ToolsReveal>
        <ul className="flex flex-wrap gap-x-[18px] gap-y-1.5 text-[13px] text-dim">
          <LegendItem swatch={{ background: HIT }}>{RHYTHM_COPY.legend.hit}</LegendItem>
          <LegendItem swatch={{ background: HELD }}>{RHYTHM_COPY.legend.held}</LegendItem>
          <LegendItem swatch={{ background: REST }}>{RHYTHM_COPY.legend.rest}</LegendItem>
          <LegendItem swatch={{ boxShadow: 'inset 0 0 0 2px #fff' }}>
            {RHYTHM_COPY.legend.playhead}
          </LegendItem>
        </ul>
        <p className="text-[14px] text-dim">
          {RHYTHM_COPY.stripNote} {rhythmEdited ? COPY.rhythmEditedNote : rhythm.note}
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <span className="label">{RHYTHM_COPY.changeLabel}</span>
        <div className="flex flex-wrap gap-1">
          {CHANGE_OPTIONS.map((c) => (
            <OptionButton
              key={c.steps}
              on={c.steps === changeEvery}
              onClick={() => set({ changeEvery: c.steps })}
            >
              {c.label}
            </OptionButton>
          ))}
        </div>
        <div
          role="img"
          aria-label={`The next eight bars: ${barMap.map((m) => `bar ${m.b + 1} ${m.label}`).join(', ')}`}
          className="grid grid-cols-4 gap-[3px] sm:grid-cols-8"
        >
          {barMap.map(({ b, label, color }) => (
            <span
              key={b}
              className="flex h-11 flex-col justify-center rounded-[3px] px-2 py-1 text-bg"
              style={{
                background: color,
                boxShadow: b === barNow ? 'inset 0 0 0 2px #fff' : undefined,
              }}
            >
              <span className="font-mono text-[11px] leading-tight">BAR {b + 1}</span>
              <span className="overflow-hidden text-[13px] leading-tight font-bold text-ellipsis whitespace-pre">
                {label}
              </span>
            </span>
          ))}
        </div>
        <p className="text-[14px] text-dim">
          {RHYTHM_COPY.barMapNote} {change.note}
        </p>
      </div>

      {hasChords ? (
        <div className="flex flex-wrap items-center gap-3 border-t border-line pt-4">
          <span className="label w-full">{RHYTHM_COPY.exportLabel}</span>
          <MidiExport what="loop" />
          <span className="text-[13px] text-dim">
            Drag the file onto a MIDI track in Live. Set the clip to loop.
          </span>
        </div>
      ) : null}
    </Panel>
  );
}

/** "Play loop" / "Stop", shared by the loop builder and the melody sketch. */
export function LoopButton({ running }: { running: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={running}
      onClick={() => togglePlayback('loop')}
      className="inline-flex h-[46px] items-center rounded-[4px] border border-amber px-[18px] text-[15px] font-semibold transition-[filter,transform] hover:brightness-110 active:scale-[0.97]"
      style={
        running
          ? { color: 'var(--color-amber)' }
          : { background: 'var(--color-amber)', color: 'var(--color-bg)' }
      }
    >
      {running ? 'Stop' : 'Play loop'}
    </button>
  );
}

/** 1.1 to 1.4 over a 16-step strip, like the ruler in Live's piano roll. */
export function BeatLabels() {
  return (
    <div aria-hidden="true" className="grid grid-cols-4 gap-[3px] font-mono text-[12px] text-dim">
      {beatLabels(1).map((b) => (
        <span key={b}>{b}</span>
      ))}
    </div>
  );
}

function LegendItem({ swatch, children }: { swatch: CSSProperties; children: ReactNode }) {
  return (
    <li className="flex items-center gap-1.5">
      <span aria-hidden="true" className="size-3.5 shrink-0 rounded-[3px]" style={swatch} />
      {children}
    </li>
  );
}
