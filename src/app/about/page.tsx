import type { Metadata } from 'next';
import { InfoArticle } from '@/components/info/InfoArticle';
import { ABOUT } from '@/content/legal';

export const metadata: Metadata = { title: ABOUT.label, description: ABOUT.intro };

export default function Page() {
  return <InfoArticle page={ABOUT} />;
}
