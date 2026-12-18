/**
 * @file src/components/master/shared.tsx
 * @author Asifur Rahman
 * @description Small pieces shared by the Master and Mix pages: the NOTES / ADDED source label,
 * the link class, external-link helpers, a line of copy with one linked phrase, and tip tiles that
 * make whole rows. Exports SourceLabel, LINK_CLASS, ExternalLink, LinkList, InlineText and TipTiles.
 */

import Link from 'next/link';
import type { CSSProperties } from 'react';
import { evenColumns } from '@/components/v3';
import type { SourceLink } from '@/content/master';
import type { InlineLink, Tip, TipSource } from '@/content/sampling';

const SOURCE: Record<TipSource, { label: string; className: string }> = {
  notes: { label: 'Notes', className: 'text-amber-text' },
  added: { label: 'Added', className: 'text-faint' },
};

/** The small NOTES / ADDED label used across the site. */
export function SourceLabel({ source, className = '' }: { source: TipSource; className?: string }) {
  const s = SOURCE[source];
  return (
    <span
      className={`shrink-0 font-mono text-[10.5px] tracking-[0.1em] whitespace-nowrap uppercase ${s.className} ${className}`}
    >
      {s.label}
    </span>
  );
}

export const LINK_CLASS = 'text-amber-text underline underline-offset-2 hover:text-amber';

/** A link to another site, opened in a new tab. */
export function ExternalLink({ link }: { link: SourceLink }) {
  return (
    <a href={link.href} target="_blank" rel="noopener noreferrer" className={LINK_CLASS}>
      {link.label}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

/** "A, B and C" as links. */
export function LinkList({ links }: { links: readonly SourceLink[] }) {
  return (
    <>
      {links.map((l, i) => (
        <span key={l.href}>
          {i > 0 ? (i === links.length - 1 ? ' and ' : ', ') : null}
          <ExternalLink link={l} />
        </span>
      ))}
    </>
  );
}

/** Renders `text`, turning the first occurrence of `link.match` into a link to another page. */
export function InlineText({ text, link }: { text: string; link?: InlineLink }) {
  const at = link ? text.indexOf(link.match) : -1;
  if (!link || at < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, at)}
      <Link href={link.href} className={LINK_CLASS}>
        {link.match}
      </Link>
      {text.slice(at + link.match.length)}
    </>
  );
}

/**
 * Tips as tiles in whole rows (`evenColumns`), so nine tips make a 3 × 3 grid with no orphan.
 * In two columns an odd last tip spans both, so the grid still ends on a full row. Each row is
 * as tall as its longest tip; with `fill` the rows also share a growing panel's height. One
 * column on phones.
 */
export function TipTiles({
  tips,
  label,
  max = 3,
  fill = false,
}: {
  tips: readonly Tip[];
  label: string;
  max?: number;
  fill?: boolean;
}) {
  const cols = evenColumns(tips.length, max);
  return (
    <ul
      aria-label={label}
      className={`grid grid-cols-1 content-start gap-2 min-[760px]:grid-cols-[repeat(var(--cols),minmax(0,1fr))] ${fill ? 'min-[760px]:flex-[1_1_auto] min-[760px]:auto-rows-fr' : ''}`}
      style={{ '--cols': cols } as CSSProperties}
    >
      {tips.map((t) => (
        <li
          key={t.title}
          className={`flex flex-col gap-1.5 rounded border border-line bg-inset/60 px-3.5 py-3 ${cols === 2 ? 'min-[760px]:last:odd:col-span-2' : ''}`}
        >
          <SourceLabel source={t.source} />
          <h3 className="text-[14px] leading-snug font-semibold tracking-normal text-balance text-ink">
            {t.title}
          </h3>
          <p className="text-[13.5px] leading-relaxed text-pretty text-dim">
            <InlineText text={t.body} link={t.link} />
          </p>
        </li>
      ))}
    </ul>
  );
}
