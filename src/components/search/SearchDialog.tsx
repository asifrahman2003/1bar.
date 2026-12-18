/**
 * @file src/components/search/SearchDialog.tsx
 * @author Asifur Rahman
 * @description The site-wide search, as the v3 command palette: a native modal `<dialog>` near
 * the top of the screen with a search field, then compact result rows in groups, each with an icon
 * for its kind. Opened by any SearchTrigger, by Cmd+K or Ctrl+K, or by "/". Exports SearchDialog,
 * which is mounted once in the root layout.
 *
 * The field is a combobox that owns the keyboard: arrows, Home and End move through the results
 * (`aria-activedescendant`), Enter opens one, and pointing at a row selects it. Results are real
 * links, so a middle click or Cmd+click opens a new tab. Before you type, it lists every page.
 */
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
} from 'react';
import { useAnimate } from 'motion/react';
import { SEARCH_COPY as C, SEARCH_PAGE_TEXT, SEARCH_SUGGESTIONS } from '@/content/search';
import { ALL_PAGES, NAV_ITEMS } from '@/content/site';
import {
  highlightParts,
  search,
  type PreparedIndex,
  type Range,
  type SearchDetail,
  type SearchKind,
} from '@/lib/search';
import { useSearch } from '@/store/search';
import { Icon } from '@/components/v3/Icon';
import { loadSearchIndex } from './loadSearchIndex';

const FOCUSABLE = 'a[href]:not([tabindex="-1"]), button:not([disabled]), input';
const LISTBOX_ID = 'search-results';
const optionId = (i: number) => `search-option-${i}`;

/** One row in the list, whether it is a search hit or a page from the starting list. */
interface Option {
  key: string;
  kind: SearchKind;
  href: string;
  title: string;
  titleRanges: readonly Range[];
  /** The grey text on the right: where a hit goes, or a page's one-line description. */
  where: string;
  whereRanges: readonly Range[];
  /** What matched, when the title does not show it. */
  detail: SearchDetail | null;
}

interface OptionGroup {
  id: string;
  label: string;
  options: Option[];
  /** How many matched, when that is more than the ones shown. */
  more: number;
}

/** Before you type: every page, so the dialog also works as a quick way around the site. */
const PAGE_GROUP: OptionGroup = {
  id: 'pages',
  label: C.pages,
  more: 0,
  options: ALL_PAGES.map((p) => ({
    key: `page:${p.href}`,
    kind: 'page',
    href: p.href,
    title: p.label,
    titleRanges: [],
    where: p.description ?? SEARCH_PAGE_TEXT[p.href] ?? '',
    whereRanges: [],
    detail: null,
  })),
};

const close = () => useSearch.getState().setOpen(false);

const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));

/** Icons the v3 set does not have, drawn on the same 24px grid with the same 1.6px line. */
const GLYPHS: Record<'home' | 'page' | 'view' | 'section' | 'pack', ReactNode> = {
  home: (
    <>
      <path d="M4 11l8-7 8 7" />
      <path d="M6 9.5V20h12V9.5" />
    </>
  ),
  page: (
    <>
      <path d="M6 3h9l4 4v14H6z" />
      <path d="M15 3v4h4" />
    </>
  ),
  // A tab on top of a pane: one view of a page.
  view: (
    <>
      <rect x="3" y="8" width="18" height="12" rx="1.5" />
      <path d="M3 9.5V5.5A1.5 1.5 0 0 1 4.5 4H10l1.5 4" />
    </>
  ),
  section: <path d="M5 9h14M5 15h14M10 4L8 20M16 4l-2 16" />,
  pack: (
    <>
      <path d="M3 7.5L12 3l9 4.5v9L12 21l-9-4.5z" />
      <path d="M3 7.5l9 4.5 9-4.5M12 12v9" />
    </>
  ),
};

function Glyph({ name }: { name: keyof typeof GLYPHS }) {
  return (
    <svg
      aria-hidden="true"
      width={15}
      height={15}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {GLYPHS[name]}
    </svg>
  );
}

