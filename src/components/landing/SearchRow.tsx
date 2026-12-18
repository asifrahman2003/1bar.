/**
 * @file src/components/landing/SearchRow.tsx
 * @author Asifur Rahman
 * @description The home page's extra row under Keep in "Every tool, one screen each": it looks
 * like the tool rows above it and opens the site search. Exports SearchRow.
 */
'use client';

import { useSyncExternalStore } from 'react';
import { Icon } from '@/components/v3/Icon';
import { loadSearchIndex } from '@/components/search/loadSearchIndex';
import { TOOL_GROUPS } from '@/content/landing';
import { useSearch } from '@/store/search';

const noSubscribe = () => () => {};
const isApple = () => /Mac|iPhone|iPad/.test(navigator.platform);

/** `className` is the tool rows' own, so this row matches them exactly. */
export function SearchRow({ className }: { className: string }) {
  // The server cannot know the keyboard: it renders "Ctrl K", and Macs swap to "⌘K" on hydration.
  const apple = useSyncExternalStore(noSubscribe, isApple, () => false);
  // Start fetching the index as soon as someone reaches for the row.
  const warm = () => void loadSearchIndex().catch(() => {});
  return (
    <li>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-keyshortcuts="Control+K Meta+K /"
        onClick={() => useSearch.getState().setOpen(true)}
        onPointerEnter={warm}
        onFocus={warm}
        className={`${className} w-full text-left`}
      >
        <span className="flex text-faint">
          <Icon name="search" />
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <b className="text-[14.5px] font-semibold min-[900px]:truncate">
            {TOOL_GROUPS.search.label}
          </b>
          <span className="text-[13px] text-dim min-[900px]:truncate">
            {TOOL_GROUPS.search.text}
          </span>
        </span>
        <kbd aria-hidden="true" className="font-mono text-[11px] text-faint">
          {apple ? '⌘K' : 'Ctrl K'}
        </kbd>
      </button>
    </li>
  );
}
