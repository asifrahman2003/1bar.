/**
 * @file src/components/master/checklist.test.ts
 * @author Asifur Rahman
 * @description Vitest tests for the final-checklist helpers in checklist.ts: parsing, saving,
 * toggling and progress counting, plus a sanity check on the checklist content.
 */

import { describe, expect, it } from 'vitest';
import { CHECKLIST } from '@/content/master';
import { checklistProgress, parseChecked, serializeChecked, toggleChecked } from './checklist';

const ids = ['a', 'b', 'c'] as const;

describe('master checklist helpers', () => {
  it('reads saved ticks and drops unknown or malformed values', () => {
    expect([...parseChecked('["a","c"]', ids)]).toEqual(['a', 'c']);
    expect([...parseChecked('["a","zzz",3,null]', ids)]).toEqual(['a']);
    expect(parseChecked(null, ids).size).toBe(0);
    expect(parseChecked('', ids).size).toBe(0);
    expect(parseChecked('not json', ids).size).toBe(0);
    expect(parseChecked('{"a":true}', ids).size).toBe(0);
  });

  it('saves ticks in checklist order, and nothing when empty', () => {
    expect(serializeChecked(new Set(['c', 'a']), ids)).toBe('["a","c"]');
    expect(serializeChecked(new Set(), ids)).toBeNull();
    expect(serializeChecked(new Set(['zzz']), ids)).toBeNull();
  });

  it('round-trips through save and read', () => {
    const ticked = new Set(['b']);
    expect([...parseChecked(serializeChecked(ticked, ids), ids)]).toEqual(['b']);
  });

  it('toggles without changing the original set', () => {
    const start = new Set(['a']);
    const next = toggleChecked(start, 'b');
    expect([...next].sort()).toEqual(['a', 'b']);
    expect([...start]).toEqual(['a']);
    expect([...toggleChecked(next, 'a')]).toEqual(['b']);
  });

  it('counts progress', () => {
    expect(checklistProgress(new Set(), ids)).toEqual({
      done: 0,
      total: 3,
      complete: false,
      label: '0 of 3 done',
    });
    expect(checklistProgress(new Set(['a', 'zzz']), ids).label).toBe('1 of 3 done');
    expect(checklistProgress(new Set(ids), ids).complete).toBe(true);
    expect(checklistProgress(new Set(), []).complete).toBe(false);
  });

  it('has ten checklist items with unique ids', () => {
    const all = CHECKLIST.map((c) => c.id);
    expect(all).toHaveLength(10);
    expect(new Set(all).size).toBe(all.length);
    expect(checklistProgress(new Set([all[0]!]), all).label).toBe('1 of 10 done');
  });
});
