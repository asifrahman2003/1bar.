/**
 * @file src/audio/exclusive.ts
 * @author Asifur Rahman
 * @description Only one thing plays at a time: the drum/loop engine, the Mix demo, or any
 * page demo (rhythm grid, build and drop, synth).
 *
 * Each player claims playback when it starts and releases it when it stops. Claiming stops the
 * previous owner first, so pages never have to know about each other.
 */

interface Owner {
  id: string;
  stop: () => void;
}

let current: Owner | null = null;

/** Stop whoever is playing (unless it is `id` itself) and become the owner. */
export function claimPlayback(id: string, stop: () => void): void {
  if (current && current.id !== id) {
    const prev = current;
    // Clear first: the old owner's stop() calls releasePlayback(), which must find no match.
    current = null;
    prev.stop();
  }
  current = { id, stop };
}

/** Call from a player's own stop function. Does nothing if `id` is not the owner. */
export function releasePlayback(id: string): void {
  if (current?.id === id) current = null;
}

/** Stop whatever is playing. */
export function stopAllPlayback(): void {
  const prev = current;
  current = null;
  prev?.stop();
}

/** Id of the current owner, or null. For tests and UI. */
export function playbackOwner(): string | null {
  return current?.id ?? null;
}
