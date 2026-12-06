/**
 * @file src/app/library/page.tsx
 * @author Asifur Rahman
 * @description The Browser and samples page (`/library`): a map of Live's browser with tips and
 * shortcuts, then where to find samples and how licences work.
 */

import type { Metadata } from 'next';
import { BrowserMap } from '@/components/library/BrowserMap';
import { SampleSources } from '@/components/library/SampleSources';
import { SoundCategories } from '@/components/library/SoundCategories';
import { TipGrid } from '@/components/library/TipCard';
import { Section } from '@/components/ui/Section';
import {
  BROWSER_FOOTNOTE,
  BROWSER_SHORTCUTS,
  BROWSER_TIPS,
  LIBRARY_COPY,
  LICENCE_TIPS,
} from '@/content/library';

export const metadata: Metadata = { title: 'Browser and samples' };

export default function LibraryPage() {
  const { browser, samples } = LIBRARY_COPY;
  return (
    <>
      <h1 className="sr-only">Browser and samples</h1>

      <Section
        id="browser"
        tag={browser.tag}
        tagColor="var(--color-blue)"
        title={browser.title}
        intro={browser.intro}
      >
        <BrowserMap />
        <SoundCategories />

        <div className="flex flex-col gap-4">
          <h3 className="font-sans text-[20px] font-semibold tracking-normal">
            {browser.tipsTitle}
          </h3>
          <TipGrid tips={BROWSER_TIPS} as="h4" />
          <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(270px,100%),1fr))] gap-1">
            {BROWSER_SHORTCUTS.map((s) => (
              <li
                key={s.action}
                className="flex items-center justify-between gap-3 rounded-[4px] border border-line bg-panel px-3.5 py-3"
              >
                <span className="text-[14px]">{s.action}</span>
                <kbd className="font-mono text-[13px] font-bold whitespace-nowrap text-amber">
                  {s.keys}
                </kbd>
              </li>
            ))}
          </ul>
          <p className="text-[14px] text-dim">{BROWSER_FOOTNOTE}</p>
        </div>
      </Section>

      <Section
        id="samples"
        tag={samples.tag}
        tagColor="var(--color-yellow)"
        title={samples.title}
        intro={samples.intro}
      >
        <SampleSources />
        <TipGrid tips={LICENCE_TIPS} />
      </Section>
    </>
  );
}
