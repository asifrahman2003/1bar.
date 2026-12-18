/**
 * @file src/app/(site)/about/page.tsx
 * @author Asifur Rahman
 * @description The About page (`/about`): renders the About copy from `src/content/legal`.
 */

import type { Metadata } from 'next';
import { InfoArticle } from '@/components/info/InfoArticle';
import { ABOUT } from '@/content/legal';

// Next.js reads this export for the page's <title> and description; the layout's title
// template turns it into "About | 1bar.".
export const metadata: Metadata = { title: ABOUT.label, description: ABOUT.intro };

export default function Page() {
  return <InfoArticle page={ABOUT} />;
}
