/**
 * @file src/components/shell/PageHeader.tsx
 * @author Asifur Rahman
 * @description The 40px page header of a v3 page: "Write / Bass", the view tabs as underlined
 * links, and actions. Exports PageHeader.
 */
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { navGroupFor, navItemFor, type PageView } from '@/content/site';
import { useView, viewHref } from '@/hooks/useView';
import { cx } from '@/components/v3/cx';

/**
 * 40px page header: "Write / Bass" on the left, view tabs as underlined links,
 * actions on the right. Section, title and views come from src/content/site.ts
 * unless you pass them.
 */
export function PageHeader({
  title,
  section,
  views,
  actions,
  titleIsHeading = true,
}: {
  title?: string;
  /** False when the page has its own h1 (a note's title): the header title is then plain text. */
  titleIsHeading?: boolean;
  section?: string;
  views?: readonly PageView[];
  actions?: ReactNode;
}) {
  const pathname = usePathname();
  const item = navItemFor(pathname);
  const list = views ?? item?.views ?? [];
  const active = useView(list);
  const name = title ?? item?.label ?? '';
  const group = section ?? (item ? navGroupFor(item)?.label : undefined);

  return (
    <div className="flex flex-none flex-wrap items-center gap-x-4 border-b border-line bg-side px-4">
      <div className="flex h-10 items-center gap-2">
        {group && (
          <>
            <span className="text-[13px] text-faint">{group}</span>
            <span aria-hidden="true" className="text-line-strong">
              /
            </span>
          </>
        )}
        {titleIsHeading ? (
          <h1 className="text-[15px] font-semibold tracking-normal text-ink">{name}</h1>
        ) : (
          <span className="text-[15px] font-semibold text-ink">{name}</span>
        )}
      </div>
      {list.length > 1 && (
        <nav
          aria-label={`${name} views`}
          // A tab strip may scroll sideways on phones; the fit tests skip what is marked like this.
          // There it runs to the screen edge under a fade, so a cut tab reads as "more this way";
          // the first tab's text lines up with the title, and the end padding lets the last tab
          // clear the fade.
          data-scroll-ok=""
          className="-mb-px flex overflow-x-auto max-[759px]:-mr-4 max-[759px]:-ml-3 max-[759px]:pr-6 max-[759px]:[mask-image:linear-gradient(90deg,#000_calc(100%-32px),transparent)]"
        >
          {list.map((v) => {
            const on = v.id === active;
            return (
              <Link
                key={v.id}
                href={viewHref(pathname, list, v.id)}
                scroll={false}
                aria-current={on ? 'page' : undefined}
                className={cx(
                  'flex h-10 items-center whitespace-nowrap px-3 text-[13.5px] transition-colors',
                  on
                    ? 'font-semibold text-ink shadow-[inset_0_-2px_0_var(--color-amber)]'
                    : 'font-medium text-faint hover:text-dim',
                )}
              >
                {v.label}
              </Link>
            );
          })}
        </nav>
      )}
      <span className="flex-1" />
      {actions && <div className="flex items-center gap-1.5 py-1.5">{actions}</div>}
    </div>
  );
}
