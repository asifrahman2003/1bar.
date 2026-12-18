/**
 * @file src/components/layout/Wordmark.tsx
 * @author Asifur Rahman
 * @description The `1bar.` wordmark link to the home page, with a small animated level meter and
 * the version badge (site header only). The app's control bar and the site header both use it.
 * Exports Wordmark.
 */

import Link from 'next/link';
import { SITE } from '@/content/site';
import { cx } from '@/components/v3/cx';
import { VersionBadge } from './VersionBadge';

const BARS = [
  { h: 8, c: 'var(--color-pink)', d: '0s' },
  { h: 14, c: 'var(--color-amber)', d: '0.15s' },
  { h: 6, c: 'var(--color-blue)', d: '0.3s' },
  { h: 11, c: 'var(--color-green)', d: '0.45s' },
];

/**
 * The "1bar." wordmark with the small level meter and, on the site header, the version. Under
 * reduced motion the meter holds still at its resting heights. The accessible name always says
 * the version, so it reads the same in the studio, where the version sits in the sidebar foot.
 */
export function Wordmark({
  size = 20,
  badge = true,
  className,
  badgeClassName,
}: {
  /** Font size of "1bar." in px: 20 in the control bar, 22 in the site header. */
  size?: 20 | 22;
  /** Show the version badge. The studio's control bar leaves it out. */
  badge?: boolean;
  className?: string;
  /** Extra classes for the badge, e.g. to hide it where the bar is tight. */
  badgeClassName?: string;
}) {
  return (
    <Link
      href="/"
      aria-label={`${SITE.name} home, version ${SITE.version} ${SITE.stage}`}
      className={cx('flex flex-none items-center gap-2 text-ink', className)}
    >
      <span aria-hidden="true" className="flex h-[22px] flex-none items-end gap-[2px]">
        {BARS.map((b, i) => (
          <span
            key={i}
            className="w-[4px] origin-bottom animate-meter rounded-[1px] motion-reduce:animate-none"
            style={{ height: b.h, background: b.c, animationDelay: b.d }}
          />
        ))}
      </span>
      <span
        className="font-display leading-none font-semibold tracking-[-0.02em]"
        style={{ fontSize: size }}
      >
        1bar<span className="text-amber">.</span>
      </span>
      {badge ? <VersionBadge compact className={cx('flex-none', badgeClassName)} /> : null}
    </Link>
  );
}
