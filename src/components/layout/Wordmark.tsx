/**
 * @file src/components/layout/Wordmark.tsx
 * @author Asifur Rahman
 * @description The `1bar.` wordmark link to the home page, with a small animated level meter and
 * the version badge. Exports Wordmark.
 */

import Link from 'next/link';
import { SITE } from '@/content/site';
import { VersionBadge } from './VersionBadge';

const BARS = [
  { h: 8, c: 'var(--color-pink)', d: '0s' },
  { h: 14, c: 'var(--color-amber)', d: '0.15s' },
  { h: 6, c: 'var(--color-blue)', d: '0.3s' },
  { h: 11, c: 'var(--color-green)', d: '0.45s' },
];

/** The "1bar." wordmark with the small animated level meter and the version. */
export function Wordmark() {
  return (
    <Link
      href="/"
      aria-label={`${SITE.name} home, version ${SITE.version} ${SITE.stage}`}
      className="flex min-h-11 items-center gap-2.5 font-display text-xl font-semibold tracking-tight text-ink"
    >
      <span aria-hidden="true" className="flex h-[22px] items-end gap-[2px]">
        {BARS.map((b, i) => (
          <span
            key={i}
            className="w-[4px] origin-bottom rounded-[1px] animate-meter"
            style={{ height: b.h, background: b.c, animationDelay: b.d }}
          />
        ))}
      </span>
      <span>
        1bar<span className="text-amber">.</span>
      </span>
      <VersionBadge compact />
    </Link>
  );
}
