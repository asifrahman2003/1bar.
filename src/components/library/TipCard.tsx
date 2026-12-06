/**
 * @file src/components/library/TipCard.tsx
 * @author Asifur Rahman
 * @description Tip cards for the Library page, each labelled with where the tip came from. Exports
 * TipCard and TipGrid.
 */

import type { Tip } from '@/content/library';
import { TIP_SOURCE } from '@/content/library';

interface TipCardProps {
  tip: Tip;
  /** Heading level, so the card fits the outline of the section it sits in. */
  as?: 'h3' | 'h4';
}

/** A short tip card with a small mono label saying where the tip came from. */
export function TipCard({ tip, as: Heading = 'h3' }: TipCardProps) {
  const source = TIP_SOURCE[tip.source];
  return (
    <article className="flex min-w-0 flex-col gap-2.5 rounded-[4px] border border-line bg-panel p-5">
      <div
        className="font-mono text-[12px] tracking-[0.1em] uppercase"
        style={{ color: source.color }}
      >
        {source.label}
      </div>
      <Heading className="font-sans text-[18px] font-semibold tracking-normal">{tip.title}</Heading>
      <p className="text-[15px] text-dim">{tip.body}</p>
    </article>
  );
}

/** Responsive grid of tip cards. */
export function TipGrid({ tips, as }: { tips: readonly Tip[]; as?: 'h3' | 'h4' }) {
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(min(340px,100%),1fr))] gap-2">
      {tips.map((t) => (
        <TipCard key={t.title} tip={t} as={as} />
      ))}
    </div>
  );
}
