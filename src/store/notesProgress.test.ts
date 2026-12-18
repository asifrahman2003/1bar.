/**
 * @file src/store/notesProgress.test.ts
 * @author Asifur Rahman
 * @description Unit tests for the notes-read store: it saves to and loads from local storage,
 * ignores junk in storage, and keeps working in memory when storage is blocked.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NOTES_READ_STORAGE_KEY, useNotesProgress } from './notesProgress';

function memoryStorage() {
  const data = new Map<string, string>();
  return {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
    removeItem: (k: string) => void data.delete(k),
  };
}

describe('notes progress', () => {
  beforeEach(() => {
    vi.stubGlobal('window', { localStorage: memoryStorage() });
    useNotesProgress.setState({ read: [] });
  });
  afterEach(() => vi.unstubAllGlobals());

  it('marks a note read once and saves the list', () => {
    const { markRead } = useNotesProgress.getState();
    markRead('bassline');
    markRead('bassline');
    expect(useNotesProgress.getState().read).toEqual(['bassline']);
    expect(window.localStorage.getItem(NOTES_READ_STORAGE_KEY)).toBe('["bassline"]');
  });

  it('toggles a note back to unread', () => {
    const { toggleRead } = useNotesProgress.getState();
    toggleRead('drift');
    toggleRead('drift');
    expect(useNotesProgress.getState().read).toEqual([]);
  });

  it('loads what was saved and drops anything that is not a note id', () => {
    window.localStorage.setItem(NOTES_READ_STORAGE_KEY, '["drift", 4, null, "meld"]');
    useNotesProgress.getState().hydrate();
    expect(useNotesProgress.getState().read).toEqual(['drift', 'meld']);
    window.localStorage.setItem(NOTES_READ_STORAGE_KEY, '{not json');
    useNotesProgress.getState().hydrate();
    expect(useNotesProgress.getState().read).toEqual([]);
  });

  it('still works when storage is blocked', () => {
    const blocked = () => {
      throw new Error('SecurityError');
    };
    vi.stubGlobal('window', { localStorage: { getItem: blocked, setItem: blocked } });
    useNotesProgress.getState().hydrate();
    useNotesProgress.getState().markRead('meld');
    expect(useNotesProgress.getState().read).toEqual(['meld']);
  });
});
