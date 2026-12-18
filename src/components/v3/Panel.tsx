/**
 * @file src/components/v3/Panel.tsx
 * @author Asifur Rahman
 * @description The v3 device panel (title bar with a colour chip, scrolling body), plus Label
 * and Field for small labelled parts inside one.
 */

import { useId, type ReactNode } from 'react';
import { cx } from './cx';

/**
 * A device panel: 30px title bar with a colour chip, hairline border, 4px radius.
 * On desktop the body scrolls inside the panel, so the page itself never scrolls.
 *
 *   <Panel title="Bassline" color="var(--color-orange)" meta="DEEP LOOP · A MINOR"
 *          actions={<Button size="sm" icon="download">.mid</Button>}>
 */
export function Panel({
  title,
  color,
  meta,
  actions,
  children,
  padded = true,
  grow = false,
  scroll = true,
  className,
  bodyClassName,
}: {
  title: ReactNode;
  /** Chip colour. Use the track/clip colour this panel is about, or leave grey. */
  color?: string;
  /** Short mono text on the right of the title bar. */
  meta?: ReactNode;
  /** Small controls on the right of the title bar. */
  actions?: ReactNode;
  children?: ReactNode;
  padded?: boolean;
  /** Take the remaining height of the column. */
  grow?: boolean;
  scroll?: boolean;
  className?: string;
  bodyClassName?: string;
}) {
  const id = useId();
  return (
    <section
      aria-labelledby={id}
      className={cx(
        'flex min-h-0 min-w-0 flex-col overflow-hidden rounded border border-line bg-panel',
        grow && 'flex-1',
        className,
      )}
    >
      <header className="flex h-[30px] flex-none items-center gap-2 border-b border-line bg-head px-3">
        <span
          aria-hidden="true"
          className="h-2 w-2 flex-none rounded-[2px]"
          style={{ background: color ?? 'var(--color-faint)' }}
        />
        <h2 id={id} className="truncate text-[12.5px] font-semibold tracking-normal text-ink">
          {title}
        </h2>
        {meta && (
          <span className="ml-auto truncate font-mono text-[11px] uppercase tracking-[0.04em] text-faint">
            {meta}
          </span>
        )}
        {actions && (
          <span className={cx('flex flex-none items-center gap-1', !meta && 'ml-auto')}>
            {actions}
          </span>
        )}
      </header>
      <div
        className={cx(
          'flex min-h-0 flex-1 flex-col gap-3.5',
          padded && 'p-3.5',
          scroll && 'v3-scroll',
          bodyClassName,
        )}
      >
        {children}
      </div>
    </section>
  );
}

/** Uppercase label for a group of controls inside a panel. */
export function Label({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx('v3-label', className)}>{children}</div>;
}

/** A row of a label on the left and controls on the right. */
export function Field({ label, children }: { label: ReactNode; children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <span className="v3-label">{label}</span>
      <div className="flex flex-wrap items-center gap-1.5">{children}</div>
    </div>
  );
}
