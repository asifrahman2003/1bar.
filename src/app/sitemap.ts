/**
 * @file src/app/sitemap.ts
 * @author Asifur Rahman
 * @description Builds /sitemap.xml from the page list: every ready page, plus the About, Contact,
 * Privacy and Terms pages at a lower priority. Device guides and notes each have their own page.
 */

import type { MetadataRoute } from 'next';
import { INFO_PAGES } from '@/content/legal';
import { ALL_PAGES } from '@/content/site';
import { DEVICE_GUIDES } from '@/content/devices';
import { NOTE_ORDER } from '@/content/notesShelves';
import { SITE_URL } from '@/lib/siteUrl';

// Next.js serves this file's result at /sitemap.xml. Pages still marked `ready: false` in
// src/content/site.ts are left out.
export default function sitemap(): MetadataRoute.Sitemap {
  const pages: MetadataRoute.Sitemap = ALL_PAGES.filter((item) => item.ready).map((item) => ({
    url: new URL(item.href, SITE_URL).toString(),
    changeFrequency: 'monthly',
    priority: item.href === '/' ? 1 : 0.7,
  }));
  const info: MetadataRoute.Sitemap = INFO_PAGES.map((p) => ({
    url: new URL(p.href, SITE_URL).toString(),
    changeFrequency: 'yearly',
    priority: 0.3,
  }));
  const devices: MetadataRoute.Sitemap = DEVICE_GUIDES.map((d) => ({
    url: new URL(`/devices/${d.slug}`, SITE_URL).toString(),
    changeFrequency: 'monthly',
    priority: 0.5,
  }));
  const notes: MetadataRoute.Sitemap = NOTE_ORDER.map((id) => ({
    url: new URL(`/notes/${id}`, SITE_URL).toString(),
    changeFrequency: 'monthly',
    priority: 0.5,
  }));
  return [...pages, ...devices, ...notes, ...info];
}
