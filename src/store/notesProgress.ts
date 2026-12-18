/**
 * @file src/store/notesProgress.ts
 * @author Asifur Rahman
 * @description Which notes have been read, kept in this browser only (the privacy
 * page says so). Exports `useNotesProgress`, a Zustand store, and `NOTES_READ_STORAGE_KEY`.
 *
 * Storage can be missing or full (private windows), so every access is guarded and the list
 * still works in memory for the visit.
 */

import { create } from 'zustand';

export const NOTES_READ_STORAGE_KEY = 'onebar:notes-read';

function load(): string[] {
  try {
    const raw = window.localStorage.getItem(NOTES_READ_STORAGE_KEY);
    const v: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function save(slugs: readonly string[]): void {
  try {
    window.localStorage.setItem(NOTES_READ_STORAGE_KEY, JSON.stringify(slugs));
  } catch {
    // Blocked storage: the list lives in memory until the tab closes.
  }
}

export interface NotesProgress {
  read: readonly string[];
  /** Call once on the client, after mount, so the server HTML and the first render match. */
  hydrate: () => void;
  markRead: (slug: string) => void;
  toggleRead: (slug: string) => void;
}

export const useNotesProgress = create<NotesProgress>()((set, get) => ({
  read: [],
  hydrate: () => set({ read: load() }),
  markRead: (slug) => {
    if (get().read.includes(slug)) return;
    const read = [...get().read, slug];
    save(read);
    set({ read });
  },
  toggleRead: (slug) => {
    const now = get().read;
    const read = now.includes(slug) ? now.filter((s) => s !== slug) : [...now, slug];
    save(read);
    set({ read });
  },
}));
