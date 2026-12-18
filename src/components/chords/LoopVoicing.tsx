/**
 * @file src/components/chords/LoopVoicing.tsx
 * @author Asifur Rahman
 * @description Smooth voicing for the chord loop: the notes each loop chord plays, the toggle, and
 * a keyboard view. Exports `useNoteName`, `chordBefore`, `VoicedNotes`, `VoicingToggle`,
 * `LoopKeyboard` and `LOOP_KEYBOARD_ID`.
 */
'use client';

import { useMemo, useState } from 'react';
import { OptionButton } from '@/components/ui/OptionButton';
import { Button } from '@/components/v3';
import { VOICING_COPY as COPY } from '@/content/chordLoop';
import { midiLabel, pc } from '@/theory/notes';
import { heldNotes } from '@/theory/voicing';
import { previewChord } from '@/audio/engine';
import { useChords } from '@/store/chords';
import { useTransport } from '@/store/transport';
import { Keyboard, keyboardSpan } from './Keyboard';
import { useKey } from './useKey';
import { useLoop, useLoopNotes } from './useLoop';

/** Note name for a MIDI note, spelled for the key ("F♯", not "G♭" in G major). */
export function useNoteName(): (midi: number) => string {
  const { root, scale, names } = useKey();
  // Look up by pitch class, so the scale's spelling works in every octave.
  return useMemo(() => {
    const byPc = new Map(scale.intervals.map((iv, i) => [pc(root + iv), names[i]!]));
    return (midi: number) => byPc.get(pc(midi)) ?? '?';
  }, [root, scale, names]);
}

/** The chord before `i` in the loop: the last chord for the first, since the loop repeats. */
export const chordBefore = (notes: readonly number[][], i: number) =>
  notes.length > 1 ? notes[(i - 1 + notes.length) % notes.length] : undefined;

/**
 * The notes one loop chord plays, in Live's numbering, under its chord block.
 * Notes held from the chord before are amber; notes that move are plain.
 */
export function VoicedNotes({ index }: { index: number }) {
  const notes = useLoopNotes();
  const name = useNoteName();
  const chord = notes[index];
  if (!chord) return null;
  const held = new Set(heldNotes(chordBefore(notes, index) ?? [], chord));
  const label = (m: number) => midiLabel(m, name(m));
  return (
    <span data-testid={`voicing-${index + 1}`} className="flex w-0 min-w-full flex-col">
      <span className="sr-only">
        {COPY.notesName(
          index + 1,
          chord.map(label).join(' '),
          chord
            .filter((m) => held.has(m))
            .map(label)
            .join(' '),
        )}
      </span>
      <span
        aria-hidden="true"
        className="flex flex-wrap gap-x-1.5 font-mono text-[11px] leading-[1.35]"
      >
        {chord.map((m) => (
          <span key={m} className={held.has(m) ? 'text-amber-text' : 'text-ink'}>
            {label(m)}
          </span>
        ))}
      </span>
    </span>
  );
}

/** The Smooth voicing toggle, with a line on what it does and the held-note colour. */
export function VoicingToggle() {
  const smooth = useChords((s) => s.smoothVoicing);
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
      <Button
        size="sm"
        pressed={smooth}
        onClick={() => useChords.getState().set({ smoothVoicing: !smooth })}
      >
        {COPY.toggle}
      </Button>
      <p className="min-w-0 flex-[1_1_280px] text-[13px] text-pretty text-dim" aria-live="polite">
        {smooth ? COPY.on : COPY.off} <span className="text-amber-text">{COPY.held}</span>
      </p>
    </div>
  );
}

/** Target of the "See it on the keyboard" toggle's aria-controls. */
export const LOOP_KEYBOARD_ID = 'chord-loop-keyboard';

/**
 * Behind "See it on the keyboard": the loop chord's notes as the loop plays
 * them. It follows the loop while it plays; otherwise you pick the chord.
 */
export function LoopKeyboard({ nowChord }: { nowChord: number }) {
  const [picked, setPicked] = useState(0);
  const k = useKey();
  const { degrees } = useLoop();
  const notes = useLoopNotes();
  const name = useNoteName();
  const span = keyboardSpan(notes.flat());

  const shown = nowChord >= 0 ? nowChord : Math.min(picked, notes.length - 1);
  const chord = notes[shown] ?? [];
  const highlight = new Map(chord.map((m) => [m, name(m)] as const));
  const label = (c: readonly number[]) => c.map((m) => midiLabel(m, name(m))).join(' ');

  if (!notes.length) return null;

  return (
    <div className="flex flex-col gap-2.5">
      <div
        role="group"
        aria-label={COPY.keyboardLabel}
        className="flex flex-wrap items-center gap-1"
      >
        {degrees.map((d, i) => {
          const c = k.chords[d];
          if (!c) return null;
          return (
            <OptionButton
              key={i}
              on={i === shown}
              color="var(--color-orange)"
              label={COPY.keyboardPick(c.name, label(notes[i] ?? []))}
              onClick={() => {
                setPicked(i);
                if (useTransport.getState().mode !== 'loop') previewChord(notes[i] ?? [], 1.2);
              }}
            >
              {c.name}
            </OptionButton>
          );
        })}
      </div>
      <Keyboard from={span.from} octaves={span.octaves} highlight={highlight} />
      <p className="text-[13px] text-dim">{COPY.keyboardHint}</p>
    </div>
  );
}
