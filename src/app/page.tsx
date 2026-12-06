/**
 * @file src/app/page.tsx
 * @author Asifur Rahman
 * @description The home page (`/`): the hero with playable pads, the page cards, the process
 * stages, a digest of the notes and the lessons.
 */

import Link from 'next/link';
import type { CSSProperties } from 'react';
import { Hero } from '@/components/home/Hero';
import { Lessons } from '@/components/home/Lessons';
import { NotesDigest } from '@/components/home/NotesDigest';
import { PageCards } from '@/components/home/PageCards';
import { ProcessStages } from '@/components/home/ProcessStages';
import { Reveal } from '@/components/motion/Reveal';
import { Section } from '@/components/ui/Section';
import { LESSONS_SECTION, NOTES_SECTION, PROCESS_SECTION } from '@/content/home';

// A server component, like every page: the interactive parts (Hero, ProcessStages…) are client
// components inside it. No `metadata` export: the home tab uses the layout's default title.
export default function HomePage() {
  return (
    <>
      <div className="flex flex-col gap-10 pt-10">
        <Hero />
        <Reveal>
          <PageCards />
        </Reveal>
      </div>

      <Section
        id="process"
        tag={PROCESS_SECTION.tag}
        tagColor="var(--color-green)"
        title={PROCESS_SECTION.title}
        intro={PROCESS_SECTION.intro}
      >
        <ProcessStages />
      </Section>

      {/* Like Section, with the "Open all notes" link at the right of the heading. */}
      <section aria-labelledby="notes-title" id="notes" className="flex flex-col gap-7 py-14">
        <Reveal className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-4">
            <span
              className="tag self-start"
              style={{ '--tag': 'var(--color-violet)' } as CSSProperties}
            >
              {NOTES_SECTION.tag}
            </span>
            <h2 id="notes-title" className="text-[clamp(30px,4vw,44px)]">
              {NOTES_SECTION.title}
            </h2>
          </div>
          <Link
            href={NOTES_SECTION.link.href}
            className="py-3 text-[15px] font-semibold text-amber underline underline-offset-2 hover:text-[#FFD27A]"
          >
            {NOTES_SECTION.link.label}
          </Link>
        </Reveal>
        <Reveal contents>
          <NotesDigest />
        </Reveal>
      </section>

      <Section
        id="lessons"
        tag={LESSONS_SECTION.tag}
        title={LESSONS_SECTION.title}
        intro={LESSONS_SECTION.intro}
      >
        <Lessons />
      </Section>
    </>
  );
}
