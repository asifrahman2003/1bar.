/**
 * @file src/components/arrange/Cards.tsx
 * @author Asifur Rahman
 * @description Shared building blocks for the Arrange page: SourceCard, CardGrid, StepList,
 * LessonBox and SubHeading. None of them holds state, so they need no 'use client'.
 */
import { SOURCE_LABEL, type Card, type Lesson, type Step } from '@/content/arrange';

type Heading = 'h3' | 'h4';

/** A tip card labelled with where it came from: the owner's notes (amber) or added (blue). */
export function SourceCard({ card, as: H = 'h4' }: { card: Card; as?: Heading }) {
  return (
    <article className="flex flex-col gap-2.5 rounded-[4px] border border-line bg-panel p-5">
      <span
        className={`font-mono text-[12px] tracking-[0.1em] ${card.source === 'notes' ? 'text-amber' : 'text-blue'}`}
      >
        {SOURCE_LABEL[card.source]}
      </span>
      <H className="text-[19px]">{card.title}</H>
      <p className="text-[15px] text-dim">{card.body}</p>
    </article>
  );
}

/** A responsive grid of tip cards that never overflows a phone screen. */
export function CardGrid({
  cards,
  min = 340,
  as,
}: {
  cards: readonly Card[];
  min?: number;
  as?: Heading;
}) {
  return (
    <div
      className="grid gap-2"
      style={{ gridTemplateColumns: `repeat(auto-fit, minmax(min(${min}px, 100%), 1fr))` }}
    >
      {cards.map((c) => (
        <SourceCard key={c.title} card={c} as={as} />
      ))}
    </div>
  );
}

/** Numbered steps with a bold lead-in, as in the owner's lessons. */
export function StepList({ steps }: { steps: readonly Step[] }) {
  return (
    <ol className="flex flex-col gap-2.5">
      {steps.map((s, i) => (
        <li key={s.lead} className="flex gap-3">
          <span aria-hidden="true" className="font-mono font-bold text-amber">
            {i + 1}
          </span>
          <span>
            <strong className="font-semibold">{s.lead}</strong>{' '}
            <span className="text-dim">{s.body}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}

/** A lesson box: kicker, title and highlighted key line on the left, steps on the right. */
export function LessonBox({ lesson }: { lesson: Lesson }) {
  return (
    <div className="flex flex-wrap gap-8 rounded-[4px] border border-line bg-panel p-[22px]">
      <div className="flex min-w-0 flex-[1_1_260px] flex-col gap-2.5">
        <span className="font-mono text-[12px] tracking-[0.1em] text-amber">{lesson.kicker}</span>
        <h3 className="text-[26px]">{lesson.title}</h3>
        <p className="text-[15px]">
          <span className="hl">{lesson.highlight}</span>
        </p>
      </div>
      <div className="min-w-0 flex-[2_1_420px]">
        <StepList steps={lesson.steps} />
      </div>
    </div>
  );
}

/** Small heading for a group inside a page section. */
export function SubHeading({ id, children }: { id?: string; children: string }) {
  return (
    <h3 id={id} className="pt-4 text-[24px]">
      {children}
    </h3>
  );
}
