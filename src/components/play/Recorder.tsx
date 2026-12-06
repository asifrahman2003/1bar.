/**
 * @file src/components/play/Recorder.tsx
 * @author Asifur Rahman
 * @description The Play page recorder: choose a length, count-in, metronome and quantize grid,
 * record a take from your MIDI instrument, see it as a piano roll, play it back and download it
 * as a .mid clip for Live. Exports Recorder.
 *
 * The audio and timing live in `src/audio/recorder.ts`; this only renders the store. While you
 * record, the roll fills in once a 16th. The playhead is a CSS animation restarted by the run id,
 * not per-frame React state.
 */
'use client';

import type { CSSProperties } from 'react';
import { Panel } from '@/components/ui/Panel';
import { OptionButton } from '@/components/ui/OptionButton';
import { RECORD_COPY as C } from '@/content/play';
import { playTake, startRecording, stopRecording, stopTake } from '@/audio/recorder';
import { downloadMidi, encodeMidi, type MidiNote } from '@/lib/midi';
import { quantizeTake, takeFileName } from '@/lib/midiRecord';
import { useMidiInput } from '@/store/midiInput';
import { useRecorder, type RecorderRun, type TakeBars, type TakeGrid } from '@/store/recorder';
import { useTransport } from '@/store/transport';
import { ROOT_NAMES, midiLabel } from '@/theory/notes';

const BAR_CHOICES: readonly TakeBars[] = [1, 2, 4, 8];
/** The piano roll's usual range: C1 to B4 in Live's numbering. */
const ROLL_LOW = 36;
const ROLL_HIGH = 83;

/** A line that crosses the roll once per run; hidden under reduced motion. */
function Playhead({ run }: { run: RecorderRun }) {
  const style: CSSProperties = {
    animation: `sweep ${run.duration}s linear ${run.delay}s 1 both`,
  };
  return (
    <span
      aria-hidden="true"
      data-testid="take-playhead"
      className="pointer-events-none absolute inset-y-0 w-[2px] bg-amber motion-reduce:hidden"
      style={style}
    />
  );
}

/** The take as a small piano roll: bars, beats and one block per note. */
function TakeRoll({
  notes,
  bars,
  run,
}: {
  notes: readonly MidiNote[];
  bars: number;
  run: RecorderRun | null;
}) {
  const steps = bars * 16;
  const pitches = notes.map((n) => n.pitch);
  // A fixed range, C1 to B4, so the roll does not jump as notes arrive; it only grows for notes
  // outside it (a HiChord's bass two octaves down, say).
  const lo = pitches.length ? Math.min(...pitches) : ROLL_LOW;
  const hi = pitches.length ? Math.max(...pitches) : ROLL_HIGH;
  const bottom = Math.min(ROLL_LOW, lo);
  const top = Math.max(ROLL_HIGH, hi);
  const rows = top - bottom + 1;
  const range =
    notes.length > 0
      ? `, from ${midiLabel(lo, ROOT_NAMES[lo % 12]!)} to ${midiLabel(hi, ROOT_NAMES[hi % 12]!)}`
      : '';
  const label = `Piano roll of the take: ${notes.length} ${notes.length === 1 ? 'note' : 'notes'} over ${bars} ${bars === 1 ? 'bar' : 'bars'}${range}`;

  return (
    <div className="relative overflow-hidden rounded-[4px] border border-line bg-well">
      <svg
        role="img"
        aria-label={label}
        viewBox={`0 0 ${steps} ${rows}`}
        preserveAspectRatio="none"
        className="block h-[140px] w-full"
      >
        {Array.from({ length: steps / 4 + 1 }, (_, i) => (
          <line
            key={i}
            x1={i * 4}
            x2={i * 4}
            y1={0}
            y2={rows}
            stroke={i % 4 === 0 ? 'var(--color-faint)' : 'var(--color-line)'}
            strokeWidth={i % 4 === 0 ? 1.5 : 1}
            vectorEffect="non-scaling-stroke"
          />
        ))}
        {notes.map((n, i) => (
          <rect
            key={i}
            x={n.start}
            y={top - n.pitch}
            width={n.length}
            height={1}
            rx={0.15}
            fill="var(--color-amber)"
            opacity={0.45 + ((n.velocity ?? 100) / 127) * 0.55}
          />
        ))}
      </svg>
      {/* A new key per run restarts the CSS animation from the left. */}
      {run ? <Playhead key={run.id} run={run} /> : null}
    </div>
  );
}

