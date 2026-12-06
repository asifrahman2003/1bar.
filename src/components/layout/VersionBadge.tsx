/**
 * @file src/components/layout/VersionBadge.tsx
 * @author Asifur Rahman
 * @description The two-part version badge (number and stage) shown beside the wordmark and in the
 * footer. Exports VersionBadge.
 */

import { SITE } from '@/content/site';

/**
 * The version as a two-part badge, like a device label in Live: the number in an outlined half,
 * the stage in a filled amber half. Decorative: the wordmark and footer say it in words.
 */
export function VersionBadge({
  className = '',
  compact = false,
}: {
  className?: string;
  /** Below 821px, show only the stage, to leave room for the page name in the header. */
  compact?: boolean;
}) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex items-stretch overflow-hidden rounded-[3px] border border-amber/70 font-mono text-[10px] leading-none font-semibold ${className}`}
    >
      <span className={`px-1.5 py-[3px] text-amber ${compact ? 'max-[820px]:hidden' : ''}`}>
        v{SITE.version}
      </span>
      <span className="bg-amber px-1.5 py-[3px] tracking-[0.12em] text-bg uppercase">
        {SITE.stage}
      </span>
    </span>
  );
}
