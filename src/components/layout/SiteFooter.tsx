/**
 * @file src/components/layout/SiteFooter.tsx
 * @author Asifur Rahman
 * @description The site footer: wordmark, description, link columns from `FOOTER_COLUMNS`, the
 * author credit and version badge. Exports SiteFooter, a server component.
 */

import Link from 'next/link';
import { FOOTER_COLUMNS, SITE } from '@/content/site';
import { VersionBadge } from './VersionBadge';

const external = (href: string) => /^https?:\/\//.test(href);

/** The footer on every page. External links open in a new tab and say so to screen readers. */
export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-inset">
      <div className="mx-auto flex max-w-[1200px] flex-col px-5 min-[1240px]:px-0">
        <div className="flex flex-wrap gap-x-16 gap-y-10 py-14">
          <div className="flex min-w-0 flex-[2_1_280px] flex-col gap-3">
            <Link
              href="/"
              className="self-start font-display text-[22px] font-semibold tracking-tight"
              aria-label={`${SITE.name} home`}
            >
              1bar<span className="text-amber">.</span>
            </Link>
            <p className="max-w-[36ch] text-[14px] text-dim">{SITE.description}</p>
            <p className="text-[13px] text-dim">{SITE.tagline}</p>
          </div>
          {FOOTER_COLUMNS.map((col) => (
            <nav
              key={col.title}
              aria-label={col.title}
              className="flex min-w-[150px] flex-[1_1_150px] flex-col"
            >
              <span className="label mb-2">{col.title}</span>
              {col.links.map((l) =>
                external(l.href) ? (
                  <a
                    key={l.label}
                    href={l.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-1.5 text-[14px] text-ink transition-colors hover:text-amber"
                  >
                    {l.label}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                ) : (
                  <Link
                    key={l.label}
                    href={l.href}
                    className="py-1.5 text-[14px] text-ink transition-colors hover:text-amber"
                  >
                    {l.label}
                  </Link>
                ),
              )}
            </nav>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line py-5 text-[13px] text-dim">
          <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
            <span>
              Built by{' '}
              <a
                href={SITE.portfolio}
                target="_blank"
                rel="noopener noreferrer"
                className="text-ink underline decoration-faint underline-offset-2 transition-colors hover:text-amber hover:decoration-amber"
              >
                {SITE.author}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </span>
            <span className="sr-only">
              Version {SITE.version} {SITE.stage}
            </span>
            <VersionBadge />
          </span>
          <Link href="/contact" className="transition-colors hover:text-amber">
            Suggestions or problems? Get in touch
          </Link>
        </div>
      </div>
    </footer>
  );
}
