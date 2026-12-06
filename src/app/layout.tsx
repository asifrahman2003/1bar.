/**
 * @file src/app/layout.tsx
 * @author Asifur Rahman
 * @description The root layout that wraps every page: fonts, site-wide metadata, the header,
 * footer, skip link, scroll handling and Vercel Analytics. Exports `metadata`, `viewport` and the
 * default `RootLayout`.
 */

import type { Metadata, Viewport } from 'next';
import { Analytics } from '@vercel/analytics/next';
import { Bricolage_Grotesque, Inter, JetBrains_Mono } from 'next/font/google';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { BackToTop } from '@/components/layout/BackToTop';
import { ScrollReset } from '@/components/layout/ScrollReset';
import { MotionProvider } from '@/components/motion/MotionProvider';
import { SITE } from '@/content/site';
import { SITE_URL } from '@/lib/siteUrl';
import './globals.css';

// next/font self-hosts the fonts at build time. Each one is exposed as a CSS variable, which
// the `--font-*` tokens in globals.css point at.
const display = Bricolage_Grotesque({
  subsets: ['latin'],
  variable: '--font-bricolage',
  display: 'swap',
});
const sans = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-jetbrains', display: 'swap' });

// Site-wide metadata. Each page's own `metadata` merges into this one, and its title fills
// the `%s` in the template below. metadataBase turns relative URLs (like the OG image) into
// absolute ones for link previews.
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  // The home tab says what the site is, for search results and bookmarks. Shared links keep the tagline.
  title: {
    default: `${SITE.wordmark} | Music production for Ableton Live`,
    template: `%s | ${SITE.wordmark}`,
  },
  description: SITE.description,
  applicationName: SITE.wordmark,
  openGraph: {
    type: 'website',
    siteName: SITE.wordmark,
    title: `${SITE.wordmark} ${SITE.tagline}`,
    description: SITE.description,
  },
  twitter: { card: 'summary_large_image' },
};

// Colours the browser UI on phones to match the page background.
export const viewport: Viewport = { themeColor: '#1A1A1A' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      // Lets Next.js turn smooth scrolling off while it navigates, so pages open at the top instantly.
      data-scroll-behavior="smooth"
      className={`${display.variable} ${sans.variable} ${mono.variable}`}
    >
      <body id="top">
        <MotionProvider>
          <ScrollReset />
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 btn-primary"
          >
            Skip to content
          </a>
          <SiteHeader />
          <main id="main" className="mx-auto max-w-[1200px] px-5 min-[1240px]:px-0">
            {children}
          </main>
          <BackToTop />
          <SiteFooter />
        </MotionProvider>
        {/* Vercel Web Analytics: page views only, no cookies. Inactive until enabled in the Vercel project. */}
        <Analytics />
      </body>
    </html>
  );
}
