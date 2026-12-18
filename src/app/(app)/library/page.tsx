/**
 * @file src/app/(app)/library/page.tsx
 * @author Asifur Rahman
 * @description The Browser and samples page (`/library`): a map of Live's browser, where to find
 * samples and how licences work, and the places for your own files, one view each (`?view=`).
 */

import type { Metadata } from 'next';
import { LibraryPage } from '@/components/library/LibraryPage';

export const metadata: Metadata = { title: 'Browser and samples' };

export default function Page() {
  return <LibraryPage />;
}
