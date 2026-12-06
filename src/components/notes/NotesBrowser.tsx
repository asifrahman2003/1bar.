/**
 * @file src/components/notes/NotesBrowser.tsx
 * @author Asifur Rahman
 * @description The My notes browser: the grouped, folding list of notes beside the selected note,
 * with Prev and Next. Exports `NotesBrowser`, a client component.
 *
 * The selected note lives in the URL hash so notes can be linked to. The note bodies are rendered
 * on the server and passed in, so this file only picks which one to show. From 880px the list is a
 * sticky side column that rides the page scroll; see the effect in the component.
 */

'use client';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import { NOTE_GROUPS, type NoteListItem } from '@/content/notes/meta';
import { useSkim } from './skim';

interface NotesBrowserProps {
  notes: readonly NoteListItem[];
  /** The rendered note bodies, in the same order as `notes`. Rendered on the server. */
  bodies: readonly ReactNode[];
}

// The selected note lives in the URL hash (/notes#bassline), so a note can be linked to,
// for example from a citation. Changing it with replaceState does not fire `hashchange`,
// so `select` dispatches the event itself.
function subscribeHash(onChange: () => void) {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
}
const readHash = () => decodeURIComponent(window.location.hash.slice(1));
const serverHash = () => '';

function setHash(id: string) {
  window.history.replaceState(window.history.state, '', `#${id}`);
  window.dispatchEvent(new HashChangeEvent('hashchange'));
}

