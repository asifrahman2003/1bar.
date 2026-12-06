/**
 * @file src/components/master/checklist.ts
 * @author Asifur Rahman
 * @description Pure helpers for the final checklist: reading and writing the saved ticks and
 * counting progress. The component keeps the saved string; these turn it into a set and back.
 */

/** Reads saved ticks. Anything that is not a JSON array of known ids is ignored. */
export function parseChecked(raw: string | null, ids: readonly string[]): ReadonlySet<string> {
  if (!raw) return new Set();
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return new Set();
  }
  if (!Array.isArray(data)) return new Set();
  const known = new Set(ids);
  return new Set(data.filter((v): v is string => typeof v === 'string' && known.has(v)));
}

/** Saves ticks as a JSON array in checklist order, or null when nothing is ticked. */
export function serializeChecked(
  checked: ReadonlySet<string>,
  ids: readonly string[],
): string | null {
  const list = ids.filter((id) => checked.has(id));
  return list.length ? JSON.stringify(list) : null;
}

/** A new set with `id` ticked or unticked. */
export function toggleChecked(checked: ReadonlySet<string>, id: string): ReadonlySet<string> {
  const next = new Set(checked);
  if (next.has(id)) next.delete(id);
  else next.add(id);
  return next;
}

export interface ChecklistProgress {
  done: number;
  total: number;
  complete: boolean;
  /** "3 of 10 done". */
  label: string;
}

/** How many of the checklist's items are ticked. Unknown ids do not count. */
export function checklistProgress(
  checked: ReadonlySet<string>,
  ids: readonly string[],
): ChecklistProgress {
  const done = ids.filter((id) => checked.has(id)).length;
  const total = ids.length;
  return { done, total, complete: total > 0 && done === total, label: `${done} of ${total} done` };
}
