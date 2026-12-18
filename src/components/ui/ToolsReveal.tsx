/**
 * @file src/components/ui/ToolsReveal.tsx
 * @author Asifur Rahman
 * @description An animated open and close for a block of editing tools, and the button that drives
 * it. Exports ToolsReveal and RevealToggle.
 */
'use client';

import type { ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { EASE_OUT } from '@/components/motion/Reveal';

interface ToolsRevealProps {
  open: boolean;
  /** Target of the toggle's aria-controls. */
  id: string;
  children: ReactNode;
}

/**
 * Opens and closes a block of tools with a short height and fade, instantly
 * under reduced motion. The same reveal as the Bass page's "Edit this bassline".
 */
export function ToolsReveal({ open, id, children }: ToolsRevealProps) {
  const reduce = useReducedMotion();
  return (
    // The id stays on a box with no layout of its own, so the toggle's aria-controls always
    // points at an element, even while the tools are closed and unmounted.
    <div id={id} className="contents">
      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            key="tools"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.28, ease: EASE_OUT }}
            // flex-none: in a scrolling v3 Panel body it would otherwise shrink to nothing.
            className="-mx-1 flex-none overflow-hidden px-1"
          >
            <div className="py-1">{children}</div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

interface RevealToggleProps {
  open: boolean;
  onToggle: () => void;
  /** Space-separated ids of the blocks it opens. */
  controls: string;
  openLabel: string;
  closeLabel: string;
  /** Border colour while open. */
  color: string;
}

/** The button that opens a ToolsReveal: "Edit this loop" / "Done editing". */
export function RevealToggle({
  open,
  onToggle,
  controls,
  openLabel,
  closeLabel,
  color,
}: RevealToggleProps) {
  return (
    <button
      type="button"
      className="opt"
      aria-expanded={open}
      aria-controls={controls}
      style={open ? { borderColor: color } : undefined}
      onClick={onToggle}
    >
      {open ? closeLabel : openLabel}
    </button>
  );
}