export function Recorder() {
  const ready = useMidiInput((s) => s.status === 'ready' && s.devices.length > 0);
  const phase = useRecorder((s) => s.phase);
  const bars = useRecorder((s) => s.bars);
  const countIn = useRecorder((s) => s.countIn);
  const click = useRecorder((s) => s.click);
  const grid = useRecorder((s) => s.grid);
  const take = useRecorder((s) => s.take);
  const run = useRecorder((s) => s.run);
  const bpm = useTransport((s) => s.bpm);
  const set = useRecorder.getState;

  const busy = phase === 'countin' || phase === 'recording';
  const shownBars = busy || !take ? bars : take.bars;
  const live = useRecorder((s) => s.live);
  // While recording, the take so far as played; afterwards, the take as it will be exported.
  const shown = busy ? (live ?? []) : take ? quantizeTake(take.notes, grid, take.bars * 16) : [];

  const download = () => {
    if (!take) return;
    const notes = quantizeTake(take.notes, grid, take.bars * 16);
    const bytes = encodeMidi(notes, {
      bpm: take.bpm,
      name: 'Onebar take',
      lengthSteps: take.bars * 16,
    });
    downloadMidi(bytes, takeFileName(take.bpm, take.bars));
  };

  const status =
    phase === 'countin'
      ? C.countingIn
      : phase === 'recording'
        ? C.recording
        : phase === 'playing'
          ? C.playing
          : take
            ? take.notes.length === 0
              ? C.empty
              : C.summary(take.notes.length, take.bars, take.bpm)
            : C.tempoNote(bpm);

  return (
    <Panel title={C.title} color="var(--color-pink)" meta={`${bpm} BPM`}>
      <div className="flex flex-col gap-4">
        <p className="text-[15px] text-dim">{C.intro}</p>

        <div className="flex flex-wrap gap-x-6 gap-y-3">
          <div role="group" aria-label={C.length} className="flex flex-col gap-1.5">
            <span className="label">{C.length}</span>
            <div className="flex flex-wrap gap-1.5">
              {BAR_CHOICES.map((b) => (
                <OptionButton
                  key={b}
                  mono
                  on={bars === b}
                  onClick={() => set().setBars(b)}
                  label={`${b} ${b === 1 ? 'bar' : 'bars'}`}
                >
                  {b}
                </OptionButton>
              ))}
            </div>
          </div>
          <div role="group" aria-label={C.grid} className="flex flex-col gap-1.5">
            <span className="label">{C.grid}</span>
            <div className="flex flex-wrap gap-1.5">
              {C.grids.map((g) => (
                <OptionButton
                  key={g.value}
                  mono
                  on={grid === g.value}
                  onClick={() => set().setGrid(g.value as TakeGrid)}
                  label={`Quantize ${g.label}`}
                >
                  {g.label}
                </OptionButton>
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <span className="label" aria-hidden="true">
              Options
            </span>
            <div className="flex flex-wrap gap-1.5">
              <OptionButton on={countIn} onClick={() => set().setCountIn(!countIn)}>
                {C.countIn}
              </OptionButton>
              <OptionButton on={click} onClick={() => set().setClick(!click)}>
                {C.click}
              </OptionButton>
            </div>
          </div>
        </div>

        <TakeRoll notes={shown} bars={shownBars} run={phase === 'idle' ? null : run} />
        <p aria-live="polite" data-testid="take-status" className="text-[14px] text-dim">
          {ready ? status : C.needsInstrument}
        </p>

        <div className="flex flex-wrap gap-2">
          {busy ? (
            <button type="button" className="btn-primary" onClick={stopRecording}>
              {C.stop}
            </button>
          ) : (
            <button
              type="button"
              className="btn-primary"
              disabled={!ready || phase === 'playing'}
              onClick={startRecording}
            >
              <span
                aria-hidden="true"
                className="mr-1.5 inline-block size-2.5 rounded-full bg-bg"
              />
              {C.record}
            </button>
          )}
          {take && take.notes.length > 0 && !busy ? (
            <>
              <button
                type="button"
                className="opt"
                aria-pressed={phase === 'playing'}
                onClick={() => (phase === 'playing' ? stopTake() : playTake())}
              >
                {phase === 'playing' ? C.stop : C.play}
              </button>
              <button type="button" className="opt" onClick={download}>
                {C.download}
              </button>
              <button
                type="button"
                className="opt opt-ghost"
                onClick={() => {
                  stopTake();
                  set().setTake(null);
                }}
              >
                {C.clear}
              </button>
            </>
          ) : null}
        </div>
      </div>
    </Panel>
  );
}
