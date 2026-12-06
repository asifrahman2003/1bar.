/**
 * @file src/components/ui/ComingSoon.tsx
 * @author Asifur Rahman
 * @description Placeholder for a page that is still being ported from the prototype. Exports
 * ComingSoon, which names the prototype file and the sections still to build.
 */

import Link from 'next/link';

interface ComingSoonProps {
  title: string;
  /** Name of the prototype file in reference/, e.g. "Arrange". */
  reference: string;
  sections: readonly string[];
}

/** Placeholder for a page that is still being ported from the prototype. */
export function ComingSoon({ title, reference, sections }: ComingSoonProps) {
  return (
    <section className="flex flex-col gap-6 py-16">
      <span className="tag self-start" style={{ background: 'var(--color-faint)' }}>
        Being ported
      </span>
      <h1 className="text-[clamp(36px,5vw,56px)]">{title}</h1>
      <p className="max-w-[60ch] text-[17px] text-dim">
        This page exists in the prototype and is next on the list. The content and behaviour are in{' '}
        <code className="font-mono text-ink [overflow-wrap:anywhere]">
          reference/prototype/{reference}.dc.html
        </code>{' '}
        and <code className="font-mono text-ink">docs/SPEC.md</code>.
      </p>
      <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(260px,100%),1fr))] gap-2">
        {sections.map((s) => (
          <li
            key={s}
            className="rounded-[4px] border border-dashed border-line px-4 py-3 text-[15px] text-dim"
          >
            {s}
          </li>
        ))}
      </ul>
      <Link href="/chords" className="btn-primary self-start">
        Try the Chords page
      </Link>
    </section>
  );
}
