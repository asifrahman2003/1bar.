/**
 * @file src/components/layout/MainNav.tsx
 * @author Asifur Rahman
 * @description The desktop main nav (from 821px): grouped dropdown menus and plain links built from
 * `NAV` in src/content/site.ts, with an amber highlight that slides to the current page. Exports
 * MainNav.
 *
 * A client component: it tracks hover, focus and keyboard state for the menus, and moves the
 * highlight by writing styles to a ref rather than through React state.
 */
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { NAV, isCurrent, type NavGroup } from '@/content/site';

/** How long the pointer rests on a group before it opens, and how long after leaving it closes. */
const HOVER_OPEN_MS = 120;
const HOVER_CLOSE_MS = 220;

const pillClass = (active: boolean) =>
  `relative flex items-center gap-1.5 rounded-[6px] px-3 py-2 text-[13px] font-medium whitespace-nowrap transition-colors duration-200 min-[1280px]:px-3.5 min-[1280px]:text-[14px] ${
    active ? 'text-bg' : 'text-ink hover:bg-raised'
  }`;

const buttonOf = (id: string) => document.getElementById(`nav-btn-${id}`);
const linksOf = (id: string) =>
  Array.from(document.querySelectorAll<HTMLElement>(`#nav-panel-${id} a`));

/**
 * The amber highlight behind the current entry. Each entry draws its own (`ActivePill`), which
 * is what the server sends and what shows before the page is interactive. Once mounted, a
 * single `SLIDER` inside the list takes over and slides to the current entry.
 *
 * The slider is placed from the entry's position inside the list, so page scroll cannot affect
 * it. (A shared-layout animation measured against the page did: following a link from a
 * scrolled page, which then resets to the top, made the highlight fly in from far below.)
 */
function ActivePill() {
  return (
    <span
      aria-hidden="true"
      className="absolute inset-0 z-0 rounded-[6px] bg-amber group-data-[slider=on]/nav:hidden"
    />
  );
}
const SLIDE =
  'transform 320ms cubic-bezier(0.22, 1, 0.36, 1), width 320ms cubic-bezier(0.22, 1, 0.36, 1)';

/** The last menu opens leftwards from its right edge, so it stays inside narrow windows. */
const lastGroup = NAV.filter((e) => e.kind === 'group').at(-1)?.id;

/**
 * The desktop main nav: Write, Build and Finish open small menus of their pages; Library and
 * My notes are plain links. Hidden below 821px, where MobileMenu takes over.
 */
