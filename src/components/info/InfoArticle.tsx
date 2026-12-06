/**
 * @file src/components/info/InfoArticle.tsx
 * @author Asifur Rahman
 * @description The shared layout for the About, Contact, Privacy and Terms pages: title, an
 * at-a-glance panel, then the sections as cards. Exports InfoArticle, a server component.
 */

import Link from 'next/link';
import type { CSSProperties, ReactNode } from 'react';
import { INFO_PAGES, LEGAL_UPDATED, type InfoBlock, type InfoPage } from '@/content/legal';
import { SITE } from '@/content/site';
import { VersionBadge } from '@/components/layout/VersionBadge';

const external = (href: string) => /^https?:\/\//.test(href);

/** Groups the blocks into columns: each `stack` block joins the column of the one before it. */
function columnsOf(blocks: readonly InfoBlock[]): InfoBlock[][] {
  const columns: InfoBlock[][] = [];
  for (const block of blocks) {
    const last = columns.at(-1);
    if (block.stack && last) last.push(block);
    else columns.push([block]);
  }
  return columns;
}

/** One section as a card: heading, paragraphs, bullet rows, and any links pinned to the bottom. */
function BlockCard({ block, color, grow }: { block: InfoBlock; color: string; grow: boolean }) {
  return (
    <section
      aria-label={block.heading}
      className={`flex min-w-0 flex-col gap-3 rounded-[4px] border border-line bg-panel p-5 ${grow ? 'flex-[1_1_0]' : ''}`}
      style={{ borderTop: `3px solid ${color}` }}
    >
      <h2 className="font-sans text-[19px] font-semibold tracking-normal">{block.heading}</h2>
      {block.body.map((part, i) =>
        typeof part === 'string' ? (
          <p key={i} className="m-0 text-[15px] text-dim">
            {part}
          </p>
        ) : (
          <ul key={i} role="list" className="m-0 flex list-none flex-col p-0">
            {part.map(([lead, text]) => (
              <li
                key={lead}
                className="flex gap-3 border-t border-line py-2.5 text-[15px] text-dim first:border-t-0 first:pt-0 last:pb-0 before:flex-none before:font-mono before:font-bold before:text-amber before:content-['•']"
              >
                <span className="min-w-0">
                  <strong className="font-semibold text-ink">{lead}</strong> {text}
                </span>
              </li>
            ))}
          </ul>
        ),
      )}
      {block.links ? (
        <p className="m-0 mt-auto flex flex-wrap gap-x-5 gap-y-1 border-t border-line pt-3">
          {block.links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              {...(external(l.href) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              className="py-1 text-[14px] font-semibold text-amber underline-offset-2 hover:underline"
            >
              {l.label}
              {external(l.href) ? <span className="sr-only"> (opens in a new tab)</span> : null}
            </a>
          ))}
        </p>
      ) : null}
    </section>
  );
}

/** The panel beside the title: version, the date, who made it, and the other info pages. */
function AtAGlance({ page, dated }: { page: InfoPage; dated: boolean }) {
  return (
    <aside
      aria-label="At a glance"
      className="flex flex-col gap-4 rounded-[4px] border border-line bg-inset p-5"
    >
      <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-[14px]">
        <dt className="label self-center">Version</dt>
        <dd className="m-0 flex items-center">
          <span className="sr-only">
            {SITE.version} {SITE.stage}
          </span>
          <VersionBadge />
        </dd>
        {dated ? (
          <>
            <dt className="label self-center">Updated</dt>
            <dd className="m-0 font-mono">{LEGAL_UPDATED}</dd>
          </>
        ) : null}
        <dt className="label self-center">Made by</dt>
        <dd className="m-0">
          <a
            href={SITE.portfolio}
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-faint underline-offset-2 hover:text-amber hover:decoration-amber"
          >
            {SITE.author}
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </dd>
      </dl>
      <nav aria-label="About this site" className="flex flex-col gap-1 border-t border-line pt-4">
        {INFO_PAGES.map((p) => {
          const here = p.href === page.href;
          return (
            <Link
              key={p.href}
              href={p.href}
              aria-current={here ? 'page' : undefined}
              className={`rounded-[4px] px-3 py-2 text-[14px] font-medium transition-colors max-[820px]:min-h-11 ${
                here ? 'bg-amber text-bg' : 'hover:bg-raised'
              }`}
            >
              {p.title}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}

/** About, Contact, Privacy and Terms: the title beside an at-a-glance panel, then the sections as cards. */
export function InfoArticle({
  page,
  dated = false,
  children,
}: {
  page: InfoPage;
  dated?: boolean;
  /** Shown between the title and the cards, such as the contact form. */
  children?: ReactNode;
}) {
  return (
    <article className="flex flex-col gap-10 py-14">
      <div className="grid gap-8 min-[900px]:grid-cols-[minmax(0,1fr)_300px] min-[900px]:items-center">
        <header className="flex flex-col gap-4">
          <span className="tag self-start" style={{ '--tag': page.tagColor } as CSSProperties}>
            {page.tag}
          </span>
          <h1 className="text-[clamp(36px,5vw,56px)] leading-[1.06]">{page.title}</h1>
          <p className="max-w-[64ch] text-[18px] text-pretty text-dim">{page.intro}</p>
        </header>
        <AtAGlance page={page} dated={dated} />
      </div>
      {children}
      {/*
        A grid of columns. A card marked `stack` sits under the one before it in the same column,
        and the cards in a column share its height equally, so every column ends on one line.
      */}
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(340px,100%),1fr))] gap-2">
        {columnsOf(page.blocks).map((column) => (
          <div key={column[0]!.heading} className="flex min-w-0 flex-col gap-2">
            {column.map((block) => (
              <BlockCard key={block.heading} block={block} color={page.tagColor} grow />
            ))}
          </div>
        ))}
      </div>
    </article>
  );
}
