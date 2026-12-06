/**
 * @file src/components/master/FinalChecklist.tsx
 * @author Asifur Rahman
 * @description The pre-release checklist on the Master page, with ticks saved in this browser.
 * Exports FinalChecklist.
 *
 * The saved ticks live in localStorage and are read through useSyncExternalStore, so tabs stay in
 * sync and the server render (no ticks) never mismatches on hydration.
 */
'use client';

import { useMemo, useSyncExternalStore } from 'react';
import { Panel } from '@/components/ui/Panel';
import { CHECKLIST, CHECKLIST_STORAGE_KEY } from '@/content/master';
import { checklistProgress, parseChecked, serializeChecked, toggleChecked } from './checklist';
import { SourceLabel } from './shared';

const IDS = CHECKLIST.map((c) => c.id);

// The saved ticks live in localStorage. When storage is blocked (a private window, cleared
// site data) the page keeps them in memory instead, so the checklist still works.
let memory: string | null | undefined;
const listeners = new Set<() => void>();

function readSaved(): string | null {
  if (memory !== undefined) return memory;
  try {
    return window.localStorage.getItem(CHECKLIST_STORAGE_KEY);
  } catch {
    return null;
  }
}

function writeSaved(value: string | null) {
  memory = value;
  try {
    if (value === null) window.localStorage.removeItem(CHECKLIST_STORAGE_KEY);
    else window.localStorage.setItem(CHECKLIST_STORAGE_KEY, value);
  } catch {
    // Storage unavailable: the in-memory copy above still drives the page.
  }
  listeners.forEach((l) => l());
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  // Another tab changed the list.
  const onStorage = (e: StorageEvent) => {
    if (e.key !== CHECKLIST_STORAGE_KEY && e.key !== null) return;
    memory = undefined;
    onChange();
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener('storage', onStorage);
  };
}

/** The server has no saved ticks, so it renders an empty list. */
const serverSnapshot = () => null;

/** Ten things to check before a master goes out, saved in this browser. */
export function FinalChecklist() {
  const saved = useSyncExternalStore(subscribe, readSaved, serverSnapshot);
  const checked = useMemo(() => parseChecked(saved, IDS), [saved]);
  const progress = checklistProgress(checked, IDS);

  const toggle = (id: string) => writeSaved(serializeChecked(toggleChecked(checked, id), IDS));

  return (
    <Panel
      title="Before you send it out"
      color="var(--color-lime)"
      meta="Saved in this browser"
      bodyClassName="flex flex-col gap-4 p-4 sm:p-[22px]"
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <p aria-live="polite" className="font-mono text-[14px] font-bold">
          {progress.label}
          {progress.complete ? <span className="hl ml-3 font-sans">Ready to send.</span> : null}
        </p>
        <div
          aria-hidden="true"
          className="h-1.5 min-w-[120px] flex-1 overflow-hidden rounded-full bg-well"
        >
          <div
            className="h-full origin-left bg-lime transition-transform duration-300 motion-reduce:transition-none"
            style={{ transform: `scaleX(${progress.done / progress.total})` }}
          />
        </div>
        <button
          type="button"
          className="opt"
          onClick={() => writeSaved(null)}
          disabled={progress.done === 0}
        >
          Reset
        </button>
      </div>

      <ul className="grid gap-x-6 gap-y-0.5 md:grid-cols-2">
        {CHECKLIST.map((item) => {
          const id = `check-${item.id}`;
          return (
            <li
              key={item.id}
              className="flex items-start gap-3 rounded-[3px] pr-2 transition-colors hover:bg-raised"
            >
              <label
                htmlFor={id}
                className="flex min-h-[38px] flex-1 cursor-pointer items-start gap-3 py-2 pl-2 max-[820px]:min-h-11"
              >
                <input
                  id={id}
                  type="checkbox"
                  checked={checked.has(item.id)}
                  onChange={() => toggle(item.id)}
                  className="mt-[3px] size-[18px] flex-none cursor-pointer accent-[var(--color-lime)]"
                />
                <span
                  className={`flex-1 text-[15px] ${checked.has(item.id) ? 'text-dim line-through decoration-faint' : ''}`}
                >
                  {item.label}
                </span>
              </label>
              <SourceLabel source={item.source} className="mt-[11px]" />
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}
