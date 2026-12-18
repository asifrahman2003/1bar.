/**
 * @file src/app/(site)/privacy/page.tsx
 * @author Asifur Rahman
 * @description The Privacy page (`/privacy`): renders the dated privacy policy from
 * `src/content/legal`.
 */

import type { Metadata } from 'next';
import { InfoArticle } from '@/components/info/InfoArticle';
import { PRIVACY } from '@/content/legal';

export const metadata: Metadata = { title: PRIVACY.label, description: PRIVACY.intro };

export default function Page() {
  return <InfoArticle page={PRIVACY} dated />;
}
