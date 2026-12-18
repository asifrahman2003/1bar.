/**
 * @file src/app/(app)/bass/page.tsx
 * @author Asifur Rahman
 * @description The Bass page (`/bass`): the bassline builder, which notes to play, how kick and
 * bass share the low end, bass sounds, and a bass mix checklist, one view each (`?view=`).
 */

import type { Metadata } from 'next';
import { BassPage } from '@/components/bass/BassPage';

export const metadata: Metadata = { title: 'Bass' };

export default function Page() {
  return <BassPage />;
}
