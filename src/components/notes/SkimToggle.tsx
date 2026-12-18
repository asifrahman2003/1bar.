/**
 * @file src/components/notes/SkimToggle.tsx
 * @author Asifur Rahman
 * @description The "Skim" button at the top of a note, which turns skim mode on and off. Exports
 * `SkimToggle`, a client component; the state itself lives in `skim.ts`.
 */

'use client';

import { setSkim, useSkim } from './skim';

/** "Skim" button for a note. Visual only: screen readers still get the whole note. */
export function SkimToggle() {
  const skim = useSkim();
  return (
    // On phones the row has a line to itself: text flush left, the button at the right edge.
    <div className="flex items-center gap-3 max-[759px]:justify-between">
      <p id="notes-skim-help" className="m-0 text-[12.5px] text-faint">
        Highlights mark the lines to remember.
      </p>
      <button
        type="button"
        className="opt opt-ghost flex-none"
        aria-pressed={skim}
        aria-label="Skim: show highlights only"
        aria-describedby="notes-skim-help"
        onClick={() => setSkim(!skim)}
      >
        Skim
      </button>
    </div>
  );
}
