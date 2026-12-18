/**
 * @file src/components/chords/LoopBuilder.tsx
 * @author Asifur Rahman
 * @description The loop builder panel on the Chords page. Exports `LoopBuilder`, plus `LoopButton`,
 * which the melody sketch and the starting loops reuse.
 */
'use client';

import { useState, type CSSProperties } from 'react';
import Link from 'next/link';
import { Button, Label, Panel, PlayGlyph, Segmented, StopGlyph, cx } from '@/components/v3';
import { ToolsReveal } from '@/components/ui/ToolsReveal';
import { CHANGE_OPTIONS, CHORD_RHYTHMS } from '@/theory/rhythms';
import { chordIndexAt, loopBars } from '@/theory/progressions';
import { RHYTHM_COPY } from '@/content/chords';
import { CHORD_LOOP_COPY as COPY, VOICING_COPY } from '@/content/chordLoop';
import { useChords } from '@/store/chords';
import { useTransport } from '@/store/transport';
import { togglePlayback } from '@/audio/engine';
import { ChordBlock } from './ChordBlock';
import { ArrangementStrip, RhythmClip, type ArrangementClip } from './LiveClipViews';
import { CHORD_SLOT, ChordSlots, ProgressionTools, RhythmEditor } from './ChordLoopEditor';
import { useKey } from './useKey';
import { useLoop } from './useLoop';
import { MidiExport } from './MidiExport';
import { LOOP_KEYBOARD_ID, LoopKeyboard, VoicedNotes, VoicingToggle } from './LoopVoicing';

