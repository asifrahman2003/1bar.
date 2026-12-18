/**
 * @file src/store/search.ts
 * @author Asifur Rahman
 * @description Zustand store for the site-wide search: whether the search palette is open.
 * Anything can open it (the header button, the home page's search row, the keyboard shortcut).
 */

import { create } from 'zustand';

export interface SearchState {
  open: boolean;
  setOpen: (open: boolean) => void;
}

export const useSearch = create<SearchState>()((set) => ({
  open: false,
  setOpen: (open) => set({ open }),
}));
