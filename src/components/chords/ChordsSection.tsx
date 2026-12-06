/**
 * @file src/components/chords/ChordsSection.tsx
 * @author Asifur Rahman
 * @description A Chords page section whose heading can follow the key. Exports `ChordsSection`, a
 * variant of the shared `Section` layout that accepts a ReactNode title.
 */

import type { CSSProperties, ReactNode } from 'react';
import { Reveal } from '@/components/motion/Reveal';

interface ChordsSectionProps {
  id: string;
  tag: string;
  tagColor: string;
  /** Can hold client components, so the heading can follow the key. */
  title: ReactNode;
  intro?: ReactNode;
  children: ReactNode;
}

/**
 * The shared Section layout, for headings that change with the key
 * ("Starting loops in A Minor"). Section itself only takes a string title.
 */
export function ChordsSection({ id, tag, tagColor, title, intro, children }: ChordsSectionProps) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="flex flex-col gap-7 py-14">
      <Reveal className="flex flex-col gap-4">
        <span className="tag self-start" style={{ '--tag': tagColor } as CSSProperties}>
          {tag}
        </span>
        <h2 id={`${id}-title`} className="text-[clamp(30px,4vw,44px)]">
          {title}
        </h2>
        {intro ? <p className="max-w-[62ch] text-[17px] text-dim">{intro}</p> : null}
      </Reveal>
      <Reveal contents>{children}</Reveal>
    </section>
  );
}
