/**
 * @file src/app/arrange/page.tsx
 * @author Asifur Rahman
 * @description The Arrangement page (`/arrange`): from an 8-bar loop to a full track, with the
 * build and drop demo, tension techniques and transitions, automation, and call and response.
 */

import type { Metadata } from 'next';
import type { CSSProperties } from 'react';
import Link from 'next/link';
import { Section } from '@/components/ui/Section';
import { ArrangementTimeline } from '@/components/arrange/ArrangementTimeline';
import { AutomationMoves } from '@/components/arrange/AutomationMoves';
import { AutomationShapes } from '@/components/arrange/AutomationShapes';
import { BuildDemo } from '@/components/arrange/BuildDemo';
import { SnareRoll } from '@/components/arrange/SnareRoll';
import { BuildRecipes } from '@/components/arrange/BuildRecipes';
import { CallResponseChart } from '@/components/arrange/CallResponseChart';
import { CombinedExample } from '@/components/arrange/CombinedExample';
import { CardGrid, LessonBox, SubHeading } from '@/components/arrange/Cards';
import { TensionTable } from '@/components/arrange/TensionTable';
import { TransitionTable } from '@/components/arrange/TransitionTable';
import {
  AUTOMATION_SECTION,
  BUILD_SECTION,
  CALL_RESPONSE,
  DRAW_AUTOMATION,
  ELASTIC,
  LIVE_TECHNIQUES,
  LIVE_TECHNIQUES_INTRO,
  LIVE_TECHNIQUES_TITLE,
  LOOP_TO_TRACK,
  MOVES_INTRO,
  MOVES_TITLE,
  SHAPES_INTRO,
  SHAPES_TITLE,
  SIX_MOVES,
  TECHNIQUES,
  TECHNIQUES_TITLE,
  TENSION,
  TRANSITIONS_TITLE,
  WHAT_TO_AUTOMATE,
  WHAT_TO_AUTOMATE_TITLE,
} from '@/content/arrange';

export const metadata: Metadata = { title: 'Arrangement' };

export default function ArrangePage() {
  return (
    <>
      <section
        id="arrange"
        aria-labelledby="arrange-title"
        className="flex flex-col gap-7 pt-14 pb-14"
      >
        <div className="flex flex-col gap-4">
          <span
            className="tag self-start"
            style={{ '--tag': 'var(--color-blue)' } as CSSProperties}
          >
            {LOOP_TO_TRACK.tag}
          </span>
          <h1 id="arrange-title" className="text-[clamp(34px,5vw,52px)]">
            {LOOP_TO_TRACK.title}
          </h1>
          <p className="max-w-[62ch] text-[17px] text-dim">{LOOP_TO_TRACK.intro}</p>
        </div>
        <ArrangementTimeline />
        <SubHeading>{TECHNIQUES_TITLE}</SubHeading>
        <CardGrid cards={TECHNIQUES} />
        <LessonBox lesson={SIX_MOVES} />
      </section>

      <Section
        id="sections"
        tag={BUILD_SECTION.tag}
        tagColor="var(--color-violet)"
        title={BUILD_SECTION.title}
        intro={BUILD_SECTION.intro}
      >
        <BuildDemo />
        <SnareRoll />
        <BuildRecipes />
        <SubHeading id="tension">{TENSION.title}</SubHeading>
        <TensionTable />
        <SubHeading>{ELASTIC.title}</SubHeading>
        <p className="-mt-3 max-w-[62ch] text-dim">{ELASTIC.intro}</p>
        <CardGrid cards={ELASTIC.cards} min={270} />
        <SubHeading>{TRANSITIONS_TITLE}</SubHeading>
        <TransitionTable />
      </Section>

      <Section
        id="automation"
        tag={AUTOMATION_SECTION.tag}
        tagColor="var(--color-green)"
        title={AUTOMATION_SECTION.title}
        intro={AUTOMATION_SECTION.intro}
      >
        <LessonBox lesson={DRAW_AUTOMATION} />
        <SubHeading>{SHAPES_TITLE}</SubHeading>
        <p className="-mt-3 max-w-[62ch] text-dim">{SHAPES_INTRO}</p>
        <AutomationShapes />
        <SubHeading>{WHAT_TO_AUTOMATE_TITLE}</SubHeading>
        <CardGrid cards={WHAT_TO_AUTOMATE} />
        <SubHeading>{MOVES_TITLE}</SubHeading>
        <p className="-mt-3 max-w-[62ch] text-dim">{MOVES_INTRO}</p>
        <AutomationMoves label={MOVES_TITLE} />
        <SubHeading>{LIVE_TECHNIQUES_TITLE}</SubHeading>
        <p className="-mt-3 max-w-[62ch] text-dim">{LIVE_TECHNIQUES_INTRO}</p>
        <CardGrid cards={LIVE_TECHNIQUES} min={300} />
      </Section>

      <Section
        id="callresponse"
        tag={CALL_RESPONSE.tag}
        tagColor="var(--color-pink)"
        title={CALL_RESPONSE.title}
        intro={CALL_RESPONSE.intro}
      >
        <CallResponseChart />
        <CardGrid cards={CALL_RESPONSE.cards} as="h3" />
        <CombinedExample />
        <Link
          href={CALL_RESPONSE.link.href}
          className="self-start py-2 text-[15px] font-semibold text-amber underline-offset-4 hover:underline"
        >
          {CALL_RESPONSE.link.label}
        </Link>
      </Section>
    </>
  );
}
