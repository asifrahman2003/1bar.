/**
 * @file src/app/(app)/play/page.tsx
 * @author Asifur Rahman
 * @description The Play page (`/play`): play a chord on a MIDI instrument and see its name, its
 * number in your key and the chords of the key, record a take as a .mid clip, and tips for
 * taking it into Live, one view each (`?view=`).
 */

import type { Metadata } from 'next';
import { PlayPage } from '@/components/play/PlayPage';

export const metadata: Metadata = { title: 'Play' };

export default function Page() {
  return <PlayPage />;
}
