/**
 * @file src/components/search/SearchTrigger.tsx
 * @author Asifur Rahman
 * @description A button that opens the site-wide search. `variant="button"` is the compact header
 * button, `variant="field"` looks like a search field and fills its container,
 * `variant="icon"` is always just the icon, and `variant="bar"` is the app control bar's field
 * (an icon below 1180px). Exports SearchTrigger.
 *
 * Styled like the v3 kit's control-bar search. It only flips the store; the dialog itself is
 * mounted once, in the root layout.
 */
'use client';

import { useSyncExternalStore } from 'react';
import { SEARCH_COPY } from '@/content/search';
import { useSearch } from '@/store/search';
import { Icon } from '@/components/v3/Icon';
import { loadSearchIndex } from './loadSearchIndex';

interface SearchTriggerProps {
  variant?: 'button' | 'field' | 'icon' | 'bar';
  className?: string;
}

const noSubscribe = () => () => {};
const isApple = () => /Mac|iPhone|iPad/.test(navigator.platform);

/**
 * The shortcut, as the visitor's keyboard labels it. The server cannot know, so it renders
 * "Ctrl K" and Macs swap to "⌘K" on hydration; the fixed width keeps that from moving anything.
 */
function ShortcutHint({ className = '', plain = false }: { className?: string; plain?: boolean }) {
  const apple = useSyncExternalStore(noSubscribe, isApple, () => false);
  return (
    <kbd
      aria-hidden="true"
      className={`w-[46px] flex-none py-0.5 font-mono text-[11px] leading-[1.3] ${plain ? 'text-right' : 'rounded-[3px] border border-line bg-inset text-center text-dim'} ${className}`}
    >
      {apple ? '⌘K' : 'Ctrl K'}
    </kbd>
  );
}

export function SearchTrigger({ variant = 'button', className = '' }: SearchTriggerProps) {
  // Start fetching the index as soon as someone reaches for the button.
  const warm = () => void loadSearchIndex().catch(() => {});
  const shape = {
    // Icon only on phones and in the tight desktop header; the label and shortcut from 1000px.
    button:
      'flex-none h-11 w-11 justify-center min-[821px]:h-8 min-[821px]:w-8 min-[1000px]:w-auto min-[1000px]:justify-start min-[1000px]:px-2.5',
    // Fills whatever it is put in, from a narrow sidebar to the home page.
    field: '@container h-11 w-full px-3 text-left min-[821px]:h-9',
    icon: 'flex-none h-11 w-11 justify-center min-[821px]:h-8 min-[821px]:w-8',
    // The control bar's field: 36px like its other controls, an icon below 1180px.
    bar: 'flex-none h-9 min-w-[210px] px-2.5 max-[1179px]:min-w-0 max-[1179px]:w-9 max-[1179px]:justify-center max-[1179px]:px-0',
  }[variant];
  return (
    <button
      type="button"
      data-search-trigger
      aria-haspopup="dialog"
      aria-keyshortcuts="Control+K Meta+K /"
      onClick={() => useSearch.getState().setOpen(true)}
      onPointerEnter={warm}
      onFocus={warm}
      // The v3 kit's look: a quiet field in the control bar, a raised button elsewhere.
      className={`inline-flex items-center gap-2 rounded-[4px] border border-line-strong text-[13px] transition-colors hover:border-faint/60 ${variant === 'bar' || variant === 'field' ? 'bg-panel text-faint hover:text-dim' : 'bg-raised text-dim hover:text-ink'} ${shape} ${className}`}
    >
      <Icon name="search" size={15} className="flex-none" />
      {variant === 'field' ? (
        <>
          <span className="min-w-0 flex-1 truncate text-[14px]">
            <span className="@[250px]:hidden">{SEARCH_COPY.open}</span>
            <span className="hidden @[250px]:inline">{SEARCH_COPY.prompt}</span>
          </span>
          <ShortcutHint className="max-[820px]:hidden" />
        </>
      ) : variant === 'bar' ? (
        <>
          <span className="flex-1 text-left max-[1179px]:sr-only">{SEARCH_COPY.open}</span>
          <ShortcutHint plain className="max-[1179px]:hidden" />
        </>
      ) : (
        <>
          <span className={variant === 'icon' ? 'sr-only' : 'max-[999px]:sr-only'}>
            {SEARCH_COPY.open}
          </span>
          {variant === 'button' ? <ShortcutHint className="max-[999px]:hidden" /> : null}
        </>
      )}
    </button>
  );
}