/** A page shows its own sidebar icon; everything else shows the icon for its kind. */
function KindIcon({ kind, href }: { kind: SearchKind; href: string }) {
  if (kind === 'note') return <Icon name="notes" size={15} />;
  if (kind === 'device') return <Icon name="devices" size={15} />;
  if (kind === 'pack') return <Glyph name="pack" />;
  if (kind === 'section') return <Glyph name={href.includes('?view=') ? 'view' : 'section'} />;
  if (href === '/') return <Glyph name="home" />;
  const page = NAV_ITEMS.find((p) => p.href === href);
  return page ? <Icon name={page.icon} size={15} /> : <Glyph name="page" />;
}

function Marked({ text, ranges }: { text: string; ranges: readonly Range[] }) {
  if (ranges.length === 0) return text;
  return highlightParts(text, ranges).map((part, i) =>
    part.hit ? (
      // The site's highlight without its side padding: a hit is often part of a word
      // ("Sidechain|ing"), and padding there would open a gap in the middle of the word.
      <mark key={i} className="hl px-0 py-0">
        {part.text}
      </mark>
    ) : (
      part.text
    ),
  );
}

function OptionRow({
  option,
  index,
  active,
  onPoint,
  onGo,
}: {
  option: Option;
  index: number;
  active: boolean;
  onPoint: (i: number) => void;
  onGo: (e: ReactMouseEvent<HTMLAnchorElement>, href: string) => void;
}) {
  const { detail } = option;
  const label = detail ? C.from[detail.from] : '';
  const where = option.where ? <Marked text={option.where} ranges={option.whereRanges} /> : null;
  return (
    <Link
      id={optionId(index)}
      role="option"
      aria-selected={active}
      // The field keeps the focus; arrows move through the options, not Tab.
      tabIndex={-1}
      href={option.href}
      onClick={(e) => onGo(e, option.href)}
      onPointerMove={() => onPoint(index)}
      className="group flex scroll-my-1 items-center gap-3 px-3.5 py-2 aria-selected:bg-inset max-[820px]:min-h-11"
    >
      <span className="flex-none text-faint group-aria-selected:text-amber">
        <KindIcon kind={option.kind} href={option.href} />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-[14px] leading-snug text-ink">
          <Marked text={option.title} ranges={option.titleRanges} />
        </span>
        {/* On a phone the "where" sits under the title; from 640px it is on the right. */}
        {where ? (
          <span className="text-[12px] leading-snug text-faint min-[640px]:hidden">{where}</span>
        ) : null}
        {detail ? (
          <span className="line-clamp-1 text-[12px] leading-snug text-dim">
            {label ? <span className="text-ink">{label}: </span> : null}
            <Marked text={detail.text} ranges={detail.ranges} />
          </span>
        ) : null}
      </span>
      {where ? (
        <span className="max-w-[45%] min-w-0 shrink truncate text-right text-[12px] leading-snug text-faint max-[639px]:hidden">
          {where}
        </span>
      ) : null}
    </Link>
  );
}

