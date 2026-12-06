/**
 * @file src/app/sampling/page.tsx
 * @author Asifur Rahman
 * @description The Sampling and vocals page (`/sampling`): Simpler's modes and sampling tips,
 * turning an acapella into a hook, and recording and processing vocals.
 */

import type { Metadata } from 'next';
import { AcapellaSources, HookLesson, TrackPlaces } from '@/components/sampling/Acapella';
import { SimplerModes } from '@/components/sampling/SimplerModes';
import { TipGrid } from '@/components/sampling/TipGrid';
import { VocalChain } from '@/components/sampling/VocalChain';
import { Section } from '@/components/ui/Section';
import {
  ACAPELLA_INTRO,
  CHOP_TIPS,
  SAMPLING_INTRO,
  SAMPLING_TIPS,
  VOCAL_TIPS,
  VOCALS_INTRO,
} from '@/content/sampling';

export const metadata: Metadata = {
  title: 'Sampling and vocals',
  description:
    'Sampling techniques with Simpler, turning an acapella into a hook, and recording vocals in Ableton Live.',
};

const SUBHEAD = 'font-sans text-[20px] font-semibold tracking-normal';

export default function SamplingPage() {
  return (
    <>
      {/* The prototype opens straight on the first section, so the page title is for screen readers. */}
      <h1 className="sr-only">Sampling and vocals</h1>

      <Section
        id="sampling"
        tag="Sampling"
        tagColor="var(--color-yellow)"
        title={SAMPLING_INTRO.title}
        intro={SAMPLING_INTRO.intro}
      >
        <SimplerModes />
        <TipGrid tips={SAMPLING_TIPS} label="Sampling techniques" />
      </Section>

      <Section
        id="acapella"
        tag="Acapellas"
        tagColor="var(--color-pink)"
        title={ACAPELLA_INTRO.title}
        intro={ACAPELLA_INTRO.intro}
      >
        <h3 className={SUBHEAD}>Where acapellas come from</h3>
        <AcapellaSources />

        <HookLesson />

        <h3 className={SUBHEAD}>Things to do with a vocal chop</h3>
        <TipGrid tips={CHOP_TIPS} label="Things to do with a vocal chop" heading="h4" />

        <h3 className={SUBHEAD}>Where it goes in the track</h3>
        <TrackPlaces />
      </Section>

      <Section
        id="vocals"
        tag="Vocals"
        tagColor="var(--color-blue)"
        title={VOCALS_INTRO.title}
        intro={VOCALS_INTRO.intro}
      >
        <VocalChain />
        <TipGrid tips={VOCAL_TIPS} label="Vocal techniques" />
      </Section>
    </>
  );
}
