/**
 * @file src/components/notes/NotesHome.tsx
 * @author Asifur Rahman
 * @description The Notes home (/notes): the shelves and every note A to Z on the left, the chosen
 * shelf as a table in the middle, and "Continue reading", the suggested order and the kinds of
 * note on the right.
 * Exports `NotesHome`, `KindTag`, `ProgressBar`, `noteHref` and the `NoteSummary` type.
 *
 * Old links to a note were `/notes#<id>`; the hash never reaches the server, so this page sends
 * them on to `/notes/<id>` after it loads. `?shelf=<id>` opens a shelf.
 */

'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useQueryParam } from '@/hooks/useQuery';
import { useEffect, useMemo, useRef } from 'react';
import {
  NOTE_KINDS,
  SHELF_KIND_LINE,
  SHELVES,
  SUGGESTED_ORDER,
  shelfOf,
  type NoteKind,
  type ShelfKind,
} from '@/content/notesShelves';
import { useNotesProgress } from '@/store/notesProgress';
import { Columns, Lcd, Panel, cx } from '@/components/v3';
import { PageHeader } from '@/components/shell/PageHeader';

/** What the home shows about each note. Built on the server from the notes themselves. */
export interface NoteSummary {
  slug: string;
  title: string;
  /** One line, under 70 characters. */
  summary: string;
  sections: number;
  keys: number;
}

/** The address of a note's own page. */
export const noteHref = (slug: string) => `/notes/${slug}`;

const KIND_COLOR = Object.fromEntries(NOTE_KINDS.map((k) => [k.kind, k.color])) as Record<
  NoteKind,
  string
>;
const GROUP_LABEL: Record<ShelfKind, [string, string]> = {
  Path: ['Path', 'in order'],
  Guide: ['Guides', 'by topic'],
  Reference: ['Reference', 'look it up'],
};
/**
 * # · Note · Kind · Sections · Keys. The fixed columns are only as wide as their contents (the
 * widest kind tag is "Reference"), so the Note column keeps the room for its summary. Read and
 * Next sit beside the title instead of in a column of their own, which was empty on most rows.
 * When the table is narrow (three columns from 1180px to about 1400px), Sections and Keys go,
 * so the titles are not squeezed to a word per line. On phones only # and Note stay.
 */
const COLS =
  'grid-cols-[24px_minmax(0,1fr)_80px] @[560px]:grid-cols-[24px_minmax(0,1fr)_80px_64px_40px] max-[759px]:!grid-cols-[24px_minmax(0,1fr)]';
const WIDE_ONLY = 'hidden @[560px]:block max-[759px]:!hidden';

export function KindTag({ kind }: { kind: NoteKind }) {
  return (
    <span
      className="inline-block rounded-[3px] border border-line-strong px-1.5 text-[11.5px] leading-5 font-medium whitespace-nowrap"
      style={{ color: KIND_COLOR[kind] }}
    >
      {kind}
    </span>
  );
}

/** One segment per note on a path: read ones amber, the current one outlined in amber. */
export function ProgressBar({
  done,
  total,
  current,
}: {
  done: (i: number) => boolean;
  total: number;
  current?: number;
}) {
  return (
    <span aria-hidden="true" className="flex gap-0.5">
      {Array.from({ length: total }, (_, i) => (
        <span
          key={i}
          className={cx(
            'h-[3px] flex-1 rounded-[1px]',
            i === current ? 'bg-amber' : done(i) ? 'bg-amber-line' : 'bg-raised',
          )}
        />
      ))}
    </span>
  );
}

