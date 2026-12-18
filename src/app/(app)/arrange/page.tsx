/**
 * @file src/app/(app)/arrange/page.tsx
 * @author Asifur Rahman
 * @description The Arrangement page (`/arrange`): from an 8-bar loop to a full track, with the
 * build and drop demo, tension techniques and transitions, automation, and call and response,
 * one view each (`?view=`).
 */

import type { Metadata } from 'next';
import { ArrangePage } from '@/components/arrange/ArrangePage';

export const metadata: Metadata = { title: 'Arrangement' };

export default function Page() {
  return <ArrangePage />;
}
