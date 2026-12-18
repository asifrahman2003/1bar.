/**
 * @file src/components/notes/NoteLayout.tsx
 * @author Asifur Rahman
 * @description One note on its own page (/notes/<id>), always in the same shape: breadcrumb and
 * kind, title, intro, key idea, the numbered sections, the keys used, the next note and related
 * notes. The shelf outline and "On this page" share the left column, so the note itself gets the
 * rest of the width: a third column left the text about 530px wide at 1440. Exports
 * `NoteLayout`, a client component.
 *
 * The note body is MDX rendered on the server and passed in as children; the section list comes
 * from the same source (see src/content/notes/outline.ts), so the anchors match the headings.
 */

'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { shelfOf } from '@/content/notesShelves';
import type { NoteKey } from '@/content/notes/meta';
import { useNotesProgress } from '@/store/notesProgress';
import { Columns, KeyTable, Panel, cx } from '@/components/v3';
import { PageHeader } from '@/components/shell/PageHeader';
import { KindTag, ProgressBar, noteHref } from './NotesHome';
import { SkimToggle } from './SkimToggle';
import { useSkim } from './skim';
import { Arrow } from '@/components/v3/Arrow';

export interface NoteLink {
  slug: string;
  title: string;
  meta: string;
}

const KEYS_ID = 'keys-used';

/**
 * One content box for the header, the sections and the footer, so their edges line up. Each
 * region pads itself (PAD) and centres this box inside, so the cap is the same content width
 * everywhere. Wide enough for tables and drawings; paragraphs and the intro keep their own measure.
 */
const WIDTH = 'mx-auto w-full max-w-[1080px]';
const PAD = 'px-7 max-[759px]:px-4';

/** Columns for the related cards by how many there are, so the last row is never short. */
const RELATED_COLS: Readonly<Record<number, string>> = {
  1: 'grid-cols-1 @[480px]:grid-cols-2',
  2: 'grid-cols-1 @[480px]:grid-cols-2',
  3: 'grid-cols-1 @[680px]:grid-cols-3',
  4: 'grid-cols-1 @[480px]:grid-cols-2 @[960px]:grid-cols-4',
};

