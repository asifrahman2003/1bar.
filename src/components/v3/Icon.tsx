/**
 * @file src/components/v3/Icon.tsx
 * @author Asifur Rahman
 * @description The v3 stroke icons (pages, search, collapse, download…) and the filled
 * transport glyphs. Exports Icon, PlayGlyph and StopGlyph.
 */

import type { IconName } from '@/content/site';

/** Stroke icons drawn on a 24×24 grid, 1.6px lines. Decorative: always aria-hidden. */
const PATHS: Record<IconName | ExtraIcon, React.ReactNode> = {
  chords: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="1.5" />
      <path d="M8 5v8M12 5v8M16 5v8" />
    </>
  ),
  drums: (
    <>
      <ellipse cx="12" cy="8" rx="8" ry="3" />
      <path d="M4 8v8c0 1.7 3.6 3 8 3s8-1.3 8-3V8" />
    </>
  ),
  bass: <path d="M3 15c2 0 2-6 4.5-6S10 18 12.5 18 15 6 17.5 6 19 12 21 12" />,
  synths: <path d="M3 12c2-6 4-6 6 0s4 6 6 0 4-6 6 0" />,
  play: (
    <>
      <rect x="3" y="7" width="18" height="10" rx="1.5" />
      <path d="M7 11h.01M11 11h.01M15 11h.01M8 14h8" />
    </>
  ),
  arrange: <path d="M4 6h7M4 12h11M4 18h16" />,
  sampling: (
    <>
      <rect x="9" y="3" width="6" height="11" rx="3" />
      <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
    </>
  ),
  mix: (
    <>
      <path d="M6 4v16M12 4v16M18 4v16" />
      <path d="M4 15h4M10 8h4M16 12h4" />
    </>
  ),
  master: (
    <>
      <path d="M4 17a8 8 0 1 1 16 0" />
      <path d="M12 17l4-5" />
    </>
  ),
  reference: <path d="M3 20V10M8 20V5M13 20v-8M18 20V8" />,
  devices: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="1.5" />
      <circle cx="8.5" cy="11" r="2.2" />
      <circle cx="15.5" cy="11" r="2.2" />
      <path d="M7 16.5h3M14 16.5h3" />
    </>
  ),
  library: <path d="M3 7h6l2 2h10v10H3z" />,
  notes: (
    <>
      <path d="M6 3h9l4 4v14H6z" />
      <path d="M9 12h7M9 16h7" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="6" />
      <path d="M20 20l-4.5-4.5" />
    </>
  ),
  panel: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="1.5" />
      <path d="M15 4v16" />
    </>
  ),
  collapse: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="1.5" />
      <path d="M9 4v16M15 10l-2 2 2 2" />
    </>
  ),
  expand: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="1.5" />
      <path d="M9 4v16M13 10l2 2-2 2" />
    </>
  ),
  // The arrow is its own group so it can dip on hover (.v3-arrow-d) while the tray stays put.
  download: (
    <>
      <g className="v3-arrow-d">
        <path d="M12 4v11M7 10l5 5 5-5" />
      </g>
      <path d="M5 20h14" />
    </>
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  minus: <path d="M5 12h14" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  check: <path d="M5 12l5 5 9-10" />,
  loop: (
    <>
      <path d="M17 2l3 3-3 3" />
      <path d="M4 11V9a4 4 0 0 1 4-4h12M7 22l-3-3 3-3" />
      <path d="M20 13v2a4 4 0 0 1-4 4H4" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5M12 8h.01" />
    </>
  ),
};

type ExtraIcon =
  | 'search'
  | 'panel'
  | 'collapse'
  | 'expand'
  | 'download'
  | 'plus'
  | 'minus'
  | 'close'
  | 'check'
  | 'loop'
  | 'info';

export type AnyIcon = IconName | ExtraIcon;

export function Icon({
  name,
  size = 16,
  strokeWidth = 1.6,
  className,
}: {
  name: AnyIcon;
  size?: number;
  strokeWidth?: number;
  className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {PATHS[name]}
    </svg>
  );
}

/** Filled transport glyphs. */
export function PlayGlyph({ size = 12 }: { size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 12 12">
      <path d="M2 1l9 5-9 5z" fill="currentColor" />
    </svg>
  );
}
export function StopGlyph({ size = 11 }: { size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 12 12">
      <rect x="1" y="1" width="10" height="10" fill="currentColor" />
    </svg>
  );
}
