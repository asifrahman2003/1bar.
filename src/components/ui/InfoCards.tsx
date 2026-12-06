/**
 * @file src/components/ui/InfoCards.tsx
 * @author Asifur Rahman
 * @description Shared guide layouts: InfoCards (a grid of cards, each tagged as from my notes or
 * added) and StepList (a numbered list of steps in a panel).
 */

import type { InfoCard, Step } from '@/content/bass';

/** A grid of guide cards, each tagged as from my notes or added. */
export function InfoCards({ cards }: { cards: readonly InfoCard[] }) {
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(min(340px,100%),1fr))] gap-2">
      {cards.map((c) => (
        <article
          key={c.title}
          className="flex flex-col gap-2.5 rounded-[6px] border border-line bg-panel p-5"
        >
          <span
            className={`font-mono text-[12px] tracking-[0.1em] ${c.source === 'notes' ? 'text-amber' : 'text-blue'}`}
          >
            {c.source === 'notes' ? 'MY NOTES' : 'ADDED'}
          </span>
          <h3 className="font-sans text-[18px] font-semibold tracking-normal">{c.title}</h3>
          <p className="text-[15px] text-dim">{c.body}</p>
          {c.link ? (
            <a
              href={c.link.href}
              className="self-start text-[15px] text-amber underline decoration-amber/50 underline-offset-2 transition-colors hover:decoration-amber"
            >
              {c.link.label}
            </a>
          ) : null}
        </article>
      ))}
    </div>
  );
}

/** A numbered list of steps in a panel. */
export function StepList({ steps }: { steps: readonly Step[] }) {
  return (
    <ol className="panel flex flex-col gap-3 p-5">
      {steps.map((s, i) => (
        <li key={s.lead} className="flex gap-3">
          <span aria-hidden="true" className="font-mono font-bold text-amber">
            {i + 1}
          </span>
          <span>
            <strong>{s.lead}</strong> <span className="text-dim">{s.text}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}
