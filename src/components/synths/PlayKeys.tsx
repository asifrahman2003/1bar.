'use client';

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { useSynth } from '@/store/synth';
import { synthAllNotesOff, synthNoteOff, synthNoteOn, playSynthNote } from '@/audio/synth';
import { midiLabel } from '@/theory/notes';
import { PLAY_KEYS } from '@/content/synths';

/**
 * Eight keys in C minor. Hold a key to hear the envelope's sustain; let go to
 * hear the release. Works with the mouse, touch, and Space or Enter.
 */
export function PlayKeys() {
  const oct = useSynth((x) => x.oct);
  const [down, setDown] = useState<ReadonlySet<number>>(new Set());
  // Timestamp of the last pointer or key event, so the click that follows it is ignored.
  const lastInput = useRef(0);

  useEffect(() => {
    const off = () => {
      synthAllNotesOff();
      setDown(new Set());
    };
    const onVisibility = () => {
      if (document.hidden) off();
    };
    window.addEventListener('blur', off);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('blur', off);
      document.removeEventListener('visibilitychange', onVisibility);
      synthAllNotesOff();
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

  const first = PLAY_KEYS[0]!;
  const last = PLAY_KEYS[PLAY_KEYS.length - 1]!;
  const range = `${midiLabel(first.midi + 12 * oct, first.name)} to ${midiLabel(last.midi + 12 * oct, last.name)}`;

  return (
    <div className="flex flex-col gap-2.5 rounded-[4px] border border-line bg-panel p-3.5">
      <div className="label tracking-[0.14em]">Play it</div>
      <div
        role="group"
        aria-label={`Keyboard, C minor from ${range}. Hold a key to sustain it.`}
        className="grid grid-cols-8 gap-[3px]"
      >
        {PLAY_KEYS.map((k, i) => {
          const label = midiLabel(k.midi + 12 * oct, k.name);
          const on = down.has(i);
          return (
            <button
              key={i}
              type="button"
              aria-label={`Play ${label}`}
              className="flex h-[84px] min-w-0 touch-manipulation select-none items-end justify-center rounded-b-[4px] pb-2 font-mono text-[13px] font-bold text-bg transition-colors duration-100"
              style={{ background: on ? 'var(--color-amber)' : '#E4E4E4' }}
              onContextMenu={(e) => e.preventDefault()}
              onPointerDown={(e: PointerEvent<HTMLButtonElement>) => {
                if (e.button !== 0) return;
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
    </div>
  );
}
