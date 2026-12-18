/**
 * @file src/components/info/InfoArticle.tsx
 * @author Asifur Rahman
 * @description The shared layout for the About, Contact, Privacy and Terms pages: a framed header
 * (tag, title and intro beside an at-a-glance panel), then the sections as one document with an
 * "On this page" menu beside it. Exports InfoArticle, a server component, and BlockCard, so the
 * Contact page can show its sections as cards beside the form.
 */

import Link from 'next/link';
import type { CSSProperties, ReactNode } from 'react';
import { INFO_PAGES, LEGAL_UPDATED, type InfoBlock, type InfoPage } from '@/content/legal';
import { SITE } from '@/content/site';
import { VersionBadge } from '@/components/layout/VersionBadge';
import { Arrow } from '@/components/v3/Arrow';
// The home page's hero frame and its quiet grid, so the info pages sit inset the same way.
import frame from '@/components/landing/Landing.module.css';
import { OnThisPage } from './OnThisPage';

const external = (href: string) => /^https?:\/\//.test(href);

/** The anchor for a section, from its heading: "Who owns what" becomes "who-owns-what". */
export const blockId = (heading: string) =>
  heading
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

/** A section's paragraphs, bullet rows and links, without the heading. */
function BlockBody({ block }: { block: InfoBlock }) {
  return (
    <>
      {block.body.map((part, i) =>
        typeof part === 'string' ? (
          <p key={i} className="m-0 max-w-[72ch] text-[15px] text-pretty text-dim">
            {part}
          </p>
        ) : (
          <ul key={i} role="list" className="m-0 flex max-w-[80ch] list-none flex-col p-0">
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
        <p className="m-0 flex flex-wrap gap-x-6 gap-y-1">
          {block.links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              {...(external(l.href) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              className="inline-flex items-center gap-1 py-1 text-[14px] font-semibold text-amber-text underline-offset-2 hover:underline"
            >
              {l.label}
              <Arrow />
              {external(l.href) ? <span className="sr-only"> (opens in a new tab)</span> : null}
            </a>
          ))}
        </p>
      ) : null}
    </>
  );
}

/**
 * One section as a card: heading, paragraphs, bullet rows and links. The card is as tall as its
 * content; it never stretches to match a neighbour.
 */
export function BlockCard({ block, color }: { block: InfoBlock; color: string }) {
  return (
    <section
      aria-label={block.heading}
      className="flex min-w-0 flex-col gap-3 rounded-[4px] border border-line bg-panel p-5"
      style={{ borderTop: `3px solid ${color}` }}
    >
      <h2 className="font-sans text-[17px] font-semibold tracking-normal">{block.heading}</h2>
      <BlockBody block={block} />
    </section>
  );
}

/** The panel in the header: version, the date, who made it, and the other info pages. */
function AtAGlance({ page, dated }: { page: InfoPage; dated: boolean }) {
  return (
    <aside
      aria-label="At a glance"
      className="relative flex flex-col gap-4 rounded-[4px] border border-line bg-inset p-5"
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
            className="inline-flex items-center gap-1 underline decoration-faint underline-offset-2 hover:text-amber-text hover:decoration-amber"
          >
            {SITE.author}
            <Arrow />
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

/**
 * The sections as one document: a sticky "On this page" menu on the left from 900px, and every
 * section full width on the right, one under the other with a hairline between them. Nothing
 * sits side by side, so no section can leave a hole beside a taller one.
 */
function Sections({ page }: { page: InfoPage }) {
  const items = page.blocks.map((b) => ({ id: blockId(b.heading), title: b.heading }));
  return (
    <div className="grid items-start gap-6 min-[900px]:grid-cols-[220px_minmax(0,1fr)] min-[900px]:gap-10">
      <div className="sticky top-[calc(var(--header-h)+24px)] rounded-[4px] border border-line px-4 py-5 max-[899px]:hidden">
        <OnThisPage items={items} />
      </div>
      <div
        className="min-w-0 overflow-hidden rounded-[4px] border border-line bg-panel"
        style={{ borderTop: `3px solid ${page.tagColor}` }}
      >
        {page.blocks.map((block, i) => (
          <section
            key={block.heading}
            id={blockId(block.heading)}
            aria-label={block.heading}
            className="flex flex-col gap-3.5 border-t border-line px-[clamp(20px,3.5vw,48px)] py-8 first:border-t-0 max-[759px]:py-6"
          >
            <h2 className="flex items-baseline gap-3 font-sans text-[20px] font-semibold tracking-normal">
              <span aria-hidden="true" className="font-mono text-[12px] font-normal text-faint">
                {String(i + 1).padStart(2, '0')}
              </span>
              {block.heading}
            </h2>
            <BlockBody block={block} />
          </section>
        ))}
      </div>
    </div>
  );
}

/** About, Contact, Privacy and Terms: the framed header, then the sections or the page's own body. */
export function InfoArticle({
  page,
  dated = false,
  children,
}: {
  page: InfoPage;
  dated?: boolean;
  /** Shown under the header in place of the sections document, such as the contact form. */
  children?: ReactNode;
}) {
  return (
    <article className="flex flex-col gap-10 pt-6 pb-16 max-[759px]:gap-8 max-[759px]:pt-4">
      <div
        className={`${frame.frame} grid gap-8 px-[clamp(20px,3.5vw,48px)] py-[clamp(28px,4.5vw,56px)] min-[900px]:grid-cols-[minmax(0,1fr)_300px] min-[900px]:items-center min-[900px]:gap-12`}
      >
        <div aria-hidden="true" className={frame.grid} />
        <header className="relative flex min-w-0 flex-col gap-4">
          <span className="tag self-start" style={{ '--tag': page.tagColor } as CSSProperties}>
            {page.tag}
          </span>
          <h1 className="text-[clamp(36px,5vw,56px)] leading-[1.06]">{page.title}</h1>
          <p className="max-w-[64ch] text-[18px] text-pretty text-dim">{page.intro}</p>
        </header>
        <AtAGlance page={page} dated={dated} />
      </div>
      {children ?? <Sections page={page} />}
    </article>
  );
}
