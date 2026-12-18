/**
 * @file src/components/landing/Faq.tsx
 * @author Asifur Rahman
 * @description The home page's questions: each answer slides open and closed under its question.
 * The first one starts open. Exports Faq.
 */
'use client';

import { motion, useReducedMotion } from 'motion/react';
import { useId, useState } from 'react';
import { EASE_OUT } from '@/components/motion/Reveal';
import { QUESTIONS } from '@/content/landing';

export function Faq() {
  const [open, setOpen] = useState<ReadonlySet<number>>(() => new Set([0]));
  const reduce = useReducedMotion();
  const base = useId();
  const toggle = (i: number) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (!next.delete(i)) next.add(i);
      return next;
    });

  return (
    <div className="border-b border-line">
      {QUESTIONS.items.map(([q, a], i) => {
        const isOpen = open.has(i);
        const id = `${base}-${i}`;
        return (
          <div key={q} className="border-t border-line">
            <h3 className="text-[16px] font-semibold tracking-normal">
              {/* The ring is drawn inside the button, so it hugs the row instead of spilling
                  past the column and over the hairlines. */}
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={id}
                onClick={() => toggle(i)}
                className="flex min-h-11 w-full items-center gap-3 rounded-[3px] px-2 py-3.5 text-left text-ink hover:text-amber-text focus-visible:outline-offset-[-2px]"
              >
                {q}
                <span
                  aria-hidden="true"
                  className={`ml-auto font-mono text-[16px] text-faint motion-safe:transition-transform motion-safe:duration-200 ${isOpen ? 'rotate-45' : ''}`}
                >
                  +
                </span>
              </button>
            </h3>
            {/* Always in the page, so the answers are in the server HTML; inert while closed, so
                a closed answer is neither read out nor reachable with Tab. */}
            <motion.div
              id={id}
              initial={false}
              animate={isOpen ? { height: 'auto', opacity: 1 } : { height: 0, opacity: 0 }}
              transition={{ duration: reduce ? 0 : 0.28, ease: EASE_OUT }}
              inert={!isOpen}
              className="overflow-hidden"
            >
              <p className="max-w-[64ch] pr-9 pl-2 pb-[18px] text-[15px] leading-relaxed text-dim">
                {a}
              </p>
            </motion.div>
          </div>
        );
      })}
    </div>
  );
}
