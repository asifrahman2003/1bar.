/**
 * @file src/app/(site)/terms/page.tsx
 * @author Asifur Rahman
 * @description The Terms page (`/terms`): renders the dated terms of use from `src/content/legal`.
 */

import type { Metadata } from 'next';
import { InfoArticle } from '@/components/info/InfoArticle';
import { TERMS } from '@/content/legal';

export const metadata: Metadata = { title: TERMS.label, description: TERMS.intro };

export default function Page() {
  return <InfoArticle page={TERMS} dated />;
}
