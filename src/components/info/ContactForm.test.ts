/**
 * @file src/components/info/ContactForm.test.ts
 * @author Asifur Rahman
 * @description Vitest tests for mailtoLink in ContactForm.tsx: recipient, subject and body of the
 * generated email link.
 */

import { describe, expect, it } from 'vitest';
import { SITE } from '@/content/site';

const TO = 'contact@example.com';
import { mailtoLink } from './ContactForm';

const parse = (link: string) => {
  const url = new URL(link);
  return {
    to: url.pathname,
    subject: url.searchParams.get('subject'),
    body: url.searchParams.get('body'),
  };
};

describe('the contact form email', () => {
  it('goes to the owner, with the kind and page in the subject', () => {
    const m = parse(mailtoLink(TO, 'Problem', 'Drums', 'The swing knob does nothing.'));
    expect(m.to).toBe(TO);
    expect(m.subject).toBe('1bar. problem: Drums');
    expect(m.body).toBe(
      `The swing knob does nothing.\n\nPage: Drums\nVersion: ${SITE.version} ${SITE.stage}`,
    );
  });

  it('leaves the page out when none is given, and keeps line breaks', () => {
    const m = parse(mailtoLink(TO, 'Suggestion', '', 'Add trance.\nAnd techno chords.'));
    expect(m.subject).toBe('1bar. suggestion');
    expect(m.body).toBe(
      `Add trance.\nAnd techno chords.\n\nVersion: ${SITE.version} ${SITE.stage}`,
    );
  });
});
