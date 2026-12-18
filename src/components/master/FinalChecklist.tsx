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
import { Button, Panel } from '@/components/v3';
import { CHECKLIST, CHECKLIST_INTRO, CHECKLIST_STORAGE_KEY, MASTER_COPY } from '@/content/master';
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
      title={MASTER_COPY.checklistTitle}
      color="var(--color-lime)"
      // The intro says the same, so phones drop it and the title keeps its room.
      meta={<span className="max-sm:hidden">{MASTER_COPY.checklistMeta}</span>}
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <p className="min-w-0 flex-[1_1_260px] text-[13.5px] leading-relaxed text-pretty text-dim">
          {CHECKLIST_INTRO.intro}
        </p>
        <div className="ml-auto flex flex-none items-center gap-2">
          <div
            role="group"
            aria-label={MASTER_COPY.checklistProgress}
            className="v3-lcd flex-none gap-3 px-2.5"
          >
            <span className="flex flex-col justify-center">
              <span className="v3-lcd-label" aria-hidden="true">
                {MASTER_COPY.checklistProgress}
              </span>
              <span aria-live="polite" className="v3-lcd-value">
                {progress.label}
                {progress.complete ? (
                  <span className="ml-2 text-amber-text">{MASTER_COPY.ready}</span>
                ) : null}
              </span>
            </span>
            <span
              aria-hidden="true"
              className="h-1.5 w-[90px] flex-none overflow-hidden rounded-full bg-raised"
            >
              <span
                className="block h-full origin-left bg-lime transition-transform duration-300 motion-reduce:transition-none"
                style={{ transform: `scaleX(${progress.done / progress.total})` }}
              />
            </span>
          </div>
          <Button onClick={() => writeSaved(null)} disabled={progress.done === 0}>
            {MASTER_COPY.reset}
          </Button>
        </div>
      </div>

      {/* Rows at their natural height, like a list of Live's settings: two columns on a tablet,
          one beside the export guide from 1180px. */}
      <ul className="grid content-start gap-2 min-[760px]:grid-cols-2 min-[1180px]:grid-cols-1">
        {CHECKLIST.map((item) => {
          const id = `check-${item.id}`;
          const on = checked.has(item.id);
          return (
            <li
              key={item.id}
              className={`flex items-center gap-3 rounded border pr-3 transition-colors hover:bg-inset ${on ? 'border-line bg-inset/40' : 'border-line bg-inset/60'}`}
            >
              <label
                htmlFor={id}
                className="flex min-h-11 flex-1 cursor-pointer items-center gap-3 py-2 pl-3"
              >
                <input
                  id={id}
                  type="checkbox"
                  checked={on}
                  onChange={() => toggle(item.id)}
                  className="size-[18px] flex-none cursor-pointer accent-[var(--color-lime)]"
                />
                <span
                  className={`flex-1 text-[14px] leading-snug text-pretty ${on ? 'text-faint line-through decoration-faint' : 'text-ink'}`}
                >
                  {item.label}
                </span>
              </label>
              <SourceLabel source={item.source} />
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}