export function NoteLayout({
  slug,
  title,
  intro,
  keyIdea,
  source,
  video,
  sections,
  keys,
  titles,
  related,
  children,
}: {
  slug: string;
  title: string;
  intro: string;
  keyIdea: ReactNode;
  /** Which of my notebooks it comes from. */
  source: string;
  video?: { label: string; url: string };
  sections: readonly { id: string; title: string }[];
  keys: readonly NoteKey[];
  /** Titles of every note by id, for the outline and the next link. */
  titles: Readonly<Record<string, string>>;
  related: readonly NoteLink[];
  /** The rendered note body. */
  children: ReactNode;
}) {
  const where = shelfOf(slug);
  const shelf = where?.shelf;
  const index = where?.index ?? 0;
  const next = shelf?.notes[index + 1];
  const read = useNotesProgress((s) => s.read);
  const hydrate = useNotesProgress((s) => s.hydrate);
  const markRead = useNotesProgress((s) => s.markRead);
  const toggleRead = useNotesProgress((s) => s.toggleRead);
  const skim = useSkim();
  useEffect(hydrate, [hydrate]);

  const all = keys.length
    ? [...sections, { id: KEYS_ID, title: 'Keys used in this note' }]
    : sections;
  const titleOf = (s: string) => titles[s] ?? s;

  // A link straight to a section (/notes/x#section): the heading sits inside the note's own
  // scrolling panel, which the browser's load-time jump does not reach once the page frame has
  // been laid out, so bring it into view after mount.
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    const el = id ? document.getElementById(id) : null;
    if (el && el.closest('#note')) el.scrollIntoView({ block: 'start' });
  }, [slug]);

  // Highlight the section being read in "On this page".
  const [active, setActive] = useState(all[0]?.id);
  useEffect(() => {
    const els = all.map((s) => document.getElementById(s.id)).filter((e): e is HTMLElement => !!e);
    if (!els.length || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => {
        const top = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (top) setActive(top.target.id);
      },
      { rootMargin: '0px 0px -60% 0px' },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
    // The sections only change with the note.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  // Keep the highlighted section in view when "On this page" scrolls inside its panel. Only that
  // panel moves: scrollIntoView would also scroll the page below 1180px, where it is stacked.
  const contentsRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const nav = contentsRef.current;
    const box = nav?.parentElement;
    const link = nav?.querySelector<HTMLElement>('[aria-current="location"]');
    if (!box || !link || box.scrollHeight <= box.clientHeight) return;
    const top = link.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop;
    if (top < box.scrollTop) box.scrollTop = top - 8;
    else if (top + link.offsetHeight > box.scrollTop + box.clientHeight)
      box.scrollTop = top + link.offsetHeight - box.clientHeight + 8;
  }, [active]);

  // The outline is as tall as its list, and "On this page" below it takes the rest of the column.
  // On a short screen the outline gives way first: only its list scrolls, so "All shelves" at its
  // foot stays in sight, and "On this page" keeps enough room to be useful.
  const outline = shelf && (
    <Panel title={shelf.title} color={shelf.color} meta={shelf.kind} padded={false} scroll={false}>
      {shelf.kind === 'Path' && (
        <div className="flex flex-none flex-col gap-1.5 px-3.5 pt-3 pb-2.5">
          <span className="text-[12px] text-faint">
            Path · step {index + 1} of {shelf.notes.length}
          </span>
          <ProgressBar
            done={(i) => read.includes(shelf.notes[i]?.slug ?? '')}
            total={shelf.notes.length}
            current={index}
          />
        </div>
      )}
      <nav aria-label={`Notes in ${shelf.title}`} className="v3-scroll min-h-0 flex-auto">
        <ol className="py-1">
          {shelf.notes.map((n, i) => {
            const on = n.slug === slug;
            const done = read.includes(n.slug);
            return (
              <li key={n.slug}>
                <Link
                  href={noteHref(n.slug)}
                  aria-current={on ? 'page' : undefined}
                  className={cx(
                    'relative flex items-center gap-2.5 px-3.5 py-2',
                    on ? 'bg-inset' : 'hover:bg-inset/50',
                  )}
                >
                  {on && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-y-1.5 left-0 w-0.5 bg-amber"
                    />
                  )}
                  <span
                    aria-hidden="true"
                    className={cx(
                      'grid size-5 flex-none place-items-center rounded-full font-mono text-[10.5px]',
                      on
                        ? 'bg-amber font-bold text-on-amber'
                        : done
                          ? 'bg-amber-tint text-amber-text'
                          : 'border border-line-strong text-faint',
                    )}
                  >
                    {done && !on ? '✓' : i + 1}
                  </span>
                  <span
                    className={cx(
                      'text-[13.5px] leading-tight',
                      on ? 'font-semibold text-ink' : 'text-dim',
                    )}
                  >
                    {titleOf(n.slug)}
                    {done && <span className="sr-only"> (read)</span>}
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
      </nav>
      <Link
        href={`/notes?shelf=${shelf.id}`}
        className="flex flex-none items-center gap-2 border-t border-line px-3.5 py-2.5 text-[13px] text-dim hover:text-ink"
      >
        <Arrow dir="left" />
        <span>All shelves</span>
      </Link>
    </Panel>
  );

  const contents = (
    <Panel title="On this page" grow className="max-[759px]:hidden min-[1180px]:min-h-50">
      <nav ref={contentsRef} aria-label="On this page" className="-my-1 flex flex-col">
        {all.map((s, i) => (
          <a
            key={s.id}
            href={`#${s.id}`}
            aria-current={active === s.id ? 'location' : undefined}
            className={cx(
              'flex gap-2.5 border-l-2 py-1.5 pl-3 text-[13.5px] leading-snug',
              active === s.id
                ? 'border-amber font-semibold text-ink'
                : 'border-line-strong text-dim hover:text-ink',
            )}
          >
            <span className="pt-0.5 font-mono text-[11px] text-faint">
              {String(i + 1).padStart(2, '0')}
            </span>
            {s.title}
          </a>
        ))}
      </nav>
    </Panel>
  );

  return (
    <>
      <PageHeader
        section="Notes"
        title={shelf?.title ?? 'Note'}
        views={[]}
        titleIsHeading={false}
      />
      <Columns
        browser={
          <>
            {outline}
            {contents}
          </>
        }
        browserLast
      >
        <article
          id="note"
          aria-labelledby="note-title"
          data-skim={skim}
          className="v3-scroll flex min-h-0 flex-1 flex-col rounded border border-line bg-panel"
        >
          <header className={cx(PAD, 'border-b border-line pt-6 pb-5')}>
            <div className={cx(WIDTH, 'flex flex-col gap-3')}>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-2 text-[12.5px] text-faint">
                <Link href="/notes" className="hover:text-dim">
                  Notes
                </Link>
                {shelf && (
                  <>
                    <span aria-hidden="true" className="text-line-strong">
                      /
                    </span>
                    <Link href={`/notes?shelf=${shelf.id}`} className="hover:text-dim">
                      {shelf.title}
                    </Link>
                    {shelf.kind === 'Path' && (
                      <>
                        <span aria-hidden="true" className="text-line-strong">
                          /
                        </span>
                        <span>
                          Step {index + 1} of {shelf.notes.length}
                        </span>
                      </>
                    )}
                  </>
                )}
                {where && (
                  <span className="ml-auto">
                    <KindTag kind={where.kind} />
                  </span>
                )}
              </div>
              <h1
                id="note-title"
                className="text-[30px] leading-[1.15] font-semibold tracking-[-0.025em] text-balance max-[759px]:text-[26px]"
              >
                {title}
              </h1>
              <p className="notes-intro max-w-[72ch] text-[16px] leading-relaxed text-dim">
                {intro}
              </p>
              {/* The box spans the content width like the tables below; its text keeps a measure. */}
              <div className="rounded-r border-l-2 border-amber bg-amber-tint px-3.5 py-2.5">
                <span className="mb-0.5 block text-[11px] font-semibold tracking-[0.08em] text-amber-text uppercase">
                  Key idea
                </span>
                <span className="block max-w-[80ch] text-[15px] leading-normal text-ink">
                  {keyIdea}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[12.5px] text-faint">
                <span>Notebook: {source}</span>
                {video && (
                  <a
                    href={video.url}
                    target="_blank"
                    rel="noreferrer"
                    className="font-semibold text-amber-text hover:underline"
                  >
                    {video.label}
                  </a>
                )}
                <span className="ml-auto max-[759px]:ml-0 max-[759px]:w-full">
                  <SkimToggle />
                </span>
              </div>
            </div>
          </header>

          <div className={cx(PAD, 'pt-6 pb-2')}>
            <div className={cx(WIDTH, 'notes-sections flex flex-col gap-3')}>
              <div className="notes-body flex flex-col gap-3">{children}</div>
              {keys.length > 0 && (
                <section aria-labelledby={KEYS_ID} className="flex flex-col gap-3">
                  <h2 id={KEYS_ID} className="notes-h2">
                    Keys used in this note
                  </h2>
                  <KeyTable
                    keys={keys.map(([action, k]) => ({ action, keys: k }))}
                    title={`Keys used in ${title}`}
                  />
                </section>
              )}
            </div>
          </div>

          <div className={cx(PAD, 'pt-5 pb-7')}>
            <div className={cx(WIDTH, 'flex flex-col gap-5')}>
              {next ? (
                <Link
                  href={noteHref(next.slug)}
                  onClick={() => markRead(slug)}
                  className="flex items-center gap-3.5 rounded border border-line-strong bg-inset px-4 py-3.5 hover:border-faint/60"
                >
                  <span className="flex flex-1 flex-col gap-0.5">
                    <span className="text-[12px] text-faint">
                      Next
                      {shelf?.kind === 'Path'
                        ? ` · step ${index + 2} of ${shelf.notes.length}`
                        : ''}
                    </span>
                    <span className="text-[16px] font-semibold text-ink">{titleOf(next.slug)}</span>
                  </span>
                  <Arrow className="text-[20px] text-amber" />
                </Link>
              ) : (
                <button
                  type="button"
                  aria-pressed={read.includes(slug)}
                  onClick={() => toggleRead(slug)}
                  className="min-h-9 self-start rounded border border-line-strong bg-raised px-3 py-1.5 text-[13px] text-ink max-[819px]:min-h-11"
                >
                  {read.includes(slug) ? '✓ Read' : 'Mark as read'}
                </button>
              )}
              {related.length > 0 && (
                <nav aria-labelledby="notes-related" className="@container flex flex-col gap-2">
                  <h2 id="notes-related" className="v3-label">
                    Related notes
                  </h2>
                  {/* Cards as tall as their text, in full rows: never three and one left over. */}
                  <ul className={cx('grid items-start gap-2', RELATED_COLS[related.length])}>
                    {related.map((r) => (
                      <li key={r.slug}>
                        <Link
                          href={noteHref(r.slug)}
                          className="group flex items-start gap-2 rounded border border-line px-3 py-2 hover:border-line-strong hover:bg-inset/50"
                        >
                          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                            <span className="text-[13.5px] font-semibold text-ink">{r.title}</span>
                            <span className="text-[12px] text-faint">{r.meta}</span>
                          </span>
                          <Arrow className="pt-px text-[13px] text-faint" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </nav>
              )}
            </div>
          </div>
        </article>
      </Columns>
    </>
  );
}
