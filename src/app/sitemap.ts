import type { MetadataRoute } from 'next';
import { ALL_PAGES } from '@/content/site';
import { SITE_URL } from '@/lib/siteUrl';

export default function sitemap(): MetadataRoute.Sitemap {
  return ALL_PAGES.filter((item) => item.ready).map((item) => ({
    url: new URL(item.href, SITE_URL).toString(),
    changeFrequency: 'monthly',
    priority: item.href === '/' ? 1 : 0.7,
  }));
}