export function NotesHome({ notes }: { notes: Readonly<Record<string, NoteSummary>> }) {
  const router = useRouter();
  const read = useNotesProgress((s) => s.read);
  const hydrate = useNotesProgress((s) => s.hydrate);
  const asked = useQueryParam('shelf');
  const headRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    hydrate();
    // An old `/notes#<id>` link: open that note's own page.
    const hash = decodeURIComponent(window.location.hash.slice(1));
    if (hash && notes[hash]) router.replace(noteHref(hash));
  }, [hydrate, notes, router]);

  const shelf = SHELVES.find((s) => s.id === asked) ?? SHELVES[0]!;
  const titleOf = (slug: string) => notes[slug]?.title ?? slug;

  const path = SHELVES.find((s) => s.kind === 'Path')!;
  const pathRead = (i: number) => read.includes(path.notes[i]?.slug ?? '');
  const nextIndex = path.notes.findIndex((n) => !read.includes(n.slug));
  const nextInPath = path.notes[nextIndex];

  const list = shelf.notes.map((n) => ({
    ...n,
    ...(notes[n.slug] ?? { title: n.slug, summary: '', sections: 0, keys: 0 }),
  }));
  const firstUnread = shelf.kind === 'Path' ? list.find((n) => !read.includes(n.slug)) : undefined;
  const cta = firstUnread ?? list[0];
  const sections = list.reduce((a, n) => a + n.sections, 0);
  const keys = list.reduce((a, n) => a + n.keys, 0);

  // Every note on a shelf, A to Z by title, grouped under its first letter.
  const byLetter = useMemo(() => {
    const groups = new Map<string, string[]>();
    const slugs = SHELVES.flatMap((s) => s.notes.map((n) => n.slug));
    for (const slug of [...new Set(slugs)].sort((a, b) =>
      (notes[a]?.title ?? a).localeCompare(notes[b]?.title ?? b),
    )) {
      const letter = (notes[slug]?.title ?? slug).charAt(0).toUpperCase();
      groups.set(letter, [...(groups.get(letter) ?? []), slug]);
    }
    return [...groups];
  }, [notes]);

  const pick = (id: string) => {
    // The shelf lives in the URL, so it survives Back from a note and can be linked to.
    // Next keeps its search params (and so useQueryParam) in step with history.replaceState.
    const url = id === SHELVES[0]!.id ? '/notes' : `/notes?shelf=${id}`;
    // Pass null: Next treats a state object of its own as internal and skips the sync.
    window.history.replaceState(null, '', url);
    // On phones the shelf list sits above the table: bring the chosen shelf into view.
    if (window.matchMedia('(max-width: 759px)').matches) {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      headRef.current?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    }
  };

  const kinds = (
    <Panel title="Kinds of note">
      <dl className="-mt-1 flex flex-col gap-1.5">
        {NOTE_KINDS.map((k) => (
          <div key={k.kind} className="flex items-center gap-2.5 text-[13px]">
            <dt className="w-[76px] flex-none">
              <KindTag kind={k.kind} />
            </dt>
            <dd className="text-dim">{k.meaning}</dd>
          </div>
        ))}
      </dl>
    </Panel>
  );

  const browser = (
    <>
      <Panel title="Shelves" padded={false} className="flex-none" scroll={false}>
        <ul>
          {SHELVES.map((s, i) => {
            // A group label above the first shelf of each kind.
            const head = s.kind !== SHELVES[i - 1]?.kind;
            const on = s.id === shelf.id;
            const done = s.notes.filter((x) => read.includes(x.slug)).length;
            return (
              <li key={s.id}>
                {head && (
                  <div className="v3-label flex justify-between px-3.5 pt-3 pb-1">
                    <span>{GROUP_LABEL[s.kind][0]}</span>
                    <span className="font-normal tracking-normal normal-case">
                      {GROUP_LABEL[s.kind][1]}
                    </span>
                  </div>
                )}
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => pick(s.id)}
                  className={cx(
                    'relative flex w-full flex-col gap-1.5 border-t border-line px-3.5 py-2 text-left',
                    on ? 'bg-inset' : 'hover:bg-inset/50',
                  )}
                >
                  {on && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-y-1.5 left-0 w-0.5 bg-amber"
                    />
                  )}
                  <span className="flex w-full items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className="size-2 flex-none rounded-[2px]"
                      style={{ background: s.color }}
                    />
                    <span
                      className={cx(
                        'flex-1 text-[14px]',
                        on ? 'font-semibold text-ink' : 'font-medium text-dim',
                      )}
                    >
                      {s.title}
                    </span>
                    <span className="font-mono text-[11.5px] text-faint">
                      {s.notes.length}
                      <span className="sr-only"> notes</span>
                    </span>
                  </span>
                  {s.kind === 'Path' && (
                    <span className="flex w-full items-center gap-2 pl-[18px]">
                      <span className="flex-1">
                        <ProgressBar
                          done={(i) => read.includes(s.notes[i]?.slug ?? '')}
                          total={s.notes.length}
                        />
                      </span>
                      <span className="font-mono text-[11px] text-faint">
                        {done} / {s.notes.length} read
                      </span>
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </Panel>
      {/*
        Every note on one list, like a browser's A to Z: it takes the rest of the column and
        scrolls, so the column has no empty space under the shelves. Under 1180px the page
        scrolls instead, and a list this long would only push the table down, so it is hidden.
      */}
      <Panel title="All notes" meta="A to Z" padded={false} grow className="max-[1179px]:hidden">
        <nav aria-label="All notes, A to Z">
          {byLetter.map(([letter, slugs]) => (
            <div key={letter}>
              <div
                aria-hidden="true"
                className="v3-label sticky top-0 z-1 border-b border-line bg-panel px-3.5 pt-2 pb-1"
              >
                {letter}
              </div>
              <ul className="py-0.5">
                {slugs.map((slug) => {
                  const s = shelfOf(slug)?.shelf;
                  const done = read.includes(slug);
                  return (
                    <li key={slug}>
                      <Link
                        href={noteHref(slug)}
                        className="flex items-center gap-2.5 px-3.5 py-1.5 text-[13px] text-dim hover:bg-inset/50 hover:text-ink"
                      >
                        <span
                          aria-hidden="true"
                          className="size-1.5 flex-none rounded-[2px]"
                          style={{ background: s?.color ?? 'var(--color-faint)' }}
                        />
                        <span className="min-w-0 flex-1 leading-snug">{titleOf(slug)}</span>
                        {done && (
                          <span className="font-mono text-[11px] text-green">
                            <span aria-hidden="true">✓</span>
                            <span className="sr-only"> (read)</span>
                          </span>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
      </Panel>
    </>
  );

  const guide = (
    <>
      {nextInPath && (
        <Panel
          title="Continue reading"
          color="var(--color-amber)"
          scroll={false}
          className="flex-none"
        >
          <Link
            href={noteHref(nextInPath.slug)}
            className="-my-0.5 flex flex-col gap-1.5 rounded bg-inset px-3 py-2.5 hover:bg-raised"
          >
            <span className="text-[11.5px] text-faint">
              {path.title} · step {nextIndex + 1} of {path.notes.length}
            </span>
            <span className="text-[15px] font-semibold text-ink">{titleOf(nextInPath.slug)}</span>
            <ProgressBar done={pathRead} total={path.notes.length} current={nextIndex} />
          </Link>
        </Panel>
      )}
      <Panel title="Suggested order" scroll={false} className="flex-none">
        <ol className="-mt-2">
          {SUGGESTED_ORDER.map((o, i) => {
            const s = SHELVES.find((x) => x.id === o.shelf);
            return (
              <li
                key={o.shelf}
                className="flex gap-2.5 border-t border-line py-2 text-[13.5px] first:border-t-0"
              >
                <span className="pt-0.5 font-mono text-[11px] text-faint">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <button
                  type="button"
                  onClick={() => pick(o.shelf)}
                  className="flex flex-col text-left"
                >
                  <b className="font-semibold text-ink hover:underline">{s?.title}</b>
                  <span className="text-[12.5px] text-faint">{o.why}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </Panel>
      {/* The legend for the table's Kind column. On a short screen it is the one that scrolls. */}
      {kinds}
    </>
  );

  return (
    <>
      <PageHeader />
      <Columns browser={browser} guide={guide}>
        <div
          ref={headRef}
          className="flex flex-none scroll-mt-[calc(var(--header-h,0px)+8px)] flex-wrap items-end gap-x-7 gap-y-3.5 rounded border border-line bg-panel px-[18px] py-4"
        >
          <div className="flex min-w-0 flex-[1_1_380px] flex-col gap-1.5">
            <span className="v3-label flex items-center gap-2">
              <span
                aria-hidden="true"
                className="size-2 rounded-[2px]"
                style={{ background: shelf.color }}
              />
              {SHELF_KIND_LINE[shelf.kind]}
            </span>
            <h2 className="text-[24px] font-semibold tracking-[-0.02em] text-balance">
              {shelf.title}
            </h2>
            <p className="max-w-[66ch] text-[14.5px] leading-normal text-dim">
              {shelf.description}
            </p>
          </div>
          <div className="flex gap-1">
            <Lcd label="Notes" value={list.length} />
            <Lcd label="Sections" value={sections} />
            <Lcd label="Keys" value={keys} />
          </div>
          {cta && (
            <Link
              href={noteHref(cta.slug)}
              className="flex min-h-9 max-w-full items-center rounded bg-amber px-3.5 py-1.5 text-[13.5px] font-semibold text-on-amber hover:brightness-105 max-[819px]:min-h-11"
            >
              {firstUnread ? `Continue: ${cta.title}` : `Open ${cta.title.split(':')[0]}`}
            </Link>
          )}
        </div>

        <section
          aria-label={`Notes in ${shelf.title}`}
          className="@container flex min-h-0 flex-1 flex-col overflow-hidden rounded border border-line bg-panel"
        >
          <div
            aria-hidden="true"
            className={cx(
              'grid h-[30px] flex-none items-center gap-3 border-b border-line bg-head px-4 text-[10.5px] font-semibold tracking-[0.08em] text-faint uppercase max-[759px]:hidden',
              COLS,
            )}
          >
            <span>#</span>
            <span>Note</span>
            <span>Kind</span>
            <span className={cx('text-right', WIDE_ONLY)}>Sections</span>
            <span className={cx('text-right', WIDE_ONLY)}>Keys</span>
          </div>
          <ol className="v3-scroll min-h-0">
            {list.map((n, i) => {
              const isRead = read.includes(n.slug);
              const isNext = shelf.kind === 'Path' && n === firstUnread;
              return (
                <li key={n.slug} className="border-t border-line first:border-t-0">
                  <Link
                    href={noteHref(n.slug)}
                    className={cx(
                      'grid items-center gap-3 px-4 py-2.5 hover:bg-white/[0.025]',
                      COLS,
                    )}
                  >
                    <span className="font-mono text-[12px] text-faint">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className="flex min-w-0 flex-col gap-0.5">
                      <span className="flex flex-wrap items-baseline gap-x-2">
                        <span className="text-[14px] font-semibold text-ink">{n.title}</span>
                        {(isRead || isNext) && (
                          <span
                            className={cx(
                              'font-mono text-[11.5px]',
                              isRead ? 'text-green' : 'text-amber-text',
                            )}
                          >
                            {isRead ? '✓ Read' : 'Next'}
                          </span>
                        )}
                      </span>
                      {/* Wraps to a second line rather than cutting the summary off. */}
                      <span className="line-clamp-2 text-[12.5px] text-faint">{n.summary}</span>
                    </span>
                    <span className="max-[759px]:hidden">
                      <KindTag kind={n.kind} />
                    </span>
                    <span className={cx('text-right font-mono text-[12px] text-dim', WIDE_ONLY)}>
                      {n.sections}
                      <span className="sr-only"> sections</span>
                    </span>
                    <span className={cx('text-right font-mono text-[12px] text-dim', WIDE_ONLY)}>
                      {n.keys || '–'}
                      <span className="sr-only"> keys</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ol>
        </section>
      </Columns>
    </>
  );
}