const BAR_COLORS = ['#FF8A4C', '#FFB32C', '#F2E55C', '#B9E86A'];
const LINK = 'text-amber-text underline underline-offset-2 hover:text-amber';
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
    if (!hasChords || !len) return { b, label: 'no chords' };
    const names: string[] = [];
    for (let h = 0; h < 16; h += 8) {
      const n = k.chords[degrees[chordIndexAt(b, h, changeEvery, len)]!]!.name;
      if (names[names.length - 1] !== n) names.push(n);
    }
    return { b, label: names.join('  ') };
  });

  // The same eight bars as clips: one per chord change, as long as the chord lasts.
  const clips: ArrangementClip[] = [];
  if (hasChords && len) {
    for (let s = 0; s < 8 * 16; s += Math.min(changeEvery, 8 * 16)) {
      const at = chordIndexAt(firstBar + Math.floor(s / 16), s % 16, changeEvery, len);
      clips.push({
        start: s,
        len: Math.min(changeEvery, 8 * 16 - s),
        name: k.chords[degrees[at]!]!.name,
        color: BAR_COLORS[at % 4]!,
      });
    }
  }
  const playStep = barNow >= 0 ? (barNow - firstBar) * 16 + step : -1;

  const strip = (
    <RhythmClip
      steps={loop.rhythm}
      step={running ? step : -1}
      color={BAR_COLORS[0]!}
      label={`One bar of ${rhythmEdited ? 'your own chord rhythm' : `the ${rhythm.name} rhythm`}`}
    />
  );

  return (
    // Not grown: the panel ends under "Take it to Live" and reads as one block. On a short screen
    // it still shrinks to the column and its body scrolls.
    <Panel
      title="Loop builder"
      color="var(--color-orange)"
      meta={meta}
      bodyClassName="[&>*]:flex-none"
    >
      <div className="flex min-w-0 flex-col gap-2.5">
        <Label>{RHYTHM_COPY.chordsLabel}</Label>
        <div className="flex flex-wrap items-start gap-3">
          <div className="flex min-w-0 flex-1 flex-wrap gap-1" aria-live="polite">
            {editing && hasChords ? (
              <ChordSlots slot={slot} onSlot={setSlot} nowChord={nowChord} />
            ) : (
              degrees.map((d, i) => (
                <div key={i} className={CHORD_SLOT}>
                  <ChordBlock
                    roman={k.chords[d]!.roman}
                    name={k.chords[d]!.name}
                    lit={i === nowChord}
                  />
                  <VoicedNotes index={i} />
                </div>
              ))
            )}
          </div>
          <div className="ml-auto flex flex-none flex-wrap justify-end gap-1.5">
            <Button pressed={drumsInLoop} onClick={() => set({ drumsInLoop: !drumsInLoop })}>
              Drums
            </Button>
            <LoopButton running={running} />
          </div>
        </div>

        {hasChords ? <VoicingToggle /> : null}

        <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5">
          <Button
            size="sm"
            aria-expanded={editing}
            aria-controls={`${PROG_TOOLS_ID} ${RHYTHM_TOOLS_ID}`}
            onClick={() => setEditing((e) => !e)}
          >
            {editing ? COPY.editClose : COPY.editOpen}
          </Button>
          {hasChords ? (
            <Button
              size="sm"
              aria-expanded={showKeys}
              aria-controls={LOOP_KEYBOARD_ID}
              onClick={() => setShowKeys((o) => !o)}
            >
              {showKeys ? VOICING_COPY.keyboardClose : VOICING_COPY.keyboardOpen}
            </Button>
          ) : null}
          {edited ? (
            <>
              <span className="tag" style={{ '--tag': 'var(--color-orange)' } as CSSProperties}>
                {COPY.edited}
              </span>
              <Button
                size="sm"
                variant="ghost"
                className="text-amber-text underline underline-offset-2"
                title={COPY.backToPresetHint}
                onClick={() => {
                  useChords.getState().resetLoopToPreset();
                  setSlot(-1);
                }}
              >
                {COPY.backToPreset}
              </Button>
            </>
          ) : null}
        </div>

        <ToolsReveal open={editing} id={PROG_TOOLS_ID}>
          <ProgressionTools slot={slot} onSlot={setSlot} />
        </ToolsReveal>
        <ToolsReveal open={showKeys && hasChords} id={LOOP_KEYBOARD_ID}>
          <LoopKeyboard nowChord={nowChord} />
        </ToolsReveal>

        <p className="text-[13.5px] text-pretty text-dim">
          {hasChords
            ? progEdited
              ? COPY.progEditedNote
              : RHYTHM_COPY.loadHint
            : 'This scale has no chord row, so the loop plays drums and melody only. Pick a seven-note scale for chords.'}{' '}
          <Link href={RHYTHM_COPY.gridHref} className={LINK}>
            {RHYTHM_COPY.gridLink}
          </Link>
        </p>
      </div>

      <div
        className={cx(
          'grid grid-cols-1 gap-x-6 gap-y-3.5 border-t border-line pt-3.5',
          !editing && 'min-[1180px]:grid-cols-2',
        )}
      >
        <div className="flex min-w-0 flex-col gap-2">
          <Label>{RHYTHM_COPY.rhythmLabel}</Label>
          <div role="group" aria-label="Chord rhythm" className="flex flex-wrap gap-1">
            {CHORD_RHYTHMS.map((r, i) => (
              <Button
                key={r.name}
                size="sm"
                pressed={!rhythmEdited && i === rhythmIndex}
                onClick={() => useChords.getState().loadRhythm(i)}
              >
                {r.name}
              </Button>
            ))}
          </div>
          {editing ? null : strip}
          <ToolsReveal open={editing} id={RHYTHM_TOOLS_ID}>
            <RhythmEditor />
          </ToolsReveal>
          <p className="text-[13.5px] text-pretty text-dim">
            {RHYTHM_COPY.stripNote} {rhythmEdited ? COPY.rhythmEditedNote : rhythm.note}
          </p>
        </div>

        <div className="@container flex min-w-0 flex-col gap-2">
          <Label>{RHYTHM_COPY.changeLabel}</Label>
          <Segmented
            label={RHYTHM_COPY.changeLabel}
            items={CHANGE_OPTIONS.map((c) => ({ value: c.steps, label: c.label }))}
            value={changeEvery}
            onChange={(steps) => set({ changeEvery: steps })}
            size="sm"
            className="self-start"
          />
          <ArrangementStrip
            clips={clips}
            firstBar={firstBar}
            steps={loop.rhythm}
            playStep={playStep}
            label={`The next eight bars: ${barMap.map((m) => `bar ${m.b + 1} ${m.label}`).join(', ')}`}
          />
          <p className="text-[13.5px] text-pretty text-dim">
            {RHYTHM_COPY.barMapNote} {change.note}
          </p>
        </div>
      </div>

      {hasChords ? (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-line pt-3.5">
          <Label>{RHYTHM_COPY.exportLabel}</Label>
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
    <Button variant="primary" aria-pressed={running} onClick={() => togglePlayback('loop')}>
      {running ? <StopGlyph /> : <PlayGlyph />}
      {running ? 'Stop' : 'Play loop'}
    </Button>
  );
}
