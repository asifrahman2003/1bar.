/**
 * @file src/components/drums/DrumsPage.tsx
 * @author Asifur Rahman
 * @description The Drums page in the v3 layout: the page header with its views, then one screen
 * per view. Patterns: the styles browser, the sequencer, the mixer and a guide. Grid basics: the
 * rhythm terms, the grid and syncopation demos, and the grid in Live. Build methods: the sequencer
 * with six ways to build the drums under it. Percussion: the sequencer with the clap, shaker and
 * perc tips under it. The sequencer views keep the mixer and the other topics beside it.
 * Exports DrumsPage.
 */
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { PageHeader } from '@/components/shell/PageHeader';
import { Columns, Guide, Kbd, Panel, type GuideStep, type GuideTab } from '@/components/v3';
import { useView } from '@/hooks/useView';
import {
  BUILD_WAYS,
  BUILD_WAYS_TITLE,
  DRUMS_OLD_ANCHORS,
  DRUMS_VIEW_COPY as COPY,
  GRID_BASICS,
  GRID_SHORTCUTS,
  GRID_SHORTCUTS_NOTE,
  LIVE_GRID_TIPS,
  LIVE_GRID_TITLE,
  RHYTHM_TERMS,
  ROW_TIPS,
  ROW_TIPS_TITLE,
  type TipCard,
} from '@/content/drums';
import { DrumMachine } from './DrumMachine';
import { DrumMixer } from './DrumMixer';
import { DrumStyles } from './DrumStyles';
import { GridDemoPanel, SyncopationPanel } from './GridDemos';
import { TipCards, TipList } from './TipCards';
import { SpareSlot, useSpareRoom } from '@/components/chords/SpareRoom';

const steps = (tips: readonly TipCard[]): GuideStep[] =>
  tips.map((t) => ({ lead: `${t.title}.`, text: t.body }));

const INTRO = 'text-[13.5px] leading-relaxed text-pretty text-dim';

type Topic = 'percussion' | 'build' | 'grid';

/**
 * Under the sequencer, a topic needs at least this much spare height to show: the title bar, the
 * padding and the first lines of its cards. With less it stays a tab in the guide beside it.
 */
const ROOM_FOR_TOPIC = 130;
/** With this much room, the topic's tips show as cards (with their source) instead of a list. */
const ROOM_FOR_CARDS = 260;

/** The three drum topics, as the guide's tabs and as the panel under the sequencer. */
const TOPICS: Record<
  Topic,
  { title: string; color: string; intro?: string; tips: readonly TipCard[] }
> = {
  percussion: {
    title: ROW_TIPS_TITLE,
    color: 'var(--color-lime)',
    intro: COPY.percussion.intro,
    tips: ROW_TIPS,
  },
  build: { title: BUILD_WAYS_TITLE, color: 'var(--color-pink)', tips: BUILD_WAYS },
  grid: { title: LIVE_GRID_TITLE, color: 'var(--color-blue)', tips: LIVE_GRID_TIPS },
};
const ORDER: readonly Topic[] = ['percussion', 'build', 'grid'];

/**
 * A sequencer view: the sequencer with one topic under it as cards, in the spare height the
 * sequencer leaves (it never stretches), and the mixer and the other topics beside it. When there
 * is no room under the sequencer, its topic becomes the guide's first tab instead.
 */
