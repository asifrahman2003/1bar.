/**
 * @file src/app/layout.tsx
 * @author Asifur Rahman
 * @description The root layout that wraps every page: fonts, site-wide metadata, the search
 * dialog, scroll handling and Vercel Analytics. The frame around a page comes from its route
 * group: `(app)` has the app shell (control bar, sidebar, loop dock), `(site)` the home and info
 * pages' header and footer. Exports `metadata`, `viewport` and the default `RootLayout`.
 */

import type { Metadata, Viewport } from 'next';
import { Analytics } from '@vercel/analytics/next';
import { Bricolage_Grotesque, Inter, JetBrains_Mono } from 'next/font/google';
import { ScrollReset } from '@/components/layout/ScrollReset';
import { MotionProvider } from '@/components/motion/MotionProvider';
import { SearchDialog } from '@/components/search/SearchDialog';
import { SITE } from '@/content/site';
import { SITE_URL } from '@/lib/siteUrl';
import './globals.css';

// next/font self-hosts the fonts at build time. Each one is exposed as a CSS variable, which the
// `--font-*` tokens in src/styles/v3.css point at. Inter is for everything; Bricolage Grotesque
// only for the 1bar. wordmark.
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

/**
 * Pages are built once, with their first view. When the address asks for another one (?view=,
 * ?shelf=, ?kind=), mark the page so the stylesheet hides the page area until the app has
 * swapped to that view (QueryBridge clears the mark), instead of flashing the first view.
 * It runs before the page content is painted. The stylesheet reveals the page anyway after a
 * moment, so a failed script never leaves it blank.
 */
const QUERY_PENDING = `if(/[?&](view|shelf|kind)=/.test(location.search))document.documentElement.dataset.query='pending'`;

// Colours the browser UI on phones to match the page background.
export const viewport: Viewport = { themeColor: '#141416' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      // Lets Next.js turn smooth scrolling off while it navigates, so pages open at the top instantly.
      data-scroll-behavior="smooth"
      className={`${display.variable} ${sans.variable} ${mono.variable}`}
      // The script below may mark <html> before React loads; see QUERY_PENDING.
      suppressHydrationWarning
    >
      <body id="top">
        <script dangerouslySetInnerHTML={{ __html: QUERY_PENDING }} />
        <MotionProvider>
          <ScrollReset />
          {children}
          <SearchDialog />
        </MotionProvider>
        {/* Vercel Web Analytics: page views only, no cookies. Inactive until enabled in the Vercel project. */}
        <Analytics />
      </body>
    </html>
  );
}
