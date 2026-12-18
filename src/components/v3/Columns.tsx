/**
 * @file src/components/v3/Columns.tsx
 * @author Asifur Rahman
 * @description The v3 working area under the page header: browser · workspace · guide columns.
 * Exports Columns.
 */

import type { ReactNode } from 'react';

/**
 * The working area under the page header: browser · workspace · guide.
 * Leave out `browser` or `guide` for two columns. Widths and the responsive
 * behaviour live in v3.css (.v3-cols).
 */
export function Columns({
  browser,
  guide,
  browserLast = false,
  reading = false,
  children,
}: {
  browser?: ReactNode;
  guide?: ReactNode;
  /** On phones, stack the browser after the workspace and guide (a note's text comes first). */
  browserLast?: boolean;
  /**
   * A reading page (a note): from 1180px to 1599px the guide column is hidden, so the text gets
   * its width. The page must then show the guide's content elsewhere (in the browser column).
   */
  reading?: boolean;
  children: ReactNode;
}) {
  const layout =
    browser && guide
      ? 'full'
      : guide
        ? 'workspace-guide'
        : browser
          ? 'browser-workspace'
          : 'workspace';
  return (
    <div
      className="v3-cols"
      data-layout={layout}
      data-browser={browserLast ? 'last' : undefined}
      data-reading={reading ? '' : undefined}
    >
      {browser && (
        <div className="v3-col" data-slot="browser">
          {browser}
        </div>
      )}
      <div className="v3-col" data-slot="workspace">
        {children}
      </div>
      {guide && (
        <aside className="v3-col" data-slot="guide" aria-label="Guide">
          {guide}
        </aside>
      )}
    </div>
  );
}
