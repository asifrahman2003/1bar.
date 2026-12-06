/**
 * @file src/components/sampling/LinkedText.tsx
 * @author Asifur Rahman
 * @description Renders a line of copy with one phrase turned into a link. Exports LinkedText, used
 * on the Sampling and Master pages.
 */

import Link from 'next/link';
import type { InlineLink } from '@/content/sampling';

const LINK_CLASS =
  'text-amber underline decoration-amber/50 underline-offset-2 transition-colors hover:decoration-amber';

/** Renders `text`, turning the first occurrence of `link.match` into a link. */
export function LinkedText({ text, link }: { text: string; link?: InlineLink }) {
  const at = link ? text.indexOf(link.match) : -1;
  if (!link || at < 0) return <>{text}</>;
  const before = text.slice(0, at);
  const after = text.slice(at + link.match.length);
  return (
    <>
      {before}
      {link.href.startsWith('#') ? (
        <a href={link.href} className={LINK_CLASS}>
          {link.match}
        </a>
      ) : (
        <Link href={link.href} className={LINK_CLASS}>
          {link.match}
        </Link>
      )}
      {after}
    </>
  );
}
