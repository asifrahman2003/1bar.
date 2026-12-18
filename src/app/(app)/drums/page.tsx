/**
 * @file src/app/(app)/drums/page.tsx
 * @author Asifur Rahman
 * @description The Drums page (`/drums`): drum styles on a playable sequencer with its mixer,
 * rhythm basics with demos, ways to build the drums, and percussion tips, one view each
 * (`?view=`).
 */

import type { Metadata } from 'next';
import { DrumsPage } from '@/components/drums/DrumsPage';

export const metadata: Metadata = { title: 'Drum patterns' };

export default function Page() {
  return <DrumsPage />;
}
