/**
 * @file src/app/(site)/layout.tsx
 * @author Asifur Rahman
 * @description The frame for the pages outside the app shell (the landing page, About, Contact,
 * Privacy, Terms): the skip link, the site header, the page and the footer, all on one column.
 */

import type { ReactNode } from 'react';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SITE_WRAP } from '@/components/layout/siteWrap';

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh bg-bg text-ink">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 btn-primary"
      >
        Skip to content
      </a>
      <SiteHeader />
      <main id="main" className={SITE_WRAP}>
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
