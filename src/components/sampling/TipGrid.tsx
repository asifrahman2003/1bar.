/**
 * @file src/components/sampling/TipGrid.tsx
 * @author Asifur Rahman
 * @description Technique cards for the Sampling page in the v3 look, each marked as from the
 * owner's notes or added. The cards pack into balanced columns (CSS columns), so a long card never
 * leaves a hole beside a short one, and each card is only as tall as its text: spare panel height
 * stays once below the list, never inside the cards. Exports TipGrid.
 */

import type { Tip } from '@/content/sampling';
import { LinkedText } from './LinkedText';

/** Short technique cards in balanced columns, each marked as from the owner's notes or added. */
export function TipGrid({
  tips,
  label,
  heading: Heading = 'h3',
  maxColumns = 3,
  minColumn = 260,
}: {
  tips: readonly Tip[];
  label: string;
  /** Heading level for each card title, so it nests under the surrounding heading. */
  heading?: 'h3' | 'h4';
  maxColumns?: number;
  minColumn?: number;
}) {
  return (
    <ul aria-label={label} style={{ columns: `${maxColumns} ${minColumn}px`, columnGap: 8 }}>
      {tips.map((t) => (
        <li
          key={t.title}
          className="mb-2 flex break-inside-avoid flex-col gap-1.5 rounded border border-line bg-inset/60 px-3.5 py-3"
        >
          <span
            className={`font-mono text-[10.5px] tracking-[0.1em] whitespace-nowrap uppercase ${t.source === 'notes' ? 'text-amber-text' : 'text-faint'}`}
          >
            {t.source === 'notes' ? 'Notes' : 'Added'}
          </span>
          <Heading className="text-[14px] leading-snug font-semibold tracking-normal text-balance text-ink">
            {t.title}
          </Heading>
          <p className="text-[13.5px] leading-relaxed text-pretty text-dim">
            <LinkedText text={t.body} link={t.link} />
          </p>
        </li>
      ))}
    </ul>
  );
}
