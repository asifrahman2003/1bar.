/**
 * @file src/components/ui/OptionButton.tsx
 * @author Asifur Rahman
 * @description The small toggle button used for every picker on the site. Exports OptionButton.
 */

import type { CSSProperties, ReactNode } from 'react';

interface OptionButtonProps {
  on: boolean;
  onClick: () => void;
  children: ReactNode;
  /** Colour when selected. Defaults to amber. */
  color?: string;
  mono?: boolean;
  label?: string;
}

/** Small toggle button used for every picker on the site. */
export function OptionButton({ on, onClick, children, color, mono, label }: OptionButtonProps) {
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={label}
      onClick={onClick}
      className={`opt ${mono ? 'opt-key' : ''}`}
      style={color ? ({ '--on': color } as CSSProperties) : undefined}
    >
      {children}
    </button>
  );
}
