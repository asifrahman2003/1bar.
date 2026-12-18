/**
 * @file src/components/drums/TipCards.tsx
 * @author Asifur Rahman
 * @description Tips as v3 cards in a list, each marked "Notes" or "Added". The cards form
 * full rows (`evenColumns`), as many across as the list's own width allows; each card is as tall
 * as its text. Used on the Drums page and for the chord and melody tips on the Chords page.
 * Exports TipCards.
 */
import type { CSSProperties } from 'react';
import { cx, evenColumns } from '@/components/v3';
import { TIP_SOURCE_LABEL, type TipCard } from '@/content/drums';

/**
 * Tips as a list of cards, `columns` across at most. The count follows the list's width, not the
 * window's, so the same list is one column in a guide column and a grid under a wide panel:
 * one card per line under 560px, two (only when that makes full rows) up to 860px, then
 * `columns`. Cards keep their natural height: a growing panel leaves its spare height below.
 */
export function TipCards({
  label,
  tips,
  columns = 1,
}: {
  /** Accessible name of the list, usually the panel's title. */
  label: string;
  /** Any list of { source, title, body } (the Chords page's tips have the same shape). */
  tips: readonly TipCard[];
  columns?: number;
}) {
  const wide = evenColumns(tips.length, columns);
  return (
    <div className="@container min-w-0">
      <ul
        aria-label={label}
        className={cx(
          'grid grid-cols-1 content-start gap-2',
          '@min-[560px]:grid-cols-[repeat(var(--narrow),minmax(0,1fr))]',
          '@min-[860px]:grid-cols-[repeat(var(--wide),minmax(0,1fr))]',
        )}
        style={
          {
            '--wide': wide,
            // Two across only when that fills every row; an odd list stays one card per line.
            '--narrow': Math.min(wide, tips.length % 2 === 0 ? 2 : 1),
          } as CSSProperties
        }
      >
        {tips.map((t) => {
          const src = TIP_SOURCE_LABEL[t.source];
          return (
            <li
              key={t.title}
              className="flex min-w-0 flex-col gap-1.5 rounded border border-line bg-inset/60 px-3.5 py-3"
            >
              <span
                className={cx(
                  'font-mono text-[10.5px] tracking-[0.1em] whitespace-nowrap uppercase',
                  t.source === 'notes' ? 'text-amber-text' : 'text-faint',
                )}
              >
                {src.label}
              </span>
              <h3 className="text-[14px] leading-snug font-semibold text-balance text-ink">
                {t.title}
              </h3>
              <p className="text-[13.5px] leading-relaxed text-pretty text-dim">{t.body}</p>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/**
 * The same tips as a numbered list, for a short panel: lead words in bold, then the tip and where
 * it came from ("Notes" or "Added"). One to three across by the list's width, in full rows
 * where the count allows. Denser than cards, so a panel with only a strip of spare height still
 * shows whole tips.
 */
export function TipList({ label, tips }: { label: string; tips: readonly TipCard[] }) {
  // Full rows where the list is of middle width: three tips go three across, six go two.
  const mid = tips.length % 2 === 0 ? 2 : evenColumns(tips.length, 3);
  return (
    <div className="@container min-w-0">
      {/* Every tip has a rule and padding above it; the clip hides both on the first row. */}
      <ol
        aria-label={label}
        className="-mt-[11px] grid grid-cols-1 gap-x-6 [clip-path:inset(11px_0_0_0)] @min-[640px]:grid-cols-[repeat(var(--mid),minmax(0,1fr))] @min-[1040px]:grid-cols-[repeat(var(--wide),minmax(0,1fr))]"
        style={{ '--mid': mid, '--wide': evenColumns(tips.length, 3) } as CSSProperties}
      >
        {tips.map((t, i) => (
          <li
            key={t.title}
            className="flex gap-2.5 border-t border-line py-2.5 text-[13.5px] leading-relaxed"
          >
            <span className="mt-0.5 font-mono text-[11px] text-faint">
              {String(i + 1).padStart(2, '0')}
            </span>
            <span className="text-pretty text-dim">
              <b className="font-semibold text-ink">{t.title}.</b> {t.body}{' '}
              <span
                className={cx(
                  'font-mono text-[10.5px] tracking-[0.1em] whitespace-nowrap uppercase',
                  t.source === 'notes' ? 'text-amber-text' : 'text-faint',
                )}
              >
                {TIP_SOURCE_LABEL[t.source].label}
              </span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
