import type { SourceLink } from '@/content/master';
import type { TipSource } from '@/content/sampling';

const SOURCE: Record<TipSource, { label: string; color: string }> = {
  notes: { label: 'Your notes', color: 'var(--color-amber)' },
  added: { label: 'Added', color: 'var(--color-blue)' },
};

/** The small YOUR NOTES / ADDED label used across the site. */
export function SourceLabel({ source, className = '' }: { source: TipSource; className?: string }) {
  const s = SOURCE[source];
  return (
    <span
      className={`shrink-0 font-mono text-[11px] uppercase tracking-[0.08em] ${className}`}
      style={{ color: s.color }}
    >
      {s.label}
    </span>
  );
}

export const LINK_CLASS =
  'text-amber underline decoration-amber/50 underline-offset-2 transition-colors hover:decoration-amber';

/** A link to another site, opened in a new tab. */
export function ExternalLink({ link }: { link: SourceLink }) {
  return (
    <a href={link.href} target="_blank" rel="noopener noreferrer" className={LINK_CLASS}>
      {link.label}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

/** "A, B and C" as links. */
export function LinkList({ links }: { links: readonly SourceLink[] }) {
  return (
    <>
      {links.map((l, i) => (
        <span key={l.href}>
          {i > 0 ? (i === links.length - 1 ? ' and ' : ', ') : null}
          <ExternalLink link={l} />
        </span>
      ))}
    </>
  );
}
