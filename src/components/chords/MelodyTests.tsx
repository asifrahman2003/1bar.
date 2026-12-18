/**
 * @file src/components/chords/MelodyTests.tsx
 * @author Asifur Rahman
 * @description The "Seven ways to test a melody" checklist, for the melody guide. Exports
 * `MelodyTests`.
 */

import { GuideSteps } from '@/components/v3';
import { MELODY_TESTS, MELODY_TESTS_NOTE, MELODY_TESTS_TITLE } from '@/content/chords';

const STEPS = MELODY_TESTS.map((t) => ({ lead: t.name, text: t.body }));

/** "Seven ways to test a melody": a numbered checklist. */
export function MelodyTests() {
  return (
    <div className="flex flex-col gap-2">
      <span className="font-mono text-[10.5px] tracking-[0.1em] whitespace-nowrap text-faint uppercase">
        Added
      </span>
      <h3 className="-mt-1 text-[15px] font-semibold text-balance text-ink">
        {MELODY_TESTS_TITLE}
      </h3>
      <p className="text-[13.5px] leading-relaxed text-pretty">
        <span className="hl">{MELODY_TESTS_NOTE}</span>
      </p>
      <GuideSteps steps={STEPS} />
    </div>
  );
}
