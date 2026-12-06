/**
 * @file src/app/master/page.tsx
 * @author Asifur Rahman
 * @description The Finishing and mastering page (`/master`): finish the mix, a master chain in
 * Live, loudness targets, export settings, a final checklist and mastering tips.
 */

import type { Metadata } from 'next';
import { ExportSettings } from '@/components/master/ExportSettings';
import { FinalChecklist } from '@/components/master/FinalChecklist';
import { FinishSteps, ProcessLine } from '@/components/master/FinishSteps';
import { LoudnessPrimer, LoudnessTable } from '@/components/master/Loudness';
import { MasterChain } from '@/components/master/MasterChain';
import { TipGrid } from '@/components/sampling/TipGrid';
import { Section } from '@/components/ui/Section';
import {
  CHAIN_INTRO,
  CHECKLIST_INTRO,
  EXPORT_INTRO,
  FINISH_INTRO,
  LOUDNESS_INTRO,
  MASTER_PAGE,
  MASTER_TIPS,
  TIPS_INTRO,
} from '@/content/master';

export const metadata: Metadata = {
  title: MASTER_PAGE.title,
  description: MASTER_PAGE.description,
};

export default function MasterPage() {
  return (
    <>
      {/* Like the other pages, it opens on the first section, so the page title is for screen readers. */}
      <h1 className="sr-only">{MASTER_PAGE.title}</h1>

      <div className="pt-10">
        <ProcessLine />
      </div>

      <Section
        id="finish"
        tag="Finish"
        tagColor="var(--color-green)"
        title={FINISH_INTRO.title}
        intro={FINISH_INTRO.intro}
      >
        <FinishSteps />
      </Section>

      <Section
        id="chain"
        tag="Master chain"
        tagColor="var(--color-amber)"
        title={CHAIN_INTRO.title}
        intro={CHAIN_INTRO.intro}
      >
        <MasterChain />
      </Section>

      <Section
        id="loudness"
        tag="Loudness"
        tagColor="var(--color-blue)"
        title={LOUDNESS_INTRO.title}
        intro={LOUDNESS_INTRO.intro}
      >
        <LoudnessPrimer />
        <LoudnessTable />
      </Section>

      <Section
        id="export"
        tag="Export"
        tagColor="var(--color-violet)"
        title={EXPORT_INTRO.title}
        intro={EXPORT_INTRO.intro}
      >
        <ExportSettings />
      </Section>

      <Section
        id="checklist"
        tag="Checklist"
        tagColor="var(--color-lime)"
        title={CHECKLIST_INTRO.title}
        intro={CHECKLIST_INTRO.intro}
      >
        <FinalChecklist />
      </Section>

      <Section
        id="tips"
        tag="Tips"
        tagColor="var(--color-pink)"
        title={TIPS_INTRO.title}
        intro={TIPS_INTRO.intro}
      >
        <TipGrid tips={MASTER_TIPS} label="Mastering tips" />
      </Section>
    </>
  );
}
