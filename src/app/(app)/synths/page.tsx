/**
 * @file src/app/(app)/synths/page.tsx
 * @author Asifur Rahman
 * @description The Synths page (`/synths`): a playable synth broken into modules, waveforms, sound
 * roles, Live's instruments, synth types and a frequency map, one view each (`?view=`).
 */

import type { Metadata } from 'next';
import { SynthsPage } from '@/components/synths/SynthsPage';

export const metadata: Metadata = { title: 'Synths' };

export default function Page() {
  return <SynthsPage />;
}