function SequencerView({ topic, styles }: { topic: Topic; styles?: boolean }) {
  const [slot, room, height] = useSpareRoom(ROOM_FOR_TOPIC);
  const t = TOPICS[topic];
  const tabs: GuideTab[] = [topic, ...ORDER.filter((id) => id !== topic)]
    .filter((id) => !(room && id === topic))
    .map((id) =>
      // The view's own topic keeps its cards (with where each tip came from) also in the guide.
      id === topic
        ? {
            id,
            label: COPY.patterns.guideTabs[id],
            heading: TOPICS[id].title,
            intro: TOPICS[id].intro,
            children: <TipCards label={TOPICS[id].title} tips={TOPICS[id].tips} />,
          }
        : {
            id,
            label: COPY.patterns.guideTabs[id],
            heading: TOPICS[id].title,
            intro: TOPICS[id].intro,
            steps: steps(TOPICS[id].tips),
          },
    );
  return (
    <Columns
      browser={styles ? <DrumStyles /> : undefined}
      guide={
        <>
          <DrumMixer />
          {/* On short screens the mixer gives way (it scrolls) so the guide keeps a usable height. */}
          <div className="flex min-h-0 flex-1 flex-col min-[1180px]:min-h-[180px]">
            {/* Remounts when a topic moves in or out, so the guide opens on its first tab. */}
            <Guide key={room ? 'moved' : 'all'} title={COPY.patterns.guide} tabs={tabs} />
          </div>
        </>
      }
    >
      <DrumMachine styleSelect={styles ? 'phone' : 'always'} />
      <SpareSlot slotRef={slot}>
        {room ? (
          <Panel title={t.title} color={t.color} grow>
            {t.intro ? <p className={INTRO}>{t.intro}</p> : null}
            {height >= ROOM_FOR_CARDS ? (
              <TipCards label={t.title} tips={t.tips} columns={3} />
            ) : (
              <TipList label={t.title} tips={t.tips} />
            )}
          </Panel>
        ) : null}
      </SpareSlot>
    </Columns>
  );
}

/** Grid basics: the terms · the two demos · the grid in Live and its shortcuts. */
function GridBasicsView() {
  return (
    <Columns
      browser={
        <Panel title={GRID_BASICS.title} color="var(--color-blue)" meta={GRID_BASICS.tag} grow>
          <p className={INTRO}>{GRID_BASICS.intro}</p>
          <dl className="flex flex-col gap-2">
            {RHYTHM_TERMS.map((t) => (
              <div
                key={t.term}
                className="flex flex-col gap-1 rounded border border-line bg-inset/60 px-3.5 py-3"
              >
                <dt className="text-[14px] font-semibold text-ink">{t.term}</dt>
                <dd className={INTRO}>{t.body}</dd>
              </div>
            ))}
          </dl>
        </Panel>
      }
      guide={
        <>
          <Panel title={LIVE_GRID_TITLE} color="var(--color-blue)" grow>
            <TipCards label={LIVE_GRID_TITLE} tips={LIVE_GRID_TIPS} />
          </Panel>
          <Panel title={COPY.gridBasics.shortcutsTitle} className="flex-none" scroll={false}>
            <ul aria-label={COPY.gridBasics.shortcutsTitle} className="-mt-1 flex flex-col">
              {GRID_SHORTCUTS.map((k) => (
                <li
                  key={k.keys}
                  className="flex items-center justify-between gap-3 border-b border-line py-1.5 text-[13px] text-dim"
                >
                  <span className="whitespace-nowrap">{k.action}</span>
                  <Kbd keys={k.keys} />
                </li>
              ))}
            </ul>
            <p className="text-[12.5px] leading-relaxed text-pretty text-dim">
              {GRID_SHORTCUTS_NOTE}
            </p>
          </Panel>
        </>
      }
    >
      <GridDemoPanel />
      <SyncopationPanel />
    </Columns>
  );
}

export function DrumsPage() {
  const view = useView();
  const router = useRouter();

  // Old one-page anchors (/drums#gridbasics) open the view that now holds that section.
  useEffect(() => {
    const target = DRUMS_OLD_ANCHORS[window.location.hash.slice(1)];
    if (target && target !== view) router.replace(`/drums?view=${target}`);
  }, [view, router]);

  return (
    <>
      <PageHeader />
      {view === 'grid-basics' ? (
        <GridBasicsView />
      ) : view === 'build-methods' ? (
        // Keyed by view: the three sequencer views are one component, and each opens its own guide.
        <SequencerView key="build" topic="build" />
      ) : view === 'percussion' ? (
        <SequencerView key="percussion" topic="percussion" />
      ) : (
        <SequencerView key="patterns" topic="grid" styles />
      )}
    </>
  );
}
