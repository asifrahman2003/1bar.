/**
 * @file src/components/chords/TipCards.tsx
 * @author Asifur Rahman
 * @description A grid of tip cards for the Chords page, each tagged "My notes" or "Added". Exports
 * `TipCards`.
 */

import type { Tip } from '@/content/chords';

const SOURCE_LABEL = { added: 'Added', notes: 'My notes' } as const;
const SOURCE_COLOR = { added: 'text-blue', notes: 'text-amber' } as const;

interface TipCardsProps {
  title: string;
  tips: readonly Tip[];
}

/** A titled grid of tip cards, each tagged with where the tip came from. */
export function TipCards({ title, tips }: TipCardsProps) {
  return (
    <div className="flex flex-col gap-4">
      <h3 className="font-sans text-[20px] font-semibold tracking-normal">{title}</h3>
      <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(340px,100%),1fr))] gap-2">
        {tips.map((t) => (
          <li
            key={t.title}
            className="flex flex-col gap-2.5 rounded-[4px] border border-line bg-panel p-5"
          >
            <span
              className={`font-mono text-[12px] tracking-[0.1em] uppercase ${SOURCE_COLOR[t.source]}`}
            >
              {SOURCE_LABEL[t.source]}
            </span>
            <h4 className="font-sans text-[18px] font-semibold tracking-normal">{t.title}</h4>
            <p className="text-[15px] text-dim">{t.body}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
