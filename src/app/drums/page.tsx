/**
 * @file src/app/drums/page.tsx
 * @author Asifur Rahman
 * @description The Drums page (`/drums`): the playable drum machine with its tips, then rhythm
 * basics (beats, bars and the grid) with demos and Live's grid shortcuts.
 */

import type { Metadata } from 'next';
import { DrumMachine } from '@/components/drums/DrumMachine';
import { GridDemoPanel, SyncopationPanel } from '@/components/drums/GridDemos';
import { TipCards } from '@/components/drums/TipCards';
import { Section } from '@/components/ui/Section';
import {
  BUILD_WAYS,
  BUILD_WAYS_TITLE,
  GRID_BASICS,
  GRID_SHORTCUTS,
  GRID_SHORTCUTS_NOTE,
  LIVE_GRID_TIPS,
  LIVE_GRID_TITLE,
  RHYTHM_TERMS,
  ROW_TIPS,
  ROW_TIPS_TITLE,
} from '@/content/drums';

export const metadata: Metadata = { title: 'Drum patterns' };

export default function DrumsPage() {
  return (
    <>
      <h1 className="sr-only">Drum patterns and rhythm basics</h1>
      <Section
        id="drums"
        tag="Drums"
        tagColor="var(--color-pink)"
        title="Drum patterns you can play and edit"
        intro="Pick a style, press play, then click any step to change it. Set the tempo in the bar at the top and balance the sounds in the mixer."
      >
        <DrumMachine />
        <TipCards id="row-tips" title={ROW_TIPS_TITLE} tips={ROW_TIPS} />
        <TipCards id="build-ways" title={BUILD_WAYS_TITLE} tips={BUILD_WAYS} />
      </Section>

      <Section
        id="gridbasics"
        tag={GRID_BASICS.tag}
        tagColor="var(--color-blue)"
        title={GRID_BASICS.title}
        intro={GRID_BASICS.intro}
      >
        <dl className="grid grid-cols-[repeat(auto-fit,minmax(min(250px,100%),1fr))] gap-2">
          {RHYTHM_TERMS.map((t) => (
            <div
              key={t.term}
              className="flex flex-col gap-1.5 rounded-[4px] border border-line bg-panel p-4"
            >
              <dt className="font-display text-[22px] text-amber">{t.term}</dt>
              <dd className="text-[14px] text-dim">{t.body}</dd>
            </div>
          ))}
        </dl>

        <GridDemoPanel />
        <SyncopationPanel />

        <TipCards id="grid-in-live" title={LIVE_GRID_TITLE} tips={LIVE_GRID_TIPS} />
        <div className="flex flex-col gap-3">
          <ul
            aria-label="Grid shortcuts"
            className="grid grid-cols-[repeat(auto-fit,minmax(min(270px,100%),1fr))] gap-1"
          >
            {GRID_SHORTCUTS.map((s) => (
              <li
                key={s.keys}
                className="flex items-center justify-between gap-3 rounded-[4px] border border-line bg-panel px-3.5 py-3"
              >
                <span className="text-[14px]">{s.action}</span>
                <kbd className="font-mono text-[13px] font-bold text-amber">{s.keys}</kbd>
              </li>
            ))}
          </ul>
          <p className="text-[14px] text-dim">{GRID_SHORTCUTS_NOTE}</p>
        </div>
      </Section>
    </>
  );
}
