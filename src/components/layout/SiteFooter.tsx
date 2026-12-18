/**
 * @file src/components/layout/SiteFooter.tsx
 * @author Asifur Rahman
 * @description The footer of the landing and info pages: the wordmark and tagline, the info page
 * links, the author credit and the version, on one hairline row. Exports SiteFooter, a server
 * component.
 */

import Link from 'next/link';
import { INFO_LINKS, SITE } from '@/content/site';
import { SITE_WRAP } from './siteWrap';

export function SiteFooter() {
  return (
    <footer className={SITE_WRAP}>
      <div className="flex flex-wrap items-center gap-x-7 gap-y-3 border-t border-line pt-6 pb-10 text-[13px] text-faint">
        <Link
          href="/"
          aria-label={`${SITE.name} home`}
          className="font-display text-[18px] font-semibold text-ink"
        >
          1bar<span className="text-amber">.</span>
        </Link>
        <span>{SITE.tagline}</span>
        <span className="flex-1" />
        <nav aria-label="Footer" className="flex flex-wrap gap-x-4">
          {INFO_LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="py-1.5 hover:text-ink">
              {l.label}
            </Link>
          ))}
        </nav>
        <span>
          Built by{' '}
          <a
            href={SITE.portfolio}
            target="_blank"
            rel="noopener noreferrer"
            className="text-dim underline decoration-line-strong underline-offset-2 hover:text-ink hover:decoration-faint"
          >
            {SITE.author}
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </span>
        <span className="sr-only">
          Version {SITE.version} {SITE.stage}
        </span>
        <span aria-hidden="true" className="font-mono">
          v{SITE.version} {SITE.stage}
        </span>
      </div>
    </footer>
  );
}
