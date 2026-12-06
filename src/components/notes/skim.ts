/**
 * @file src/components/notes/skim.ts
 * @author Asifur Rahman
 * @description Skim mode for My notes: fades plain body text so the headings, bold leads and
 * highlights stand out. The choice is saved in localStorage. When storage is blocked (a private
 * window, cleared site data) it lives in memory instead, so the toggle still works.
 */

'use client';

import { useSyncExternalStore } from 'react';

export const SKIM_STORAGE_KEY = 'onebar:notes-skim';

let memory: boolean | undefined;
const listeners = new Set<() => void>();

function readSkim(): boolean {
  if (memory !== undefined) return memory;
  try {
    return window.localStorage.getItem(SKIM_STORAGE_KEY) === 'on';
  } catch {
    return false;
  }
}

export function setSkim(on: boolean) {
  memory = on;
  try {
    if (on) window.localStorage.setItem(SKIM_STORAGE_KEY, 'on');
    else window.localStorage.removeItem(SKIM_STORAGE_KEY);
  } catch {
    // Storage unavailable: the in-memory value above still drives the page.
  }
  listeners.forEach((l) => l());
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  // Another tab changed it.
  const onStorage = (e: StorageEvent) => {
    if (e.key !== SKIM_STORAGE_KEY && e.key !== null) return;
    memory = undefined;
    onChange();
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener('storage', onStorage);
  };
}

/** The server never knows the saved choice, so it renders the full note. */
const serverSnapshot = () => false;

export function useSkim(): boolean {
  return useSyncExternalStore(subscribe, readSkim, serverSnapshot);
}
