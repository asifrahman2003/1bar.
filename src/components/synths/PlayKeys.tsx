/**
 * @file src/components/synths/PlayKeys.tsx
 * @author Asifur Rahman
 * @description The playable part of the synth playground: eight keys in the transport's key and
 * scale, a one-bar loop with an editable piano roll, and drums and bass that can play along.
 * Exports PlayKeys.
 */
'use client';

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type RefObject,
} from 'react';
import { useSynth } from '@/store/synth';
import { useSynthLoop } from '@/store/synthLoop';
import { useTransport } from '@/store/transport';
import { synthAllNotesOff, synthNoteOff, synthNoteOn, playSynthNote } from '@/audio/synth';
import { keysDownAt, stopSynthLoop, synthLoopStep, toggleSynthLoop } from '@/audio/synthLoop';
import { midiLabel } from '@/theory/notes';
import { beatLabels, stepLabel } from '@/theory/position';
import { NOTE_LENGTHS, ROLL_STEPS, noteAt } from '@/theory/pianoRoll';
import { useDrums } from '@/store/drums';
import {
  SYNTH_CONTROL_COPY,
  SYNTH_LOOPS,
  SYNTH_LOOP_COPY,
  playKeys,
  type PlayKey,
  type SynthLoopNote,
} from '@/content/synths';
import { SCALES } from '@/theory/scales';
import { DRUM_PATTERNS } from '@/content/drumPatterns';
import { OptionButton } from '@/components/ui/OptionButton';

/** Gap between cells, and the width of the note-name column, in px. */
const GAP = 2;
const NAMES = 30;
const COLUMNS = { gridTemplateColumns: `${NAMES}px minmax(0, 1fr)`, columnGap: 6 } as const;
/** Compact with the mouse, taller for a finger. */
const ROW = 'h-[18px] max-[820px]:h-9';

/**
 * The loop as a small piano roll you can edit: one row per key, low at the bottom, one
 * column per 16th. Every cell is a button. A note longer than a 16th covers several cells,
 * drawn joined up; clicking any of them removes the note.
 */
function LoopRoll({
  name,
  notes,
  keys,
  oct,
  playhead,
}: {
  name: string;
  notes: readonly SynthLoopNote[];
  keys: readonly PlayKey[];
  oct: number;
  playhead: RefObject<HTMLDivElement | null>;
}) {
  const keyLabel = (key: number) => {
    const k = keys[key];
    return k ? midiLabel(k.midi + 12 * oct, k.name) : '';
  };
  const said = notes.length
    ? notes.map((n) => `${keyLabel(n.key)} at ${stepLabel(n.step)}`).join(', ')
    : SYNTH_LOOP_COPY.empty;
  // High notes at the top, like Live's piano roll.
  const rows = keys.map((_, i) => keys.length - 1 - i);
  return (
    <div className="flex flex-col gap-1">
      <div aria-hidden="true" className="grid" style={COLUMNS}>
        <span />
        <div className="grid grid-cols-4 font-mono text-[11px] text-dim" style={{ gap: GAP }}>
          {beatLabels(1).map((b) => (
            <span key={b}>{b}</span>
          ))}
        </div>
      </div>
      <div
        role="group"
        aria-label={`${name} loop, one bar of sixteenth notes: ${said}.`}
        className="grid"
        style={COLUMNS}
      >
        <div aria-hidden="true" className="flex flex-col" style={{ gap: GAP }}>
          {rows.map((key) => (
            <span
              key={key}
              className={`flex items-center font-mono text-[11px] leading-none text-dim ${ROW}`}
            >
              {keyLabel(key)}
            </span>
          ))}
        </div>
        <div className="relative flex min-w-0 flex-col" style={{ gap: GAP }}>
          {rows.map((key) => (
            <div key={key} className="grid grid-cols-16" style={{ gap: GAP }}>
              {Array.from({ length: ROLL_STEPS }, (_, step) => {
                const n = noteAt(notes, key, step);
                const first = n?.step === step;
                const last = n ? step === n.step + n.len - 1 : false;
                const at = `${keyLabel(key)} at ${stepLabel(step)}`;
                return (
                  <button
                    key={step}
                    type="button"
                    aria-pressed={!!n}
                    aria-label={
                      n && !first ? `${at}, ${SYNTH_LOOP_COPY.held(stepLabel(n.step))}` : at
                    }
                    data-note={n ? (first ? 'start' : 'held') : undefined}
                    onClick={() => useSynthLoop.getState().toggleCell(key, step)}
                    className={`min-w-0 touch-manipulation transition-colors focus-visible:relative focus-visible:z-10 ${ROW}`}
                    style={
                      n
                        ? {
                            background: 'var(--color-violet)',
                            borderRadius: `${first ? 2 : 0}px ${last ? 2 : 0}px ${last ? 2 : 0}px ${first ? 2 : 0}px`,
                            // Fill the gap to the next cell, so a long note reads as one.
                            boxShadow: last ? undefined : `${GAP}px 0 0 var(--color-violet)`,
                          }
                        : {
                            background:
                              step % 4 === 0 ? 'var(--color-step)' : 'var(--color-raised)',
                            borderRadius: 2,
                          }
                    }
                  />
                );
              })}
            </div>
          ))}
          {/* The playhead. A rAF loop in PlayKeys moves it; it is hidden until the loop runs. */}
          <div
            ref={playhead}
            className="pointer-events-none absolute inset-y-0 left-0 rounded-[2px] bg-white/20 opacity-0"
            style={{ width: `calc((100% - ${(ROLL_STEPS - 1) * GAP}px) / ${ROLL_STEPS})` }}
          />
        </div>
      </div>
    </div>
  );
}

