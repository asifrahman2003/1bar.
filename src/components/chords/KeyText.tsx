/**
 * @file src/components/chords/KeyText.tsx
 * @author Asifur Rahman
 * @description Tiny client components that print the current key, so server-rendered headings can
 * follow it. Exports `KeyName` ("A Minor") and `RootName` ("A").
 */
'use client';

import { useKey } from './useKey';

/** The current key as text, e.g. "A Minor". Lets server-rendered headings follow the key. */
export function KeyName() {
  return <>{useKey().title}</>;
}

/** The current root, spelled for the key, e.g. "A" or "B♭". */
export function RootName() {
  return <>{useKey().names[0]}</>;
}
