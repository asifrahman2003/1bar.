/**
 * @file src/components/play/Recorder.tsx
 * @author Asifur Rahman
 * @description The Play page recorder, in two panels. TakeSettings: length, quantize grid,
 * count-in and metronome. Recorder: record a take from your MIDI instrument, see it as a MIDI
 * clip in a Live-style piano roll (bar and beat ruler, key strip), play it back and download it
 * as a .mid clip for Live. Exports TakeSettings and Recorder.
 *
 * The audio and timing live in `src/audio/recorder.ts`; this only renders the store. While you
 * record, the roll fills in once a 16th. The playhead is a CSS animation restarted by the run id,
 * not per-frame React state.
 */
'use client';

import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { Button, Label, Panel, Segmented } from '@/components/v3';
import { PLAY_VIEW_COPY as V, RECORD_COPY as C } from '@/content/play';
import { playTake, startRecording, stopRecording, stopTake } from '@/audio/recorder';
import { downloadMidi, encodeMidi, type MidiNote } from '@/lib/midi';
import { quantizeTake, takeFileName } from '@/lib/midiRecord';
import { useRecorder, type RecorderRun, type TakeBars, type TakeGrid } from '@/store/recorder';
import { useTransport } from '@/store/transport';
import { ROOT_NAMES, midiLabel } from '@/theory/notes';
import { useMidiReady } from './InstrumentPanel';
import styles from './recorder.module.css';

const BAR_CHOICES: readonly TakeBars[] = [1, 2, 4, 8];
/** The piano roll's usual range: C1 to B4 in Live's numbering. */
const ROLL_LOW = 36;
const ROLL_HIGH = 83;
/** Height of one semitone row, in px. The roll shows more or fewer rows, never taller ones. */
const ROW_PX = 6;
/** The fewest rows the roll shows, an octave and a bit, however short it is. */
const MIN_ROWS = 15;

/** Black keys by pitch class, for the key strip and the darker rows behind them. */
const BLACK = new Set([1, 3, 6, 8, 10]);
const isBlack = (pitch: number) => BLACK.has(pitch % 12);

/**
 * Height of the note area: fixed on phones and tablets, where the page scrolls. From 1180px the
 * roll takes the panel's spare height, the way Live's clip view fills the Detail View, and shows
 * more octaves rather than taller rows.
 */
const ROLL_HEIGHT = 'h-[216px] min-[760px]:h-[288px] min-[1180px]:h-auto';

/**
 * The pitches the roll shows, `bottom` to `top`: C1 to B4, trimmed or widened evenly to the rows
 * that fit at ROW_PX, and always every note of the take. So the roll does not jump as notes
 * arrive; it only grows for notes outside it (a HiChord's bass two octaves down, say).
 */
function rollRange(pitches: readonly number[], fit: number): { bottom: number; top: number } {
  const rows = Math.max(MIN_ROWS, fit);
  const extra = rows - (ROLL_HIGH - ROLL_LOW + 1);
  // Widening adds rows below first, trimming takes them from the top first, so C3 stays in view.
  let bottom = ROLL_LOW - Math.ceil(extra / 2);
  let top = ROLL_HIGH + Math.floor(extra / 2);
  if (pitches.length) {
    bottom = Math.min(bottom, ...pitches);
    top = Math.max(top, ...pitches);
  }
  // MIDI runs 0 to 127; a range pushed past one end moves to the other.
  if (bottom < 0) [bottom, top] = [0, Math.min(127, top - bottom)];
  if (top > 127) [bottom, top] = [Math.max(0, bottom - (top - 127)), 127];
  return { bottom, top };
}

/** The height of an element, kept up to date. `fallback` stands in before the first measure. */
function useHeight(fallback: number) {
  const ref = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState(fallback);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      if (entry) setHeight(Math.round(entry.contentRect.height));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, height] as const;
}

