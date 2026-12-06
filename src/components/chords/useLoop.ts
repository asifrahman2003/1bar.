/**
 * @file src/components/chords/useLoop.ts
 * @author Asifur Rahman
 * @description Hooks for the chord loop that plays: `useLoop` returns the active loop (edited or a
 * preset) and `useLoopNotes` returns its chords as the MIDI notes that sound.
 *
 * Both use the same theory helpers as the audio engine and the .mid export, so what you see,
 * hear and download always match.
 */
'use client';

import { useMemo } from 'react';
import { useChords } from '@/store/chords';
import { useTransport } from '@/store/transport';
import { activeLoop, loopChordNotes, type ActiveLoop } from '@/theory/loop';
import { SCALES } from '@/theory/scales';

/** The chord loop that plays (edited or a preset), for components. The engine reads the same helper. */
export function useLoop(): ActiveLoop {
  const scaleIndex = useTransport((s) => s.scaleIndex);
  const degrees = useChords((s) => s.degrees);
  const rhythm = useChords((s) => s.rhythm);
  const changeEvery = useChords((s) => s.changeEvery);
  return useMemo(
    () => activeLoop({ degrees, rhythm, changeEvery }, SCALES[scaleIndex]!),
    [degrees, rhythm, changeEvery, scaleIndex],
  );
}

/**
 * The loop's chords as the MIDI notes that play: voice-led when Smooth voicing
 * is on, root position when it is off. The same notes as the engine and the .mid.
 */
export function useLoopNotes(): number[][] {
  const { degrees, hasChords } = useLoop();
  const root = useTransport((s) => s.root);
  const scaleIndex = useTransport((s) => s.scaleIndex);
  const chordType = useChords((s) => s.chordType);
  const doubleRoot = useChords((s) => s.doubleRoot);
  const smoothVoicing = useChords((s) => s.smoothVoicing);
  return useMemo(
    () =>
      hasChords
        ? loopChordNotes(degrees, root, SCALES[scaleIndex]!, {
            chordType,
            doubleRoot,
            smoothVoicing,
          })
        : [],
    [degrees, hasChords, root, scaleIndex, chordType, doubleRoot, smoothVoicing],
  );
}
