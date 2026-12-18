/**
 * @file src/app/(app)/reference/page.tsx
 * @author Asifur Rahman
 * @description The Reference page (`/reference`): drop in a reference track and your bounce, then
 * compare them, and read the spectrum, loudness (with tempo and key) and sections, one view each
 * (`?view=`).
 */

import type { Metadata } from 'next';
import { ReferencePage } from '@/components/reference/ReferencePage';
import { REFERENCE_PAGE } from '@/content/reference';

export const metadata: Metadata = {
  title: REFERENCE_PAGE.title,
  description: REFERENCE_PAGE.description,
};

export default function Page() {
  return <ReferencePage />;
}
