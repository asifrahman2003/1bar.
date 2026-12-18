/**
 * @file src/app/(app)/master/page.tsx
 * @author Asifur Rahman
 * @description The Finishing and mastering page (`/master`): a master chain in Live after finishing
 * the mix, loudness targets, export settings, a final checklist and mastering tips, one view each
 * (`?view=`).
 */

import type { Metadata } from 'next';
import { MasterPage } from '@/components/master/MasterPage';
import { MASTER_PAGE } from '@/content/master';

export const metadata: Metadata = {
  title: MASTER_PAGE.title,
  description: MASTER_PAGE.description,
};

export default function Page() {
  return <MasterPage />;
}
