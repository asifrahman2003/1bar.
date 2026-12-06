/**
 * @file src/app/contact/page.tsx
 * @author Asifur Rahman
 * @description The Contact page (`/contact`): the Contact copy from `src/content/legal`, with the
 * contact form below it.
 */

import type { Metadata } from 'next';
import { ContactForm } from '@/components/info/ContactForm';
import { InfoArticle } from '@/components/info/InfoArticle';
import { CONTACT } from '@/content/legal';

export const metadata: Metadata = { title: CONTACT.label, description: CONTACT.intro };

export default function Page() {
  return (
    <InfoArticle page={CONTACT}>
      <ContactForm />
    </InfoArticle>
  );
}
