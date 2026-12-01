import type { Metadata } from 'next';
import { InfoArticle } from '@/components/info/InfoArticle';
import { TERMS } from '@/content/legal';

export const metadata: Metadata = { title: TERMS.label, description: TERMS.intro };

export default function Page() {
  return <InfoArticle page={TERMS} dated />;
}
