/**
 * @file src/components/shell/Sidebar.tsx
 * @author Asifur Rahman
 * @description The app's sidebar, flat like Live's browser: every page under its group label
 * (Write, Build, Finish, Keep) with an icon, a 2px amber notch on the current page, and number
 * keys 1–0 that jump to the first ten pages. Its foot shows the version and collapses it to icons.
 * Under 760px it becomes a bottom bar of the pages, scrolling sideways. The info pages (About,
 * Contact, Privacy, Terms) are linked from the site footer, search and the 404 page, not here.
 * Exports Sidebar and isTyping.
 */
'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { NAV, NAV_ITEMS, SITE, navItemFor } from '@/content/site';
import { Icon } from '@/components/v3/Icon';
import { cx } from '@/components/v3/cx';

/** True when the key press is meant for a text field, not for the app. */
export function isTyping(e: KeyboardEvent): boolean {
  const t = e.target as HTMLElement | null;
  if (!t) return false;
  const tag = t.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || t.isContentEditable;
}

/** A row in the sidebar; under 760px, an icon over its label in the bottom bar. */
const rowClass = (collapsed: boolean, on: boolean) =>
  cx(
    'relative flex h-8 items-center gap-2.5 text-[14px] transition-colors',
    collapsed ? 'justify-center px-0' : 'px-4',
    'max-[759px]:h-14 max-[759px]:flex-col max-[759px]:justify-center max-[759px]:gap-1 max-[759px]:px-3 max-[759px]:text-[11px] max-[759px]:whitespace-nowrap',
    on ? 'bg-raised font-semibold text-ink' : 'text-dim hover:bg-raised/50 hover:text-ink',
  );

export function Sidebar({ collapsed, onToggle }: { collapsed: boolean; onToggle: () => void }) {
  const pathname = usePathname();
  const router = useRouter();
  const current = navItemFor(pathname);

  // 1–9 and 0 jump to pages, like selecting tracks in Live. Not while typing, with a modifier
  // held, or while a dialog (search, a menu) has the keyboard.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || isTyping(e)) return;
      if (document.querySelector('[aria-modal="true"]')) return;
      const item = NAV_ITEMS.find((i) => i.shortcut === e.key);
      if (!item) return;
      e.preventDefault();
      router.push(item.href);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [router]);

  return (
    <div className="v3-side flex flex-col border-r border-line bg-side max-[759px]:flex-row max-[759px]:border-t max-[759px]:border-r-0">
      <nav
        aria-label="Main"
        // Phones: the pages scroll sideways under a fade at the right edge, so a cut label reads
        // as "more this way". The end padding lets the last page clear the fade.
        className="v3-scroll flex min-h-0 flex-1 flex-col max-[759px]:min-w-0 max-[759px]:flex-row max-[759px]:pr-6 max-[759px]:[mask-image:linear-gradient(90deg,#000_calc(100%-32px),transparent)] max-[759px]:[scrollbar-width:none]"
      >
        {NAV.map((g) => (
          <div
            key={g.id}
            className="border-b border-line py-2 max-[759px]:flex max-[759px]:border-b-0 max-[759px]:py-0"
          >
            {collapsed ? null : (
              <div className="v3-label px-4 pt-1 pb-1.5 max-[759px]:hidden">{g.label}</div>
            )}
            <ul className="max-[759px]:flex">
              {g.items.map((item) => {
                const on = item === current;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={on ? 'page' : undefined}
                      aria-keyshortcuts={item.shortcut}
                      title={collapsed ? item.label : undefined}
                      className={rowClass(collapsed, on)}
                    >
                      {on ? (
                        <span
                          aria-hidden="true"
                          className="absolute top-1.5 bottom-1.5 left-0 w-0.5 bg-amber max-[759px]:inset-x-3 max-[759px]:top-0 max-[759px]:bottom-auto max-[759px]:h-0.5 max-[759px]:w-auto"
                        />
                      ) : null}
                      <span className={cx('flex', on ? 'text-amber' : 'text-faint')}>
                        <Icon name={item.icon} size={15} />
                      </span>
                      {/*
                        not-sr-only resets white-space to normal, so it applies only where the
                        label was hidden; otherwise "Sampling & vocals" wraps in the bottom bar.
                      */}
                      <span
                        className={cx(
                          'flex-1 truncate max-[759px]:flex-none',
                          collapsed &&
                            'sr-only max-[759px]:not-sr-only max-[759px]:whitespace-nowrap',
                        )}
                      >
                        {item.label}
                      </span>
                      {item.shortcut && !collapsed ? (
                        <kbd
                          aria-hidden="true"
                          className="font-mono text-[11px] text-faint max-[759px]:hidden"
                        >
                          {item.shortcut}
                        </kbd>
                      ) : null}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* The version and the collapse button. Phones have no foot: the bar is only the pages. */}
      <div
        className={cx(
          'flex-none border-t border-line py-2.5 max-[759px]:hidden',
          collapsed ? 'px-0' : 'px-4',
        )}
      >
        <div
          className={cx(
            'flex items-center font-mono text-[11px] text-faint',
            collapsed ? 'justify-center' : 'justify-between',
          )}
        >
          {/* The studio's one place for the version; the control bar's wordmark leaves it out. */}
          {collapsed ? null : (
            <span>
              v{SITE.version} {SITE.stage}
            </span>
          )}
          <button
            type="button"
            onClick={onToggle}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-expanded={!collapsed}
            className="grid h-[26px] w-[26px] place-items-center rounded-[4px] text-faint hover:bg-raised hover:text-ink"
          >
            <Icon name={collapsed ? 'expand' : 'collapse'} size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}