export function MainNav() {
  const pathname = usePathname();
  const reduce = useReducedMotion();
  const [openId, setOpenId] = useState<string | null>(null);
  const [lastPath, setLastPath] = useState(pathname);
  const navRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const sliderRef = useRef<HTMLSpanElement>(null);
  /** Whether the slider is showing, so it never slides in from a stale place. */
  const sliderShown = useRef(false);
  /** Where the slider was last put, inside the list. */
  const sliderAt = useRef<{ x: number; y: number; w: number } | null>(null);
  const timer = useRef<number | undefined>(undefined);
  /** The group that hover opened, so a click soon after keeps it open instead of closing it. */
  const hoverOpened = useRef<string | null>(null);

  // Following a link closes the menu. Set during render (React's pattern for adjusting state
  // when an input changes), so the old menu never paints on the new page.
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpenId(null);
  }

  const clearTimer = () => window.clearTimeout(timer.current);

  // Escape closes and returns focus; a click or tap outside the nav closes.
  useEffect(() => {
    if (!openId) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpenId(null);
      buttonOf(openId)?.focus();
    };
    const onDown = (e: PointerEvent) => {
      if (!navRef.current?.contains(e.target as Node)) setOpenId(null);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onDown);
    };
  }, [openId]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  // Put the slider behind the current entry: on every page change, and when the list changes
  // size (fonts loading, the window crossing 1280px). It writes to the element, not to state.
  useLayoutEffect(() => {
    const list = listRef.current;
    const slider = sliderRef.current;
    if (!list || !slider) return;
    const place = (slide: boolean) => {
      const current = list.querySelector<HTMLElement>('[data-nav-current]');
      if (!current) {
        // The home page has no entry: no highlight.
        slider.style.opacity = '0';
        sliderShown.current = false;
        list.dataset.slider = 'on';
        return;
      }
      const box = list.getBoundingClientRect();
      const r = current.getBoundingClientRect();
      const x = Math.round((r.left - box.left - list.clientLeft) * 100) / 100;
      const y = Math.round((r.top - box.top - list.clientTop) * 100) / 100;
      const w = Math.round(r.width * 100) / 100;
      const at = sliderAt.current;
      // Already there (a size callback with nothing to do): leave a slide in progress alone.
      if (sliderShown.current && at && at.x === x && at.y === y && at.w === w) return;
      const still = !slide || !sliderShown.current || reduce;
      slider.style.transition = still ? 'none' : SLIDE;
      slider.style.transform = `translate(${x}px, ${y}px)`;
      slider.style.width = `${w}px`;
      slider.style.height = `${r.height}px`;
      sliderAt.current = { x, y, w };
      slider.style.opacity = '1';
      sliderShown.current = true;
      list.dataset.slider = 'on';
    };
    place(true);
    const sizes = new ResizeObserver(() => place(false));
    sizes.observe(list);
    return () => sizes.disconnect();
  }, [pathname, reduce]);

  const onButtonKey = (e: KeyboardEvent, id: string) => {
    if (e.key !== 'ArrowDown') return;
    e.preventDefault();
    setOpenId(id);
    // The panel is in the DOM already; it shows on the next render.
    requestAnimationFrame(() => linksOf(id)[0]?.focus());
  };

  const onPanelKey = (e: KeyboardEvent, id: string) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    const links = linksOf(id);
    const i = links.indexOf(document.activeElement as HTMLElement);
    if (i < 0) return;
    e.preventDefault();
    if (e.key === 'ArrowUp' && i === 0) buttonOf(id)?.focus();
    else links[Math.min(links.length - 1, e.key === 'ArrowDown' ? i + 1 : i - 1)]?.focus();
  };

  const group = (g: NavGroup, alignRight: boolean) => {
    const open = openId === g.id;
    const active = g.items.some((item) => isCurrent(item.href, pathname));
    // Hover opens and closes only for a real mouse. On touch, pointerenter fires with the tap,
    // and opening there would make the click that follows close the menu again.
    const hover = (e: React.PointerEvent, next: string | null) => {
      if (e.pointerType !== 'mouse' || !window.matchMedia('(pointer: fine)').matches) return;
      clearTimer();
      timer.current = window.setTimeout(
        () => {
          if (next) hoverOpened.current = next;
          setOpenId((cur) => (next ? next : cur === g.id ? null : cur));
        },
        next ? HOVER_OPEN_MS : HOVER_CLOSE_MS,
      );
    };
    return (
      <li
        key={g.id}
        className="relative"
        onPointerEnter={(e) => hover(e, g.id)}
        onPointerLeave={(e) => hover(e, null)}
        onBlur={(e) => {
          // Tabbing out of the button and its menu closes it.
          const to = e.relatedTarget as Node | null;
          if (to && !e.currentTarget.contains(to)) setOpenId((cur) => (cur === g.id ? null : cur));
        }}
      >
        <button
          id={`nav-btn-${g.id}`}
          type="button"
          aria-expanded={open}
          aria-controls={`nav-panel-${g.id}`}
          aria-current={active ? 'true' : undefined}
          data-nav-current={active || undefined}
          onClick={() => {
            clearTimer();
            const pinHover = open && hoverOpened.current === g.id;
            hoverOpened.current = null;
            if (!pinHover) setOpenId(open ? null : g.id);
          }}
          onKeyDown={(e) => onButtonKey(e, g.id)}
          className={pillClass(active)}
        >
          {active ? <ActivePill /> : null}
          <span className="relative z-10">{g.label}</span>
          <svg
            aria-hidden="true"
            width="10"
            height="10"
            viewBox="0 0 10 10"
            className={`relative z-10 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
          >
            <path d="M2 3.5l3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        </button>
        {/* The transparent top padding bridges the gap, so moving the pointer down keeps it open. */}
        <div
          id={`nav-panel-${g.id}`}
          hidden={!open}
          className={`absolute top-full z-40 pt-2 ${alignRight ? 'right-0' : 'left-0'}`}
          onKeyDown={(e) => onPanelKey(e, g.id)}
        >
          <motion.ul
            initial={false}
            animate={open ? { opacity: 1, y: 0 } : { opacity: 0, y: -4 }}
            transition={{ duration: open && !reduce ? 0.16 : 0, ease: 'easeOut' }}
            className="flex w-[264px] flex-col gap-0.5 rounded-[4px] border border-line bg-inset p-1.5 shadow-[0_12px_32px_rgb(0_0_0/0.45)]"
          >
            {g.items.map((item) => {
              const here = isCurrent(item.href, pathname);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={here ? 'page' : undefined}
                    onClick={() => setOpenId(null)}
                    className={`flex flex-col gap-0.5 rounded-[3px] px-3 py-2 transition-colors ${
                      here ? 'bg-amber/15' : 'hover:bg-raised focus-visible:bg-raised'
                    }`}
                  >
                    <span className={`text-[14px] font-medium ${here ? 'text-amber' : 'text-ink'}`}>
                      {item.label}
                    </span>
                    {item.description ? (
                      <span className="text-[13px] leading-snug text-dim">{item.description}</span>
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </motion.ul>
        </div>
      </li>
    );
  };

  return (
    <nav ref={navRef} aria-label="Main" className="max-[820px]:hidden min-[821px]:ml-auto">
      <ul
        ref={listRef}
        className="group/nav relative flex gap-1 rounded-[10px] border border-line bg-inset p-1"
      >
        <span
          ref={sliderRef}
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 z-0 hidden rounded-[6px] bg-amber group-data-[slider=on]/nav:block"
        />
        {NAV.map((entry) => {
          if (entry.kind === 'group') return group(entry, entry.id === lastGroup);
          const active = isCurrent(entry.href, pathname);
          return (
            <li key={entry.href}>
              <Link
                href={entry.href}
                aria-current={active ? 'page' : undefined}
                data-nav-current={active || undefined}
                className={pillClass(active)}
              >
                {active ? <ActivePill /> : null}
                <span className="relative z-10">{entry.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
