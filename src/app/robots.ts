/**
 * @file src/app/robots.ts
 * @author Asifur Rahman
 * @description Builds /robots.txt: lets every crawler in and points it at the sitemap.
 */

import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/siteUrl';

// Next.js serves this file's result at /robots.txt.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/' },
    sitemap: new URL('/sitemap.xml', SITE_URL).toString(),
  };
}
