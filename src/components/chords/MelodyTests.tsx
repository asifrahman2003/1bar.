/**
 * @file src/components/chords/MelodyTests.tsx
 * @author Asifur Rahman
 * @description The "Seven ways to test a melody" checklist on the Chords page. Exports
 * `MelodyTests`.
 */

import { MELODY_TESTS, MELODY_TESTS_NOTE, MELODY_TESTS_TITLE } from '@/content/chords';

/** "Seven ways to test a melody": a numbered checklist. */
export function MelodyTests() {
  return (
    <div className="flex flex-wrap gap-8 rounded-[4px] border border-line bg-panel p-[22px]">
      <div className="flex min-w-0 flex-[1_1_260px] flex-col gap-2.5">
        <span className="font-mono text-[12px] tracking-[0.1em] text-blue uppercase">Added</span>
        <h3 className="text-[26px] leading-[1.1]">{MELODY_TESTS_TITLE}</h3>
        <p className="text-[15px]">
          <span className="hl">{MELODY_TESTS_NOTE}</span>
        </p>
      </div>
      <ol className="flex min-w-0 flex-[2_1_420px] flex-col gap-2.5">
        {MELODY_TESTS.map((t, i) => (
          <li key={t.name} className="flex gap-3">
            <span aria-hidden="true" className="font-mono font-bold text-amber">
              {i + 1}
            </span>
            <span>
              <strong className="font-semibold">{t.name}</strong>{' '}
              <span className="text-dim">{t.body}</span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
