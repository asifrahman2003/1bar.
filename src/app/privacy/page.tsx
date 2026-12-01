import type { Metadata } from 'next';
import { InfoArticle } from '@/components/info/InfoArticle';
import { PRIVACY } from '@/content/legal';

export const metadata: Metadata = { title: PRIVACY.label, description: PRIVACY.intro };

export default function Page() {
  return <InfoArticle page={PRIVACY} dated />;
}
