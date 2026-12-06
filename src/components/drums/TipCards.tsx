/**
 * @file src/components/drums/TipCards.tsx
 * @author Asifur Rahman
 * @description A heading and a grid of short drum tips, each marked "My notes" or "Added".
 */
import { TIP_SOURCE_LABEL, type TipCard } from '@/content/drums';

/** A heading and a grid of short tip cards, each marked "My notes" or "Added". */
export function TipCards({
  id,
  title,
  tips,
}: {
  id: string;
  title: string;
  tips: readonly TipCard[];
}) {
  return (
    <div className="flex flex-col gap-4">
      <h3 id={id} className="text-[20px] font-semibold">
        {title}
      </h3>
      <ul
        aria-labelledby={id}
        className="grid grid-cols-[repeat(auto-fit,minmax(min(340px,100%),1fr))] gap-2"
      >
        {tips.map((t) => {
          const src = TIP_SOURCE_LABEL[t.source];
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
              <h4 className="font-sans text-[17px] font-semibold">{t.title}</h4>
              <p className="text-[15px] text-dim">{t.body}</p>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
