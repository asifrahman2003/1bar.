/**
 * @file src/components/ui/Panel.tsx
 * @author Asifur Rahman
 * @description A Live-style device panel: a dark title bar with a colour chip (drawn by the
 * `.panel-head` class in src/styles/v3.css). Exports Panel, the frame used by most widgets on the
 * site.
 */

import type { CSSProperties, ReactNode } from 'react';

interface PanelProps {
  title: string;
  /** Colour of the chip in the title bar. Any CSS colour or var(). */
  color?: string;
  /** Small mono text at the right of the title strip. */
  meta?: ReactNode;
  className?: string;
  bodyClassName?: string;
  children: ReactNode;
}

/** A Live-style device panel with a colour chip in its title bar. */
export function Panel({
  title,
  color,
  meta,
  className = '',
  bodyClassName = 'p-4 sm:p-5',
  children,
}: PanelProps) {
  return (
    <section className={`panel ${className}`} aria-label={title}>
      <div
        className="panel-head"
        style={color ? ({ '--head': color } as CSSProperties) : undefined}
      >
        <span>{title}</span>
        {meta ? (
          <span className="ml-auto font-mono text-[11px] font-medium uppercase tracking-wide">
            {meta}
          </span>
        ) : null}
      </div>
      <div className={bodyClassName}>{children}</div>
    </section>
  );
}