/** The dialog and its contents. Mounted only while the search is open, so its state starts fresh. */
function SearchPanel() {
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const [index, setIndex] = useState<PreparedIndex | null>(null);
  const [failed, setFailed] = useState(false);
  const [dialogRef, animate] = useAnimate<HTMLDialogElement>();
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  /** Set when the keyboard moved the highlight, so only then is it scrolled into view. */
  const byKeyboard = useRef(false);

  // Open as a modal before the first paint, remembering what had the focus so it gets it back.
  // The opener is read first: showModal() moves the focus into the dialog.
  useLayoutEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    if (!d.open) d.showModal();
    inputRef.current?.focus({ preventScroll: true });
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      void animate(
        d,
        { opacity: [0, 1], y: [-6, 0] },
        { duration: 0.16, ease: [0.2, 0.7, 0.2, 1] },
      );
    }
    return () => {
      if (d.open) d.close();
      if (opener?.isConnected) opener.focus({ preventScroll: true });
    };
    // dialogRef is useAnimate's scope: one stable object, so this runs once.
  }, [animate, dialogRef]);

  useEffect(() => {
    let alive = true;
    loadSearchIndex().then(
      (loaded) => alive && setIndex(loaded),
      () => alive && setFailed(true),
    );
    return () => {
      alive = false;
    };
  }, []);

  // While open: keep the page behind from scrolling, keep Tab inside (a modal dialog would let it
  // out to the browser's own controls), close on Escape, and keep the palette inside the part of
  // the screen the on-screen keyboard leaves free.
  useEffect(() => {
    const { body, documentElement: root } = document;
    const before = { overflow: body.style.overflow, paddingRight: body.style.paddingRight };
    // Hiding the scrollbar would widen the page; pad by its width so nothing behind moves.
    const scrollbar = window.innerWidth - root.clientWidth;
    body.style.overflow = 'hidden';
    if (scrollbar > 0) body.style.paddingRight = `${scrollbar}px`;

    const view = window.visualViewport;
    const fit = () => {
      if (view) dialogRef.current?.style.setProperty('--search-h', `${view.height}px`);
    };
    fit();
    view?.addEventListener('resize', fit);

    // On the document, so the keys still work after a click on the dialog's background has
    // left the focus on nothing.
    const onKey = (e: KeyboardEvent) => {
      const d = dialogRef.current;
      if (e.key === 'Escape') {
        e.preventDefault();
        close();
        return;
      }
      if (e.key !== 'Tab' || !d) return;
      const items = Array.from(d.querySelectorAll<HTMLElement>(FOCUSABLE));
      const first = items[0];
      const last = items[items.length - 1];
      if (!first || !last) return;
      const inside = d.contains(document.activeElement);
      if (e.shiftKey && (document.activeElement === first || !inside)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (document.activeElement === last || !inside)) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      view?.removeEventListener('resize', fit);
      body.style.overflow = before.overflow;
      body.style.paddingRight = before.paddingRight;
    };
  }, [dialogRef]);

  const results = useMemo(() => (index ? search(index, query) : null), [index, query]);
  const typed = query.trim().length > 0;

  const groups: OptionGroup[] = useMemo(() => {
    if (!typed) return [PAGE_GROUP];
    if (!results) return [];
    return results.groups.map((g) => ({
      id: g.id,
      label: g.label,
      more: g.total - g.hits.length,
      options: g.hits.map((h) => ({
        key: h.entry.id,
        kind: h.entry.kind,
        href: h.entry.href,
        title: h.entry.title,
        titleRanges: h.title,
        where: h.entry.where,
        whereRanges: h.where,
        detail: h.detail,
      })),
    }));
  }, [typed, results]);
  const count = groups.reduce((n, g) => n + g.options.length, 0);
  const current = Math.min(active, Math.max(0, count - 1));

  useEffect(() => {
    if (!byKeyboard.current) return;
    byKeyboard.current = false;
    document.getElementById(optionId(current))?.scrollIntoView({ block: 'nearest' });
  }, [current]);

  const change = (value: string) => {
    setQuery(value);
    setActive(0);
    scrollRef.current?.scrollTo({ top: 0 });
  };

  const move = (to: number) => {
    if (count === 0) return;
    byKeyboard.current = true;
    setActive((to + count) % count);
  };

  const onInputKey = (e: ReactKeyboardEvent<HTMLInputElement>) => {
    // Leave the keys alone while an input method is composing a character.
    if (e.nativeEvent.isComposing) return;
    if (e.key === 'ArrowDown') move(current + 1);
    else if (e.key === 'ArrowUp') move(current - 1);
    else if (e.key === 'Home' && count > 0) move(0);
    else if (e.key === 'End' && count > 0) move(count - 1);
    else if (e.key === 'Enter') document.getElementById(optionId(current))?.click();
    else return;
    e.preventDefault();
  };

  const go = (e: ReactMouseEvent<HTMLAnchorElement>, href: string) => {
    // Cmd, Ctrl or Shift+click opens a new tab or window; the search stays open here.
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const url = new URL(href, window.location.href);
    if (url.pathname === window.location.pathname && url.hash) {
      // A result on the page you are on. The router changes the address without a `hashchange`
      // event, which Notes listens for to switch note, so change it here and send the event.
      // ScrollReset has already seen this click and lands the page on the target.
      e.preventDefault();
      if (url.hash !== window.location.hash) window.history.pushState(null, '', url.hash);
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    }
    close();
  };

  // A click on the dimmed page around the palette lands on the <dialog> itself, outside its box.
  const onDialogClick = (e: ReactMouseEvent<HTMLDialogElement>) => {
    const d = dialogRef.current;
    if (!d || e.target !== d) return;
    const r = d.getBoundingClientRect();
    const out =
      e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    if (out) close();
  };

  const nothing = typed && results !== null && count === 0;
  const resultCount = results
    ? `${results.total} ${results.total === 1 ? 'result' : 'results'}`
    : '';
  const status = !typed ? '' : failed ? C.failed : !results ? C.loading : resultCount;

  // Where each group's first option falls in the one list the arrow keys walk.
  const starts = groups.map((_, g) => groups.slice(0, g).reduce((n, x) => n + x.options.length, 0));
  return (
    <dialog
      ref={dialogRef}
      aria-modal="true"
      aria-labelledby="search-title"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      // A dialog closed by the browser itself. Not when unmounting: that close event arrives
      // after the element has left the page, and a search opened since must stay open. Nor when
      // it is open again by the time the event lands: React's Strict Mode runs the opening
      // effect, its cleanup (which closes) and the effect again, and that stale close event
      // would otherwise shut the search the moment it opens in development.
      onClose={(e) => e.currentTarget.isConnected && !e.currentTarget.open && close()}
      onClick={onDialogClick}
      // Closed dialogs keep the browser's display: none; only an open one is a flex column.
      className="m-auto mt-[12vh] max-h-[calc(var(--search-h,100dvh)_-_12vh_-_12px)] w-[min(560px,92vw)] overflow-hidden rounded-[4px] border border-line-strong bg-panel p-0 text-ink shadow-[0_30px_80px_rgb(0_0_0/0.6)] backdrop:bg-black/50 open:flex open:flex-col max-[820px]:mt-3 max-[820px]:max-h-[calc(var(--search-h,100dvh)_-_24px)]"
    >
      <h2 id="search-title" className="sr-only">
        {C.title}
      </h2>
      <div className="flex h-14 flex-none items-center gap-2 border-b border-line pr-2 pl-3.5 min-[821px]:h-12">
        <Icon name="search" size={16} className="flex-none text-faint" />
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-label={C.inputLabel}
          aria-expanded={count > 0}
          aria-controls={LISTBOX_ID}
          aria-autocomplete="list"
          aria-activedescendant={count > 0 ? optionId(current) : undefined}
          value={query}
          onChange={(e) => change(e.target.value)}
          onKeyDown={onInputKey}
          placeholder={C.prompt}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          enterKeyHint="go"
          // 16px on phones, so they do not zoom in when the field takes the focus.
          className="h-full min-w-0 flex-1 bg-transparent text-[16px] text-ink outline-none placeholder:text-faint min-[821px]:text-[15px]"
        />
        {query ? (
          <button
            type="button"
            onClick={() => {
              change('');
              inputRef.current?.focus();
            }}
            className="inline-flex h-11 flex-none items-center rounded-[4px] px-2 text-[12px] text-faint transition-colors hover:text-ink min-[821px]:h-7"
          >
            {C.clear}
          </button>
        ) : null}
        <button
          type="button"
          onClick={close}
          aria-label={C.close}
          className="inline-flex h-11 flex-none items-center rounded-[3px] border border-line bg-raised px-3 text-[13px] text-ink transition-colors hover:border-faint/60 min-[821px]:h-6 min-[821px]:bg-transparent min-[821px]:px-1.5 min-[821px]:font-mono min-[821px]:text-[11px] min-[821px]:text-faint min-[821px]:hover:text-dim"
        >
          <span className="min-[821px]:hidden">{C.close}</span>
          <span aria-hidden="true" className="max-[820px]:hidden">
            Esc
          </span>
        </button>
      </div>

      <p role="status" className="sr-only">
        {status}
      </p>

      <div
        ref={scrollRef}
        className="v3-scroll min-h-0 overscroll-contain pb-1 min-[821px]:max-h-[50vh]"
      >
        {!typed ? (
          <div
            role="group"
            aria-labelledby="search-try"
            className="flex flex-wrap items-center gap-1.5 px-3.5 pt-2.5 pb-1"
          >
            <span id="search-try" className="label mr-1">
              {C.suggestions}
            </span>
            {SEARCH_SUGGESTIONS.map((s) => (
              <button
                key={s}
                type="button"
                className="inline-flex h-9 items-center rounded-[3px] border border-line bg-raised px-2 text-[12px] text-dim transition-colors hover:border-faint/60 hover:text-ink min-[821px]:h-6"
                onClick={() => {
                  change(s);
                  inputRef.current?.focus();
                }}
              >
                {s}
              </button>
            ))}
          </div>
        ) : null}

        {typed && failed ? <p className="px-3.5 py-3 text-[14px] text-dim">{C.failed}</p> : null}
        {typed && !failed && !results ? (
          <p className="px-3.5 py-3 text-[14px] text-faint">{C.loading}</p>
        ) : null}
        {nothing ? (
          <div className="flex flex-col gap-1 px-3.5 py-3 text-[14px]">
            <p className="break-words text-ink">
              {C.nothing} “{query.trim()}”.
            </p>
            <p className="text-dim">
              {C.nothingHint}{' '}
              <Link
                href="/notes"
                onClick={close}
                className="text-ink underline decoration-faint underline-offset-2 hover:decoration-ink"
              >
                {C.nothingLink}
              </Link>
              .
            </p>
          </div>
        ) : null}

        <div id={LISTBOX_ID} role="listbox" aria-label={typed ? C.results : C.pages}>
          {groups.map((g, gi) => (
            <div key={g.id} role="group" aria-labelledby={`search-group-${g.id}`}>
              <div className="label flex items-baseline justify-between px-3.5 pt-2.5 pb-1">
                <span id={`search-group-${g.id}`}>{g.label}</span>
                {g.more > 0 ? (
                  <span className="font-mono font-normal tracking-normal normal-case">
                    {g.options.length} of {g.options.length + g.more}
                  </span>
                ) : null}
              </div>
              {g.options.map((option, oi) => {
                const i = (starts[gi] ?? 0) + oi;
                return (
                  <OptionRow
                    key={option.key}
                    option={option}
                    index={i}
                    active={i === current}
                    onPoint={setActive}
                    onGo={go}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>

      <div
        aria-hidden="true"
        className="flex flex-none items-center gap-4 border-t border-line px-3.5 py-1.5 font-mono text-[11px] text-faint max-[820px]:hidden"
      >
        <span className="mr-auto">{typed ? resultCount : `${count} ${C.pages.toLowerCase()}`}</span>
        <span>↑↓ {C.keys.move}</span>
        <span>Enter {C.keys.open}</span>
        <span>Esc {C.keys.close}</span>
      </div>
    </dialog>
  );
}

/**
 * The search dialog and its keyboard shortcuts. Mounted once, in the root layout; any
 * SearchTrigger opens it through the search store.
 */
export function SearchDialog() {
  const open = useSearch((s) => s.open);
  const pathname = usePathname();

  // Following a result to another page closes the search.
  useEffect(() => close(), [pathname]);

  // Cmd+K or Ctrl+K anywhere, and "/" when you are not typing into something.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.isComposing) return;
      const { open: isOpen, setOpen } = useSearch.getState();
      const mod = e.metaKey || e.ctrlKey;
      if (mod && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen(!isOpen);
      } else if (e.key === '/' && !mod && !e.altKey && !isOpen && !isTyping(e.target)) {
        e.preventDefault();
        setOpen(true);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  return open ? <SearchPanel /> : null;
}
