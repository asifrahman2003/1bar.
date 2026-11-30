'use client';

import { useCallback, useRef, useSyncExternalStore, type ReactNode } from 'react';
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
  // Skim mode fades plain body text (styles under "notes skim" in globals.css).
  const skim = useSkim();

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

  const prev = (index + total - 1) % total;
  const next = (index + 1) % total;
  const prevTitle = notes[prev]?.title ?? '';
  const nextTitle = notes[next]?.title ?? '';

  return (
    <div className="flex flex-wrap items-start gap-12 pt-12 pb-24">
      <nav aria-label="Notes" className="flex min-w-0 flex-[1_1_230px] flex-col gap-5">
        {NOTE_GROUPS.map((g) => (
          <div key={g.id} className="flex flex-col gap-0.5">
            <p
              id={`notes-group-${g.id}`}
              className="tag mb-1.5 self-start"
              style={{ background: g.color }}
            >
              {g.title}
            </p>
            <ul
              role="list"
              aria-labelledby={`notes-group-${g.id}`}
              className="flex flex-col gap-0.5"
            >
              {notes.map((n, i) =>
                n.group === g.id ? (
                  <li key={n.id}>
                    <button
                      type="button"
                      aria-pressed={i === index}
                      onClick={() => go(i)}
                      className="w-full rounded-[4px] px-3 py-2 text-left text-[15px] transition-colors hover:bg-raised aria-pressed:bg-amber aria-pressed:font-semibold aria-pressed:text-bg min-h-10 max-[820px]:min-h-11"
                    >
                      {n.title}
                    </button>
                  </li>
                ) : null,
              )}
            </ul>
          </div>
        ))}
      </nav>

      <article
        ref={noteRef}
        id="note"
        data-hash-landing
        data-skim={skim}
        className="flex min-w-0 flex-[999_1_560px] flex-col gap-9"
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
