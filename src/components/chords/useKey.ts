/**
 * @file src/components/chords/useKey.ts
 * @author Asifur Rahman
 * @description The `useKey` hook: everything the Chords page derives from the current key, scale
 * and chord options (spelled note names, the seven diatonic chords, and the progressions).
 *
 * The key lives in the transport store, so every page that plays follows the same key.
 */
'use client';

import { useMemo } from 'react';
import { useTransport } from '@/store/transport';
import { useChords } from '@/store/chords';
import { SCALES, type Scale } from '@/theory/scales';
import { ROOT_NAMES, scaleNoteNames } from '@/theory/notes';
import { diatonicChords, type Chord } from '@/theory/chords';
import { progressionsFor, type Progression } from '@/theory/progressions';

export interface KeyInfo {
  root: number;
  scaleIndex: number;
  scale: Scale;
  /** Note names of the scale, spelled for the key. */
  names: string[];
  /** e.g. "A Minor" */
  title: string;
  chords: Chord[];
  progressions: readonly Progression[];
}

/** Everything the Chords page derives from the current key, scale and chord options. */
export function useKey(): KeyInfo {
  // One primitive per selector, so the hook only re-renders when one of them changes.
  const root = useTransport((s) => s.root);
  const scaleIndex = useTransport((s) => s.scaleIndex);
  const chordType = useChords((s) => s.chordType);
  const doubleRoot = useChords((s) => s.doubleRoot);

  return useMemo(() => {
    const scale = SCALES[scaleIndex]!;
    const names = scaleNoteNames(root, scale.intervals);
    return {
      root,
      scaleIndex,
      scale,
      names,
      title: `${names[0] ?? ROOT_NAMES[root]} ${scale.name}`,
      chords: diatonicChords(root, scale, { type: chordType, doubleRoot }),
      progressions: progressionsFor(scale),
    };
  }, [root, scaleIndex, chordType, doubleRoot]);
}