/**
 * Eight keys in the transport's key and scale. Hold a key to hear the envelope's sustain; let go to
 * hear the release. Works with the mouse, touch, and Space or Enter.
 *
 * Under the keys, a one-bar loop plays the same synth, so both hands are free for the
 * controls. The keys it plays light up, and a playhead crosses its piano roll. The roll can
 * be edited, and drums and a bass can play along.
 */
export function PlayKeys() {
  const oct = useSynth((x) => x.oct);
  const pattern = useSynthLoop((x) => x.pattern);
  const notes = useSynthLoop((x) => x.notes);
  const edited = useSynthLoop((x) => x.edited);
  const noteLen = useSynthLoop((x) => x.noteLen);
  const drums = useSynthLoop((x) => x.drums);
  const bass = useSynthLoop((x) => x.bass);
  const running = useSynthLoop((x) => x.running);
  const drumPattern = useDrums((x) => x.patternIndex);
  const bpm = useTransport((x) => x.bpm);
  const root = useTransport((x) => x.root);
  const scaleIndex = useTransport((x) => x.scaleIndex);
  const scale = SCALES[scaleIndex] ?? SCALES[0]!;
  const keys = useMemo(() => playKeys(root, scale.intervals), [root, scale]);
  const keyName = `${keys[0]!.name} ${scale.name}`;
  const [down, setDown] = useState<ReadonlySet<number>>(new Set());
  // Timestamp of the last pointer or key event, so the click that follows it is ignored.
  const lastInput = useRef(0);
  const keyRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const playhead = useRef<HTMLDivElement>(null);
  const loop = SYNTH_LOOPS[pattern] ?? SYNTH_LOOPS[0]!;

  // While the loop runs, one rAF loop lights its keys and moves the playhead. It writes to
  // the DOM through refs, so React does not re-render on every step.
  useEffect(() => {
    if (!running) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const keys = keyRefs.current;
    const head = playhead.current;
    let raf = 0;
    let shownStep: number | null | undefined;
    let shownNotes: unknown;
    const frame = () => {
      const step = synthLoopStep();
      // The notes are read from the store, so an edit shows on the keys at once.
      const loop = useSynthLoop.getState();
      if (step !== shownStep || loop.notes !== shownNotes) {
        shownStep = step;
        shownNotes = loop.notes;
        const lit = step === null ? [] : keysDownAt(loop, step);
        keys.forEach((k, i) => k?.toggleAttribute('data-loop', lit.includes(i)));
        if (head) {
          head.style.opacity = step === null ? '0' : '1';
          // The playhead is one cell wide: each step moves it by its width and a gap.
          if (step !== null) head.style.transform = `translateX(calc(${step} * (100% + ${GAP}px)))`;
        }
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      keys.forEach((k) => k?.removeAttribute('data-loop'));
      if (head) head.style.opacity = '0';
    };
  }, [running]);

  // Never leave a note hanging: release every key when the window loses focus or the tab is
  // hidden, and stop the loop on unmount.
  useEffect(() => {
    const off = () => {
      synthAllNotesOff();
      setDown(new Set());
    };
    const onVisibility = () => {
      if (!document.hidden) return;
      off();
      // Background tabs slow timers down, which would break the loop's timing.
      stopSynthLoop();
    };
    window.addEventListener('blur', off);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('blur', off);
      document.removeEventListener('visibilitychange', onVisibility);
      synthAllNotesOff();
      stopSynthLoop();
    };
  }, []);

  const press = (i: number, midi: number, stamp: number) => {
    lastInput.current = stamp;
    synthNoteOn(`key-${i}`, midi);
    setDown((d) => new Set(d).add(i));
  };
  const lift = (i: number, stamp: number) => {
    lastInput.current = stamp;
    synthNoteOff(`key-${i}`);
    setDown((d) => {
      if (!d.has(i)) return d;
      const n = new Set(d);
      n.delete(i);
      return n;
    });
  };

  const first = keys[0]!;
  const last = keys[keys.length - 1]!;
  const range = `${midiLabel(first.midi + 12 * oct, first.name)} to ${midiLabel(last.midi + 12 * oct, last.name)}`;

  return (
    <div className="flex flex-col gap-2.5 rounded-[4px] border border-line bg-panel p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="label tracking-[0.14em]">Play it</div>
        <button
          type="button"
          aria-pressed={running}
          onClick={toggleSynthLoop}
          className="inline-flex h-[46px] items-center rounded-[4px] border border-amber px-[18px] text-[15px] font-semibold transition-[filter,transform] hover:brightness-110 active:scale-[0.97]"
          style={
            running
              ? { color: 'var(--color-amber)' }
              : { background: 'var(--color-amber)', color: 'var(--color-bg)' }
          }
        >
          {running ? SYNTH_LOOP_COPY.stop : SYNTH_LOOP_COPY.play}
        </button>
      </div>
      <div
        role="group"
        aria-label={`Keyboard, ${keyName} from ${range}. Hold a key to sustain it.`}
        className="grid grid-cols-8 gap-[3px]"
      >
        {keys.map((k, i) => {
          const label = midiLabel(k.midi + 12 * oct, k.name);
          const on = down.has(i);
          return (
            <button
              key={i}
              ref={(el) => {
                keyRefs.current[i] = el;
              }}
              type="button"
              aria-label={`Play ${label}`}
              data-on={on || undefined}
              className="flex h-[84px] min-w-0 touch-manipulation select-none items-end justify-center rounded-b-[4px] bg-[#E4E4E4] pb-2 font-mono text-[13px] font-bold text-bg transition-colors duration-100 data-[loop]:bg-violet data-[on]:bg-amber"
              onContextMenu={(e) => e.preventDefault()}
              onPointerDown={(e: PointerEvent<HTMLButtonElement>) => {
                if (e.button !== 0) return;
                // Capture the pointer so the key still gets pointerup if the finger slides off.
                e.currentTarget.setPointerCapture(e.pointerId);
                press(i, k.midi, e.timeStamp);
              }}
              onPointerUp={(e) => lift(i, e.timeStamp)}
              onPointerCancel={(e) => lift(i, e.timeStamp)}
              onLostPointerCapture={(e) => lift(i, e.timeStamp)}
              onKeyDown={(e: KeyboardEvent<HTMLButtonElement>) => {
                if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
                  e.preventDefault();
                  press(i, k.midi, e.timeStamp);
                }
              }}
              onKeyUp={(e: KeyboardEvent<HTMLButtonElement>) => {
                if (e.key === ' ' || e.key === 'Enter') lift(i, e.timeStamp);
              }}
              onBlur={(e) => lift(i, e.timeStamp)}
              onClick={(e) => {
                // Screen readers and switch access send a bare click: play a one-shot.
                if (e.timeStamp - lastInput.current > 400) playSynthNote(k.midi);
              }}
            >
              {label}
            </button>
          );
        })}
      </div>
      <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-2">
        <span className="label tracking-[0.14em]">{SYNTH_LOOP_COPY.label}</span>
        <div role="group" aria-label="Loop pattern" className="flex flex-wrap gap-1.5">
          {SYNTH_LOOPS.map((l, i) => (
            <OptionButton
              key={l.name}
              on={!edited && i === pattern}
              onClick={() => useSynthLoop.getState().setPattern(i)}
            >
              {l.name}
            </OptionButton>
          ))}
          {/* Shown once the notes are your own. A pattern button replaces them. */}
          {edited ? (
            <OptionButton on color="var(--color-violet)" onClick={() => {}}>
              {SYNTH_LOOP_COPY.custom}
            </OptionButton>
          ) : null}
        </div>
        <div className="ml-auto flex items-center gap-1.5">
          <span className="font-mono text-[12px] text-dim">1 bar · {bpm} BPM</span>
          {/* The loop reads the tempo on every step, so these work while it plays. */}
          <button
            type="button"
            className="opt opt-key"
            aria-label={SYNTH_CONTROL_COPY.tempoDown}
            onClick={() => useTransport.getState().nudgeBpm(-1)}
          >
            −
          </button>
          <button
            type="button"
            className="opt opt-key"
            aria-label={SYNTH_CONTROL_COPY.tempoUp}
            onClick={() => useTransport.getState().nudgeBpm(1)}
          >
            +
          </button>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <span className="label tracking-[0.14em]">{SYNTH_LOOP_COPY.noteLength}</span>
        <div role="group" aria-label={SYNTH_LOOP_COPY.noteLength} className="flex gap-1.5">
          {NOTE_LENGTHS.map((len) => (
            <OptionButton
              key={len}
              mono
              on={len === noteLen}
              onClick={() => useSynthLoop.getState().setNoteLen(len)}
            >
              {SYNTH_LOOP_COPY.lengths[len]}
            </OptionButton>
          ))}
        </div>
        <button
          type="button"
          className="opt opt-ghost ml-auto"
          onClick={() => useSynthLoop.getState().clear()}
        >
          {SYNTH_LOOP_COPY.clear}
        </button>
      </div>
      <LoopRoll
        name={edited ? SYNTH_LOOP_COPY.custom : loop.name}
        notes={notes}
        keys={keys}
        oct={oct}
        playhead={playhead}
      />
      <p className="m-0 text-[13px] text-dim">{SYNTH_LOOP_COPY.edit}</p>
      <div
        role="group"
        aria-label={SYNTH_LOOP_COPY.along}
        className="flex flex-wrap items-center gap-x-4 gap-y-2"
      >
        <span aria-hidden="true" className="label tracking-[0.14em]">
          {SYNTH_LOOP_COPY.along}
        </span>
        {/* Both are read by the player on every step, so they switch mid-loop. */}
        <div className="flex min-w-0 items-center gap-2">
          <OptionButton on={drums} onClick={() => useSynthLoop.getState().setDrums(!drums)}>
            {SYNTH_LOOP_COPY.drums}
          </OptionButton>
          <span className="text-[13px] text-dim">
            {SYNTH_LOOP_COPY.drumsNote(DRUM_PATTERNS[drumPattern]?.name ?? '')}
          </span>
        </div>
        <div className="flex min-w-0 items-center gap-2">
          <OptionButton on={bass} onClick={() => useSynthLoop.getState().setBass(!bass)}>
            {SYNTH_LOOP_COPY.bass}
          </OptionButton>
          <span className="text-[13px] text-dim">{SYNTH_LOOP_COPY.bassNote}</span>
        </div>
      </div>
      <p className="m-0 text-[14px] text-dim">
        {edited ? SYNTH_LOOP_COPY.customHint : loop.hint}{' '}
        <span className="text-ink">{SYNTH_LOOP_COPY.tip}</span>
      </p>
    </div>
  );
}
