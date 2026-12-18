/**
 * @file src/components/play/TipTiles.tsx
 * @author Asifur Rahman
 * @description Tips as tiles side by side, one row at the height of its longest tip, so the tiles
 * line up without ever being stretched to fill a panel. Exports TipTiles.
 */

import Link from 'next/link';
import type { CSSProperties } from 'react';
import type { InfoCard } from '@/content/bass';
import { evenColumns } from '@/components/v3';

/** A "Notes" or "Added" tag, the tip in bold, the detail, and an optional link at the foot. */
export function TipTiles({ cards }: { cards: readonly InfoCard[] }) {
  const cols = evenColumns(cards.length, 3);
  return (
    <ul
      className="grid grid-cols-1 gap-2 min-[760px]:auto-rows-fr min-[760px]:grid-cols-[repeat(var(--cols),minmax(0,1fr))]"
      style={{ '--cols': cols } as CSSProperties}
    >
      {cards.map((c) => (
        <li
          key={c.title}
          className="flex min-w-0 flex-col gap-1.5 rounded border border-line bg-inset/60 px-3.5 py-3"
        >
          <span
            className={`font-mono text-[10.5px] tracking-[0.1em] whitespace-nowrap uppercase ${c.source === 'notes' ? 'text-amber-text' : 'text-faint'}`}
          >
            {c.source === 'notes' ? 'Notes' : 'Added'}
          </span>
          <h3 className="text-[15px] leading-snug font-semibold tracking-normal text-balance text-ink">
            {c.title}
          </h3>
          <p className="text-[14px] leading-relaxed text-pretty text-dim">{c.body}</p>
          {c.link ? (
            <Link
              href={c.link.href}
              className="mt-auto self-start pt-1 text-[13.5px] text-amber-text underline underline-offset-2"
            >
              {c.link.label}
            </Link>
          ) : null}
        </li>
      ))}
    </ul>
  );
}