/** Side list of notes in their groups, the selected note, and Prev / Next. */
export function NotesBrowser({ notes, bodies }: NotesBrowserProps) {
  const hash = useSyncExternalStore(subscribeHash, readHash, serverHash);
  const found = notes.findIndex((n) => n.id === hash);
  const index = found === -1 ? 0 : found;
  const total = notes.length;
  const noteRef = useRef<HTMLElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const spacerRef = useRef<HTMLDivElement>(null);
  // Skim mode fades plain body text (styles under "notes skim" in globals.css).
  const skim = useSkim();

  // The groups fold, so the list is short enough to stay put under the header. The open
  // note's group is always open; opening a note in another group folds the rest again.
  // You can open more groups by hand.
  const currentGroup = notes[index]?.group;
  const [openGroups, setOpenGroups] = useState<ReadonlySet<string>>(
    () => new Set(currentGroup ? [currentGroup] : []),
  );
  const [lastGroup, setLastGroup] = useState(currentGroup);
  if (currentGroup !== lastGroup) {
    setLastGroup(currentGroup);
    setOpenGroups(new Set(currentGroup ? [currentGroup] : []));
  }
  const toggleGroup = (id: string) =>
    setOpenGroups((open) => {
      const next = new Set(open);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const go = useCallback(
    (i: number) => {
      const target = notes[i];
      if (!target) return;
      setHash(target.id);
      // Like the prototype: only scroll when the top of the note is out of comfortable view.
      requestAnimationFrame(() => {
        const el = noteRef.current;
        if (!el) return;
        const top = el.getBoundingClientRect().top;
        if (top < 0 || top > window.innerHeight * 0.5) {
          const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
          el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
        }
      });
    },
    [notes],
  );

  // From 880px the list is a sticky side column with no scrollbar of its own. When all of it
  // fits under the header, plain CSS holds it there. When it is taller than the window it rides
  // the page scroll: going down carries it up until its last note shows, then it holds; going
  // up carries it back until its top is under the header.
  //
  // The browser does all the moving. The list sits in normal flow below a spacer, so it scrolls
  // with the page, and a sticky edge stops it: `top` while you scroll down, `bottom` while you
  // scroll up. This effect only steps in when the direction turns, to set the spacer so the
  // list stays where it is on screen and to swap the edge. Nothing is written per frame.
  useEffect(() => {
    const nav = navRef.current;
    const spacer = spacerRef.current;
    const column = nav?.parentElement;
    if (!nav || !spacer || !column) return;
    const side = window.matchMedia('(min-width: 880px)');
    const MARGIN = 16;
    let lastY = window.scrollY;
    let lastTop = nav.getBoundingClientRect().top;
    let down = true;
    let frame = 0;

    const update = (force: boolean) => {
      frame = 0;
      const y = window.scrollY;
      const header =
        parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 0;
      // The exact height: offsetHeight rounds, and the list is rarely a whole number of pixels.
      const height = nav.getBoundingClientRect().height;
      const highest = header + MARGIN; // Top of the list just under the header.
      const lowest = window.innerHeight - height - MARGIN; // Bottom of the list just in view.
      if (!side.matches || lowest >= highest) {
        // Stacked above the note, or short enough to fit: leave it to the stylesheet.
        spacer.style.height = '';
        nav.style.top = '';
        nav.style.bottom = '';
      } else {
        const delta = y - lastY;
        const turned = delta !== 0 && delta > 0 !== down;
        if (turned || force) {
          if (delta !== 0) down = delta > 0;
          const col = column.getBoundingClientRect();
          // Where the list should be now, had it ridden this scroll step between its limits.
          const wanted = Math.min(highest, Math.max(lowest, lastTop - delta));
          const room = Math.max(0, col.height - height);
          spacer.style.height = `${Math.max(0, Math.min(room, wanted - col.top))}px`;
          nav.style.top = down ? `${lowest}px` : 'auto';
          nav.style.bottom = down ? 'auto' : `${window.innerHeight - highest - height}px`;
        }
      }
      lastY = y;
      lastTop = nav.getBoundingClientRect().top;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(() => update(false));
    };
    const onResize = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => update(true));
    };
    update(true);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    side.addEventListener('change', onResize);
    // The header, the list and the note can all change height (fonts, a wrapped title, a
    // different note), which moves the limits.
    const sizes = new ResizeObserver(onResize);
    sizes.observe(nav);
    sizes.observe(column);
    const header = document.querySelector('header');
    if (header) sizes.observe(header);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      side.removeEventListener('change', onResize);
      sizes.disconnect();
    };
  }, []);

  const prev = (index + total - 1) % total;
  const next = (index + 1) % total;
  const prevTitle = notes[prev]?.title ?? '';
  const nextTitle = notes[next]?.title ?? '';

  return (
    <div className="grid items-start gap-12 pt-12 pb-24 min-[880px]:grid-cols-[240px_minmax(0,1fr)]">
      {/*
        From 880px the list is a side column that follows the note as it scrolls (see the effect
        above; the offset is the real header height from SiteHeader). Below that it sits above
        the note. The column is as tall as the note, so the list has room to travel in it.
      */}
      <div className="min-w-0 min-[880px]:self-stretch">
        <div ref={spacerRef} aria-hidden="true" />
        <nav
          ref={navRef}
          aria-label="Notes"
          className="flex min-w-0 flex-col gap-2 min-[880px]:sticky min-[880px]:top-[calc(var(--header-h,0px)+16px)] min-[880px]:gap-1.5"
        >
          {NOTE_GROUPS.map((g) => {
            const items = notes.flatMap((n, i) => (n.group === g.id ? [{ n, i }] : []));
            const open = openGroups.has(g.id);
            const here = g.id === currentGroup;
            return (
              <div key={g.id} className="flex flex-col gap-0.5">
                <button
                  type="button"
                  id={`notes-group-${g.id}`}
                  aria-expanded={open}
                  aria-controls={`notes-list-${g.id}`}
                  onClick={() => toggleGroup(g.id)}
                  className="group/head flex min-h-11 items-center gap-2 self-stretch rounded-[4px] pr-2 text-left transition-colors hover:bg-raised min-[880px]:min-h-8"
                >
                  <span className="tag" style={{ background: g.color }}>
                    {g.title}
                  </span>
                  <span className="font-mono text-[12px] text-dim">
                    {items.length}
                    {!open && here ? (
                      <span className="sr-only"> notes, the open note is here</span>
                    ) : null}
                  </span>
                  {!open && here ? (
                    <span aria-hidden="true" className="size-1.5 rounded-full bg-amber" />
                  ) : null}
                  <svg
                    aria-hidden="true"
                    width="10"
                    height="10"
                    viewBox="0 0 10 10"
                    className={`ml-auto text-dim transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
                  >
                    <path d="M2 3.5l3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.5" />
                  </svg>
                </button>
                <ul
                  role="list"
                  id={`notes-list-${g.id}`}
                  hidden={!open}
                  aria-labelledby={`notes-group-${g.id}`}
                  className="flex flex-col gap-0.5 min-[880px]:gap-0"
                >
                  {items.map(({ n, i }) => (
                    <li key={n.id}>
                      <button
                        type="button"
                        aria-pressed={i === index}
                        onClick={() => go(i)}
                        className="min-h-11 w-full rounded-[4px] px-3 py-2 text-left text-[15px] transition-colors hover:bg-raised aria-pressed:bg-amber aria-pressed:font-semibold aria-pressed:text-bg min-[880px]:min-h-8 min-[880px]:py-1 min-[880px]:text-[14px]"
                      >
                        {n.title}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </nav>
      </div>

      <article
        ref={noteRef}
        id="note"
        data-hash-landing
        data-skim={skim}
        className="flex min-w-0 flex-col gap-9"
      >
        {bodies[index]}

        <div className="flex flex-wrap justify-between gap-3 border-t border-line pt-5">
          <button
            type="button"
            onClick={() => go(prev)}
            aria-label={`Previous note: ${prevTitle}`}
            className="min-h-11 max-w-full rounded-[4px] border border-faint px-4 py-2 text-left text-[14px] font-semibold transition-[background-color,transform] hover:bg-raised active:scale-[0.97]"
          >
            <span aria-hidden="true">‹ </span>
            {prevTitle}
          </button>
          <button
            type="button"
            onClick={() => go(next)}
            aria-label={`Next note: ${nextTitle}`}
            className="min-h-11 max-w-full rounded-[4px] bg-amber px-4 py-2 text-right text-[14px] font-semibold text-bg transition-[filter,transform] hover:brightness-105 active:scale-[0.97]"
          >
            {nextTitle}
            <span aria-hidden="true"> ›</span>
          </button>
        </div>
      </article>
    </div>
  );
}
