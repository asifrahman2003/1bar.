/**
 * @file src/lib/siteUrl.ts
 * @author Asifur Rahman
 * @description The site's absolute origin, used where a link must be absolute: the root
 * layout's metadata, the sitemap and robots.txt.
 */

/**
 * Absolute site origin. Set NEXT_PUBLIC_SITE_URL in production; Vercel's URL is the fallback,
 * then localhost for local work.
 */
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : 'http://localhost:3000');
