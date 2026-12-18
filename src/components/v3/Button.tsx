/**
 * @file src/components/v3/Button.tsx
 * @author Asifur Rahman
 * @description v3 buttons: Button (default, primary or ghost; `pressed` for toggles) and
 * IconButton. Exports Button, IconButton and variantClass.
 */

import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cx } from './cx';
import { Icon, type AnyIcon } from './Icon';

export type ButtonVariant = 'default' | 'primary' | 'ghost';

const BASE =
  'v3-btn inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded border font-medium disabled:opacity-50';

const SIZES = {
  sm: 'h-7 px-2.5 text-[12.5px]',
  md: 'h-[30px] px-3 text-[13px]',
  lg: 'h-9 px-3.5 text-[13.5px]',
} as const;

/**
 * default: raised grey. primary: amber, one per panel at most.
 * Pass `pressed` for toggles ("Chords", "Duck under kick"): on = amber tint.
 * The hover brightening and the press dip come from .v3-btn (src/styles/v3.css).
 */
export function variantClass(variant: ButtonVariant, pressed?: boolean): string {
  if (variant === 'primary') return 'border-amber bg-amber font-semibold text-on-amber';
  if (pressed) return 'border-amber-line bg-amber-tint text-amber-text';
  if (variant === 'ghost')
    return 'border-transparent bg-transparent text-dim hover:bg-raised hover:text-ink';
  return 'border-line-strong bg-raised text-ink hover:border-faint/60';
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: keyof typeof SIZES;
  /** Makes it a toggle: sets aria-pressed and the "on" look. */
  pressed?: boolean;
  icon?: AnyIcon;
  children?: ReactNode;
}

export function Button({
  variant = 'default',
  size = 'md',
  pressed,
  icon,
  className,
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      aria-pressed={pressed}
      className={cx(BASE, SIZES[size], variantClass(variant, pressed), className)}
      {...rest}
    >
      {icon && <Icon name={icon} size={size === 'sm' ? 13 : 14} />}
      {children}
    </button>
  );
}

/** Square icon-only button. `label` is required: it is the accessible name. */
export function IconButton({
  icon,
  label,
  pressed,
  size = 30,
  className,
  ...rest
}: Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> & {
  icon: AnyIcon;
  label: string;
  pressed?: boolean;
  size?: number;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      style={{ width: size, height: size }}
      className={cx(
        'v3-btn grid flex-none place-items-center rounded border',
        pressed
          ? 'border-amber-line bg-amber-tint text-amber-text'
          : 'border-line-strong bg-transparent text-dim hover:bg-raised hover:text-ink',
        className,
      )}
      {...rest}
    >
      <Icon name={icon} size={15} />
    </button>
  );
}