/**
 * Where the ruler shows beat numbers (1.2, 1.3, 1.4) as well as bars: always in one bar, from
 * 760px in two, from 1180px in four, never in eight (bar numbers only, as Live does when zoomed
 * out).
 */
const BEATS_SHOWN: Record<number, string> = {
  1: '',
  2: 'max-[759px]:hidden',
  4: 'hidden min-[1180px]:block',
};

/** A line that crosses the roll once per run; hidden under reduced motion. */
function Playhead({ run }: { run: RecorderRun }) {
  const style: CSSProperties = {
    animationDuration: `${run.duration}s`,
    animationDelay: `${run.delay}s`,
  };
  return (
    <span aria-hidden="true" className={styles.playhead} style={style}>
      <span data-testid="take-playhead" className="absolute inset-y-0 left-0 w-[2px] bg-amber" />
    </span>
  );
}

/** The bar and beat ruler over the roll, numbered like Live's: 1, 1.2, 1.3, 1.4, 2… */
function Ruler({ bars }: { bars: number }) {
  const beats = bars * 4;
  const beatClass = BEATS_SHOWN[bars];
  return (
    <div className="relative h-[18px] border-b border-line bg-head font-mono text-[10.5px] leading-[17px] text-faint tabular-nums">
      {Array.from({ length: beats }, (_, b) => {
        const onBar = b % 4 === 0;
        if (!onBar && beatClass === undefined) return null;
        return (
          <span
            key={b}
            className={`absolute inset-y-0 border-l pl-1 whitespace-nowrap ${
              onBar ? 'border-faint text-dim' : `border-line-strong ${beatClass}`
            }`}
            style={{ left: `${(b / beats) * 100}%` }}
          >
            {onBar ? b / 4 + 1 : `${Math.floor(b / 4) + 1}.${(b % 4) + 1}`}
          </span>
        );
      })}
    </div>
  );
}

/**
 * The key strip on the left, drawn like the keyboard beside Live's piano roll: white keys the
 * full width, black keys shorter and dark, a line where two white keys meet. C labels in Live's
 * octave numbers (C3 = MIDI 60).
 */
function Keys({ top, bottom }: { top: number; bottom: number }) {
  const rows = top - bottom + 1;
  return (
    <div className={`relative flex border-r border-line ${ROLL_HEIGHT}`}>
      <div className="relative w-[24px] font-mono text-[9.5px] text-faint tabular-nums">
        {Array.from({ length: rows }, (_, r) => top - r)
          .filter((p) => p % 12 === 0)
          .map((p) => (
            <span
              key={p}
              // Sits on the octave line under its C, so the lowest label stays inside the roll.
              className="absolute right-1 leading-none"
              style={{ bottom: `${((p - bottom) / rows) * 100}%` }}
            >
              {midiLabel(p, 'C')}
            </span>
          ))}
      </div>
      <svg
        aria-hidden="true"
        viewBox={`0 0 1 ${rows}`}
        preserveAspectRatio="none"
        className="block h-full w-[20px] bg-[#D9D9DC]"
      >
        {Array.from({ length: rows }, (_, r) => {
          const pitch = top - r;
          if (isBlack(pitch)) {
            return (
              <g key={r}>
                <rect x={0} y={r} width={0.62} height={1} fill="var(--color-bg)" />
                {/* The edge between the two white keys around a black one. */}
                <line
                  x1={0.62}
                  x2={1}
                  y1={r + 0.5}
                  y2={r + 0.5}
                  stroke="var(--color-faint)"
                  strokeWidth={1}
                  vectorEffect="non-scaling-stroke"
                />
              </g>
            );
          }
          // E and F, and B and C, are white keys side by side: a line between them.
          return pitch % 12 === 4 || pitch % 12 === 11 ? (
            <line
              key={r}
              x1={0}
              x2={1}
              y1={r}
              y2={r}
              stroke="var(--color-faint)"
              strokeWidth={1}
              vectorEffect="non-scaling-stroke"
            />
          ) : null;
        })}
      </svg>
    </div>
  );
}

