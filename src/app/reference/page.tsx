/**
 * @file src/app/reference/page.tsx
 * @author Asifur Rahman
 * @description The Reference page (`/reference`): drop in a reference track and your bounce, read
 * the analysis (tempo, loudness, key, sections), compare the two, and tips.
 */

import type { Metadata } from 'next';
import { Compare } from '@/components/reference/Compare';
import { DropSlots } from '@/components/reference/DropSlots';
import { Results } from '@/components/reference/Results';
import { InfoCards } from '@/components/ui/InfoCards';
import { Section } from '@/components/ui/Section';
import {
  ANALYSE_INTRO,
  COMPARE_INTRO,
  REFERENCE_PAGE,
  REFERENCE_TIPS,
  RESULTS_INTRO,
  TIPS_INTRO,
} from '@/content/reference';

export const metadata: Metadata = {
  title: REFERENCE_PAGE.title,
  description: REFERENCE_PAGE.description,
};

export default function ReferencePage() {
  return (
    <>
      <h1 className="sr-only">{REFERENCE_PAGE.title}</h1>

      <Section
        id="analyse"
        tag="Reference"
        tagColor="var(--color-amber)"
        title={ANALYSE_INTRO.title}
        intro={ANALYSE_INTRO.intro}
      >
        <DropSlots />
      </Section>

      <Section
        id="results"
        tag="Results"
        tagColor="var(--color-violet)"
        title={RESULTS_INTRO.title}
        intro={RESULTS_INTRO.intro}
      >
        <Results />
      </Section>

      <Section
        id="compare"
        tag="Compare"
        tagColor="var(--color-green)"
        title={COMPARE_INTRO.title}
        intro={COMPARE_INTRO.intro}
      >
        <Compare />
      </Section>

      <Section
        id="tips"
        tag="Tips"
        tagColor="var(--color-blue)"
        title={TIPS_INTRO.title}
        intro={TIPS_INTRO.intro}
      >
        <InfoCards cards={REFERENCE_TIPS} />
      </Section>
    </>
  );
}
