/**
 * @file src/components/ui/Section.tsx
 * @author Asifur Rahman
 * @description A page section with the small coloured tag, a heading and an intro line. Exports
 * Section, which also reveals its heading and content on scroll.
 */

import type { CSSProperties, ReactNode } from 'react';
import { Reveal } from '@/components/motion/Reveal';

interface SectionProps {
  id: string;
  tag?: string;
  tagColor?: string;
  title: string;
  intro?: ReactNode;
  children: ReactNode;
}

/** A page section with the small coloured tag, a heading and an intro line. */
export function Section({ id, tag, tagColor, title, intro, children }: SectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="flex flex-col gap-5 py-10 sm:gap-7 sm:py-14"
    >
      <Reveal className="flex flex-col gap-4">
        {tag ? (
          <span
            className="tag self-start"
            style={tagColor ? ({ '--tag': tagColor } as CSSProperties) : undefined}
          >
            {tag}
          </span>
        ) : null}
        <h2 id={`${id}-title`} className="text-[clamp(30px,4vw,44px)]">
          {title}
        </h2>
        {intro ? <p className="max-w-[62ch] text-[17px] text-dim">{intro}</p> : null}
      </Reveal>
      <Reveal contents>{children}</Reveal>
    </section>
  );
}
