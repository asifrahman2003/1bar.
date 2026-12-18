/**
 * @file src/components/notes/More.tsx
 * @author Asifur Rahman
 * @description `<More title="…">` for the notes: reference detail that is worth keeping but not
 * worth reading first, folded away behind its title. A native `<details>`, so it works without
 * JavaScript, is found by the browser's find-in-page, and opens with the keyboard. Exports More.
 */

import type { ReactNode } from 'react';

export function More({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <details className="group rounded border border-line bg-head">
      <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2.5 px-4 py-2.5 text-[15px] font-semibold text-ink marker:hidden hover:bg-raised [&::-webkit-details-marker]:hidden">
        <svg
          aria-hidden="true"
          width="10"
          height="10"
          viewBox="0 0 10 10"
          className="flex-none text-amber transition-transform duration-200 group-open:rotate-90 motion-reduce:transition-none"
        >
          <path d="M3.5 2l3 3-3 3" fill="none" stroke="currentColor" strokeWidth="1.5" />
        </svg>
        <span className="min-w-0">{title}</span>
        <span className="label ml-auto flex-none group-open:hidden">More</span>
      </summary>
      <div className="flex flex-col gap-3 border-t border-line p-3">{children}</div>
    </details>
  );
}
