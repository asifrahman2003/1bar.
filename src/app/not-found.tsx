/**
 * @file src/app/not-found.tsx
 * @author Asifur Rahman
 * @description The 404 page, in the site frame (header and footer of the info pages), with links
 * to the places people most likely meant. One centred block in the space between header and
 * footer, rather than a column pinned to the header's left edge.
 */

import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { SITE_WRAP } from '@/components/layout/siteWrap';
import { Arrow } from '@/components/v3/Arrow';

export const metadata: Metadata = { title: 'Page not found' };

const PLACES = [
  { href: '/chords', label: 'Chords', text: 'Keys, scales and chord loops' },
  { href: '/devices', label: 'Devices', text: 'Every Live device, part by part' },
  { href: '/notes', label: 'Notes', text: 'Seven shelves of study notes' },
];

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col bg-bg text-ink">
      <SiteHeader />
      <main
        id="main"
        className={`${SITE_WRAP} flex flex-1 flex-col items-center justify-center gap-6 py-16 text-center`}
      >
        <p className="font-mono text-[13px] tracking-[0.14em] text-faint uppercase">404</p>
        <h1 className="text-[clamp(32px,5vw,48px)] leading-[1.1] tracking-[-0.02em]">
          That bar is empty.
        </h1>
        <p className="max-w-[56ch] text-[16px] text-dim">
          There is no page at this address. It may have moved: notes now live at
          /notes/&lt;name&gt;. Try one of these, or search with ⌘K.
        </p>
        <ul className="m-0 grid w-full max-w-[720px] list-none grid-cols-[repeat(auto-fit,minmax(min(200px,100%),1fr))] gap-2 p-0 text-left">
          {PLACES.map((p) => (
            <li key={p.href}>
              <Link
                href={p.href}
                className="flex h-full flex-col gap-1 rounded border border-line bg-panel p-3 transition-colors hover:border-faint/60"
              >
                <span className="flex items-baseline justify-between gap-2 text-[15px] font-semibold text-ink">
                  {p.label}
                  <Arrow className="font-normal text-faint" />
                </span>
                <span className="text-[13px] text-dim">{p.text}</span>
              </Link>
            </li>
          ))}
        </ul>
        <Link href="/" className="btn-primary">
          <Arrow dir="left" />
          Back to the start
        </Link>
      </main>
      <SiteFooter />
    </div>
  );
}
