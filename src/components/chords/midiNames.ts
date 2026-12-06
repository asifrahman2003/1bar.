/**
 * @file src/components/chords/midiNames.ts
 * @author Asifur Rahman
 * @description Helpers for naming exported .mid files on the Chords page. Exports `slug`, which
 * turns the current root and scale into a file-name-safe key such as "a-minor".
 */

import { SCALES } from '@/theory/scales';
import { ROOT_NAMES } from '@/theory/notes';

/** File-name-safe key, e.g. "a-minor" or "fsharp-dorian". */
export function slug(root: number, scaleIndex: number): string {
  return `${ROOT_NAMES[root] ?? 'c'}-${SCALES[scaleIndex]?.name ?? 'scale'}`
    .toLowerCase()
    .replace(/♯|#/g, 'sharp')
    .replace(/♭/g, 'flat')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}
