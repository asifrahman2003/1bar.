/**
 * @file src/components/layout/MobileMenu.tsx
 * @author Asifur Rahman
 * @description The small-screen nav (below 821px): a Menu button that opens a modal sheet listing
 * every page, grouped like the desktop nav. Exports MobileMenu.
 *
 * The sheet is portalled to document.body, traps focus, locks page scroll while open and closes
 * itself if the window widens past the mobile breakpoint.
 */
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { NAV, isCurrent, type NavItem } from '@/content/site';

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Portals need document.body, which only exists after hydration. */
const useMounted = () =>
  useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

function Row({ item, pathname, onGo }: { item: NavItem; pathname: string; onGo: () => void }) {
  const here = isCurrent(item.href, pathname);
  return (
    <li>
      <Link
        href={item.href}
        aria-current={here ? 'page' : undefined}
        onClick={onGo}
        className={`flex min-h-[52px] flex-col justify-center gap-0.5 rounded-[4px] border-l-2 px-3.5 py-2.5 transition-colors ${
          here ? 'border-amber bg-amber/15' : 'border-transparent active:bg-raised'
        }`}
      >
        <span className={`text-[16px] font-medium ${here ? 'text-amber' : 'text-ink'}`}>
          {item.label}
        </span>
        {item.description ? (
          <span className="text-[14px] leading-snug text-dim">{item.description}</span>
        ) : null}
      </Link>
    </li>
  );
}

/**
 * The small-screen nav: a Menu button in the header that opens a sheet from the right with
 * every page, grouped like the desktop nav. It is a modal dialog: focus stays inside, Escape,
 * Close and the backdrop close it, and the page behind does not scroll.
 */
export function MobileMenu() {
  const pathname = usePathname();
  const reduce = useReducedMotion();
  const mounted = useMounted();
  const [open, setOpen] = useState(false);
  const [lastPath, setLastPath] = useState(pathname);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);

  // Following a link closes the menu.
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }

  // While the sheet is open: lock page scroll, focus Close, trap Tab and listen for Escape.
  // The cleanup undoes all of it and hands focus back to the Menu button.
  useEffect(() => {
    if (!open) return;
    const button = buttonRef.current;
    const { body } = document;
    const before = body.style.overflow;
    body.style.overflow = 'hidden';
    sheetRef.current?.querySelector<HTMLElement>('[data-autofocus]')?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setOpen(false);
        return;
      }
      if (e.key !== 'Tab' || !sheetRef.current) return;
      // Keep Tab and Shift+Tab inside the sheet.
      const items = Array.from(sheetRef.current.querySelectorAll<HTMLElement>(FOCUSABLE));
      const first = items[0];
      const last = items[items.length - 1];
      if (!first || !last) return;
      const inside = sheetRef.current.contains(document.activeElement);
      if (e.shiftKey && (document.activeElement === first || !inside)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (document.activeElement === last || !inside)) {
        e.preventDefault();
        first.focus();
      }
    };
    // The sheet is for narrow screens only; widening the window closes it.
    const wide = window.matchMedia('(min-width: 821px)');
    const onWide = () => wide.matches && setOpen(false);

    document.addEventListener('keydown', onKey);
    wide.addEventListener('change', onWide);
    return () => {
      document.removeEventListener('keydown', onKey);
      wide.removeEventListener('change', onWide);
      body.style.overflow = before;
      button?.focus({ preventScroll: true });
    };
  }, [open]);

  const close = () => setOpen(false);
  const slide = reduce
    ? { duration: 0 }
    : { type: 'tween' as const, duration: 0.24, ease: [0.2, 0.7, 0.2, 1] as const };
  const fade = { duration: reduce ? 0 : 0.2 };

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
        className="ml-auto inline-flex h-11 shrink-0 items-center gap-2 rounded-[4px] border border-line bg-raised px-3.5 text-[14px] font-medium text-ink transition-colors active:bg-step min-[821px]:hidden"
      >
        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16">
          <path d="M2 4h12M2 8h12M2 12h12" stroke="currentColor" strokeWidth="1.6" />
        </svg>
        Menu
      </button>
      {mounted
        ? createPortal(
            <AnimatePresence>
              {open ? (
                <div key="menu" className="fixed inset-0 z-50 min-[821px]:hidden">
                  <motion.div
                    aria-hidden="true"
                    className="absolute inset-0 bg-black/60"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={fade}
                    onClick={close}
                  />
                  <motion.div
                    ref={sheetRef}
                    id="mobile-menu"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="mobile-menu-title"
                    className="absolute inset-y-0 right-0 flex w-[min(360px,90vw)] flex-col border-l border-line bg-inset shadow-[0_0_40px_rgb(0_0_0/0.5)]"
                    initial={{ x: '100%' }}
                    animate={{ x: 0 }}
                    exit={{ x: '100%' }}
                    transition={slide}
                  >
                    <div className="flex h-14 shrink-0 items-center justify-between border-b border-line pr-2 pl-4">
                      <span id="mobile-menu-title" className="label">
                        Menu
                      </span>
                      <button
                        type="button"
                        data-autofocus
                        onClick={close}
                        className="inline-flex h-11 items-center gap-2 rounded-[4px] px-3 text-[14px] font-medium text-ink transition-colors active:bg-raised"
                      >
                        <svg aria-hidden="true" width="14" height="14" viewBox="0 0 14 14">
                          <path d="M2 2l10 10M12 2L2 12" stroke="currentColor" strokeWidth="1.6" />
                        </svg>
                        Close
                      </button>
                    </div>
                    <nav
                      aria-label="Main"
                      className="flex flex-1 flex-col gap-5 overflow-y-auto overscroll-contain px-3 pt-4 pb-8"
                    >
                      <ul>
                        <Row
                          item={{ href: '/', label: 'Home', ready: true }}
                          pathname={pathname}
                          onGo={close}
                        />
                      </ul>
                      {NAV.filter((e) => e.kind === 'group').map((g) => (
                        <div key={g.id} role="group" aria-labelledby={`mobile-group-${g.id}`}>
                          <span id={`mobile-group-${g.id}`} className="label mb-1.5 block px-3.5">
                            {g.label}
                          </span>
                          <ul className="flex flex-col gap-0.5">
                            {g.items.map((item) => (
                              <Row key={item.href} item={item} pathname={pathname} onGo={close} />
                            ))}
                          </ul>
                        </div>
                      ))}
                      <ul className="flex flex-col gap-0.5 border-t border-line pt-4">
                        {NAV.flatMap((e) => (e.kind === 'link' ? [e] : [])).map((item) => (
                          <Row key={item.href} item={item} pathname={pathname} onGo={close} />
                        ))}
                      </ul>
                    </nav>
                  </motion.div>
                </div>
              ) : null}
            </AnimatePresence>,
            document.body,
          )
        : null}
    </>
  );
}
