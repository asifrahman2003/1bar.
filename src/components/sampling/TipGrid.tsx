/**
 * @file src/components/sampling/TipGrid.tsx
 * @author Asifur Rahman
 * @description A grid of technique cards for the Sampling page, each marked as from the owner's
 * notes or added. Exports TipGrid.
 */

import type { Tip, TipSource } from '@/content/sampling';
import { LinkedText } from './LinkedText';

const SOURCE: Record<TipSource, { label: string; color: string }> = {
  notes: { label: 'My notes', color: 'var(--color-amber)' },
  added: { label: 'Added', color: 'var(--color-blue)' },
};

/** A grid of short technique cards, each marked as from the owner's notes or added. */
export function TipGrid({
  tips,
  label,
  heading: Heading = 'h3',
}: {
  tips: readonly Tip[];
  label: string;
  /** Heading level for each card title, so it nests under the surrounding heading. */
  heading?: 'h3' | 'h4';
}) {
  return (
    <ul
      aria-label={label}
      className="grid grid-cols-[repeat(auto-fit,minmax(min(340px,100%),1fr))] gap-2"
    >
      {tips.map((t) => {
        const src = SOURCE[t.source];
        return (
          <li
            key={t.title}
            className="flex flex-col gap-2.5 rounded-[4px] border border-line bg-panel p-5"
          >
            <span
              className="font-mono text-[12px] uppercase tracking-[0.1em]"
              style={{ color: src.color }}
            >
              {src.label}
            </span>
            <Heading className="font-sans text-[18px] font-semibold tracking-normal">
              {t.title}
            </Heading>
            <p className="text-[15px] text-dim">
              <LinkedText text={t.body} link={t.link} />
            </p>
          </li>
        );
      })}
    </ul>
  );
}