/**
 * The take as a MIDI clip in Live's piano roll: a bar and beat ruler on top, a key strip with
 * C labels on the left, darker rows for the black keys, and one block per note. Rows keep one
 * height everywhere; a taller roll shows more octaves.
 */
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
  const [area, height] = useHeight(288);
  const { bottom, top } = rollRange(pitches, Math.floor(height / ROW_PX));
  const rows = top - bottom + 1;
  const lo = pitches.length ? Math.min(...pitches) : bottom;
  const hi = pitches.length ? Math.max(...pitches) : top;
  const range =
    notes.length > 0
      ? `, from ${midiLabel(lo, ROOT_NAMES[lo % 12]!)} to ${midiLabel(hi, ROOT_NAMES[hi % 12]!)}`
      : '';
  const label = `Piano roll of the take: ${notes.length} ${notes.length === 1 ? 'note' : 'notes'} over ${bars} ${bars === 1 ? 'bar' : 'bars'}${range}`;

  return (
    <div
      role="img"
      aria-label={label}
      className="grid flex-none grid-cols-[44px_minmax(0,1fr)] grid-rows-[18px_minmax(0,1fr)] overflow-hidden rounded border border-line bg-well min-[1180px]:min-h-[150px] min-[1180px]:flex-[1_1_0]"
    >
      <div className="h-[18px] border-r border-b border-line bg-head" />
      <Ruler bars={bars} />
      <Keys top={top} bottom={bottom} />
      <div ref={area} className={`relative ${ROLL_HEIGHT}`}>
        <svg
          aria-hidden="true"
          viewBox={`0 0 ${steps} ${rows}`}
          preserveAspectRatio="none"
          className="block h-full w-full"
        >
          {/* White-key rows a shade lighter than the black-key rows, as in Live. */}
          {Array.from({ length: rows }, (_, r) =>
            isBlack(top - r) ? null : (
              <rect key={r} x={0} y={r} width={steps} height={1} fill="var(--color-bg)" />
            ),
          )}
          {/* A line under every C marks the octaves. */}
          {Array.from({ length: rows }, (_, r) =>
            (top - r) % 12 === 0 ? (
              <line
                key={`c${r}`}
                x1={0}
                x2={steps}
                y1={r + 1}
                y2={r + 1}
                stroke="var(--color-line)"
                strokeWidth={1}
                vectorEffect="non-scaling-stroke"
              />
            ) : null,
          )}
          {/* Faint 16th lines when the clip is short enough to show them, as Live does. */}
          {bars <= 2
            ? Array.from({ length: steps }, (_, i) =>
                i % 4 === 0 ? null : (
                  <line
                    key={`s${i}`}
                    x1={i}
                    x2={i}
                    y1={0}
                    y2={rows}
                    stroke="var(--color-line)"
                    strokeWidth={1}
                    vectorEffect="non-scaling-stroke"
                  />
                ),
              )
            : null}
          {Array.from({ length: steps / 4 + 1 }, (_, i) => (
            <line
              key={i}
              x1={i * 4}
              x2={i * 4}
              y1={0}
              y2={rows}
              stroke={i % 4 === 0 ? 'var(--color-faint)' : 'var(--color-line-strong)'}
              strokeWidth={1}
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
    </div>
  );
}

const set = useRecorder.getState;

/**
 * Length, quantize grid, count-in and metronome. Each is read when you press Record. `grow`
 * lets the panel take the rest of the column, with its spare height at the bottom.
 */
export function TakeSettings({ grow = false }: { grow?: boolean }) {
  const bars = useRecorder((s) => s.bars);
  const countIn = useRecorder((s) => s.countIn);
  const click = useRecorder((s) => s.click);
  const grid = useRecorder((s) => s.grid);
  return (
    <Panel
      title={V.settings}
      color="var(--color-pink)"
      className={grow ? undefined : 'flex-none'}
      grow={grow}
      scroll={grow}
    >
      <div className="flex flex-col gap-1.5">
        <Label>{C.length}</Label>
        <Segmented
          label={C.length}
          items={BAR_CHOICES.map((b) => ({
            value: b,
            label: String(b),
            ariaLabel: `${b} ${b === 1 ? 'bar' : 'bars'}`,
          }))}
          value={bars}
          onChange={(b) => set().setBars(b)}
          size="sm"
          mono
          grow
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label>{C.grid}</Label>
        <Segmented
          label={C.grid}
          items={C.grids.map((g) => ({
            value: g.value as TakeGrid,
            label: g.label,
            ariaLabel: `Quantize ${g.label}`,
          }))}
          value={grid}
          onChange={(g) => set().setGrid(g)}
          size="sm"
          mono
          grow
        />
      </div>
      <div role="group" aria-label={V.options} className="flex flex-col gap-1.5">
        <Label>{V.options}</Label>
        <div className="grid grid-cols-2 gap-1.5">
          <Button size="sm" pressed={countIn} onClick={() => set().setCountIn(!countIn)}>
            {C.countIn}
          </Button>
          <Button size="sm" pressed={click} onClick={() => set().setClick(!click)}>
            {C.click}
          </Button>
        </div>
      </div>
    </Panel>
  );
}

/** The take: Record and the take's buttons on top, the piano roll, the status. */
export function Recorder() {
  const ready = useMidiReady();
  const phase = useRecorder((s) => s.phase);
  const bars = useRecorder((s) => s.bars);
  const grid = useRecorder((s) => s.grid);
  const take = useRecorder((s) => s.take);
  const run = useRecorder((s) => s.run);
  const live = useRecorder((s) => s.live);
  const bpm = useTransport((s) => s.bpm);

  const busy = phase === 'countin' || phase === 'recording';
  const shownBars = busy || !take ? bars : take.bars;
  // While recording, the take so far as played; afterwards, the take as it will be exported.
  const shown = busy ? (live ?? []) : take ? quantizeTake(take.notes, grid, take.bars * 16) : [];

  const download = () => {
    if (!take) return;
    const notes = quantizeTake(take.notes, grid, take.bars * 16);
    const bytes = encodeMidi(notes, {
      bpm: take.bpm,
      name: '1bar take',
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
    <Panel title={C.title} color="var(--color-pink)" meta={`${bpm} BPM`} grow>
      <p className="max-w-[80ch] text-[14px] leading-relaxed text-pretty text-dim">{C.intro}</p>
      <div className="flex flex-wrap items-center gap-1.5">
        {busy ? (
          <Button variant="primary" onClick={stopRecording}>
            {C.stop}
          </Button>
        ) : (
          <Button
            variant="primary"
            disabled={!ready || phase === 'playing'}
            onClick={startRecording}
          >
            <span aria-hidden="true" className="inline-block size-2.5 rounded-full bg-bg" />
            {C.record}
          </Button>
        )}
        {take && take.notes.length > 0 && !busy ? (
          <>
            <Button
              pressed={phase === 'playing'}
              onClick={() => (phase === 'playing' ? stopTake() : playTake())}
            >
              {phase === 'playing' ? C.stop : C.play}
            </Button>
            <Button icon="download" onClick={download}>
              {C.download}
            </Button>
            <Button
              variant="ghost"
              onClick={() => {
                stopTake();
                set().setTake(null);
              }}
            >
              {C.clear}
            </Button>
          </>
        ) : null}
      </div>
      <TakeRoll notes={shown} bars={shownBars} run={phase === 'idle' ? null : run} />
      <p
        aria-live="polite"
        data-testid="take-status"
        className="text-[13.5px] leading-relaxed text-pretty text-dim"
      >
        {ready ? status : C.needsInstrument}
      </p>
    </Panel>
  );
}
