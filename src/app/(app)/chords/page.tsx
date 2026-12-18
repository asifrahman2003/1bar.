/**
 * @file src/app/(app)/chords/page.tsx
 * @author Asifur Rahman
 * @description The Chords and scales page (`/chords`): the chord finder, starting loops, the loop
 * builder, the circle of thirds, the melody sketch, MIDI effects and the scale chart, one view
 * each (`?view=`).
 */

import type { Metadata } from 'next';
import { ChordsPage } from '@/components/chords/ChordsPage';

export const metadata: Metadata = { title: 'Chords and scales' };

export default function Page() {
  return <ChordsPage />;
}
