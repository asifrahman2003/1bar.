/**
 * @file src/app/(site)/page.tsx
 * @author Asifur Rahman
 * @description The landing page (`/`): the framed hero with the exploded synth, the stages of a
 * track, every tool by group, three tools at work, how it sits next to Live, the questions and
 * the closing call to action.
 */

import {
  FitsLive,
  Hero,
  Questions,
  SeeItWorkSection,
  StagesStrip,
  StartCta,
  ToolGroups,
} from '@/components/landing/Landing';

// No `metadata` export: the landing tab uses the root layout's default title.
export default function HomePage() {
  return (
    <>
      <Hero />
      <StagesStrip />
      <ToolGroups />
      <SeeItWorkSection />
      <FitsLive />
      <Questions />
      <StartCta />
    </>
  );
}
