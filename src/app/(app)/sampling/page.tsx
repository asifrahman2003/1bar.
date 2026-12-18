/**
 * @file src/app/(app)/sampling/page.tsx
 * @author Asifur Rahman
 * @description The Sampling and vocals page (`/sampling`): Simpler's modes and sampling tips,
 * turning an acapella into a hook, recording and processing vocals, and robot vocals, one view
 * each (`?view=`).
 */

import type { Metadata } from 'next';
import { SamplingPage } from '@/components/sampling/SamplingPage';

export const metadata: Metadata = {
  title: 'Sampling and vocals',
  description:
    'Sampling techniques with Simpler, turning an acapella into a hook, and recording vocals in Ableton Live.',
};

export default function Page() {
  return <SamplingPage />;
}
