/**
 * @file src/app/(app)/mix/page.tsx
 * @author Asifur Rahman
 * @description The Mix page (`/mix`): a working mixer with sends and returns, EQ suggestions per
 * track, plugins and when to use them, and hardware that plugs into the DAW, one view each
 * (`?view=`).
 */

import type { Metadata } from 'next';
import { MixPage } from '@/components/mix/MixPage';

export const metadata: Metadata = {
  title: 'Mix',
  description:
    'A working mixer with sends and returns, EQ starting points for each track, free plugins to try, and hardware that plugs into Ableton Live.',
};

export default function Page() {
  return <MixPage />;
}
