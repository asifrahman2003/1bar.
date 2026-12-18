/**
 * @file src/app/(site)/contact/page.tsx
 * @author Asifur Rahman
 * @description The Contact page (`/contact`): the Contact copy from `src/content/legal`, with the
 * contact form under the header and the page's sections as cards in the column beside it.
 */

import type { Metadata } from 'next';
import { ContactForm } from '@/components/info/ContactForm';
import { BlockCard, InfoArticle } from '@/components/info/InfoArticle';
import { CONTACT } from '@/content/legal';

export const metadata: Metadata = { title: CONTACT.label, description: CONTACT.intro };

// "Useful to include" and "How it works" stack under the email box beside the form, so the
// side column ends about where the form does and no card sits alone in a row.
export default function Page() {
  return (
    <InfoArticle page={CONTACT}>
      <ContactForm
        side={CONTACT.blocks.map((block) => (
          <BlockCard key={block.heading} block={block} color={CONTACT.tagColor} />
        ))}
      />
    </InfoArticle>
  );
}
