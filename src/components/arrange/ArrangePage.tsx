/**
 * @file src/components/arrange/ArrangePage.tsx
 * @author Asifur Rahman
 * @description The Arrange page in the v3 layout: the page header with its views, then one screen
 * per view. Structure: the club layout and the techniques, with the six-move lesson as a guide.
 * Tension and drops: the playable build and drop over tabs for tension, the snare roll, the
 * elastic feel and transitions, with the three recipes as a guide. Automation: the playable shape
 * gallery, with drawing, targets, moves and Live's tools as a guide. Call and response: the
 * playable phrase and the full 16-bar example, with ideas and the Live steps as a guide.
 * Exports ArrangePage.
 */
'use client';

import Link from 'next/link';
import { useState } from 'react';
import { PageHeader } from '@/components/shell/PageHeader';
import { Columns, Guide, InfoGrid, Panel, Segmented } from '@/components/v3';
import { HashToView } from '@/components/v3/HashToView';
import { useView } from '@/hooks/useView';
import {
  ARRANGE_OLD_ANCHORS,
  ARRANGE_VIEW_COPY as COPY,
  CALL_RESPONSE,
  COMBINE,
  DRAW_AUTOMATION,
  ELASTIC,
  LIVE_TECHNIQUES,
  LIVE_TECHNIQUES_INTRO,
  LIVE_TECHNIQUES_TITLE,
  LOOP_TO_TRACK,
  MOVES_INTRO,
  MOVES_TITLE,
  SHAPES_TITLE,
  SIX_MOVES,
  SNARE_ROLL,
  TECHNIQUES,
  TECHNIQUES_TITLE,
  TENSION,
  TRANSITIONS_TITLE,
  WHAT_TO_AUTOMATE,
  WHAT_TO_AUTOMATE_TITLE,
} from '@/content/arrange';
import { ArrangementTimeline } from './ArrangementTimeline';
import { AutomationMoves } from './AutomationMoves';
import { AutomationShapes } from './AutomationShapes';
import { BuildDemo } from './BuildDemo';
import { BuildRecipes } from './BuildRecipes';
import { CallResponseChart } from './CallResponseChart';
import { GuideColumn, Intro, guideSteps } from './Cards';
import { CombinedExample } from './CombinedExample';
import { SnareRoll } from './SnareRoll';
import { TensionTable } from './TensionTable';
import { TransitionTable } from './TransitionTable';

const LINK = 'text-amber-text underline underline-offset-2 hover:text-amber';

/** A lesson's key line, in white inside the guide's dimmer intro paragraph. */
function KeyLine({ children }: { children: string }) {
  return <span className="font-medium text-ink">{children}</span>;
}

/** Structure: the club layout drawn as lanes, the techniques, and the six-move lesson. */
function StructureView() {
  return (
    <Columns
      guide={
        <GuideColumn>
          <Guide
            title={COPY.structure.lessonTitle}
            color="var(--color-blue)"
            tabs={[
              {
                id: 'moves',
                label: 'Six moves',
                heading: SIX_MOVES.title,
                intro: <KeyLine>{SIX_MOVES.highlight}</KeyLine>,
                steps: guideSteps(SIX_MOVES.steps),
              },
            ]}
          />
        </GuideColumn>
      }
    >
      <Panel
        title={LOOP_TO_TRACK.title}
        color="var(--color-blue)"
        className="flex-none"
        scroll={false}
      >
        <Intro>{LOOP_TO_TRACK.intro}</Intro>
        <ArrangementTimeline />
      </Panel>
      <Panel title={TECHNIQUES_TITLE} color="var(--color-blue)" meta={`${TECHNIQUES.length}`} grow>
        <InfoGrid cards={TECHNIQUES} />
      </Panel>
    </Columns>
  );
}

type TensionTab = keyof typeof COPY.tension.tabs;

const TENSION_PANELS: Record<TensionTab, { title: string; meta?: string; color: string }> = {
  tension: { title: TENSION.title, meta: 'Notes', color: 'var(--color-pink)' },
  roll: { title: SNARE_ROLL.title, meta: SNARE_ROLL.meta, color: 'var(--color-pink)' },
  elastic: { title: ELASTIC.title, color: 'var(--color-pink)' },
  transitions: { title: TRANSITIONS_TITLE, color: 'var(--color-pink)' },
};

/** Tension and drops: the build demo, then tension, the snare roll, elastic feel and transitions. */
function TensionView() {
  const [tab, setTab] = useState<TensionTab>('tension');
  const panel = TENSION_PANELS[tab];
  return (
    <Columns
      guide={
        <GuideColumn>
          <BuildRecipes />
        </GuideColumn>
      }
    >
      <BuildDemo className="flex-none" />
      <Panel title={panel.title} color={panel.color} meta={panel.meta} grow>
        <Segmented
          label={COPY.tension.tabsLabel}
          size="sm"
          items={(Object.keys(COPY.tension.tabs) as TensionTab[]).map((id) => ({
            value: id,
            label: COPY.tension.tabs[id],
          }))}
          value={tab}
          onChange={setTab}
          className="flex-none self-start"
        />
        {tab === 'roll' ? (
          <SnareRoll />
        ) : tab === 'elastic' ? (
          <>
            <Intro>{ELASTIC.intro}</Intro>
            <InfoGrid cards={ELASTIC.cards} maxColumns={2} />
          </>
        ) : tab === 'transitions' ? (
          <TransitionTable />
        ) : (
          <TensionTable />
        )}
      </Panel>
    </Columns>
  );
}

/** Automation: the shape gallery, and a guide for drawing, targets, moves and Live's tools. */
function AutomationView() {
  const t = COPY.automation.tabs;
  return (
    <Columns
      guide={
        <GuideColumn>
          <Guide
            title={COPY.automation.guideTitle}
            tabs={[
              {
                id: 'draw',
                label: t.draw,
                heading: DRAW_AUTOMATION.title,
                intro: <KeyLine>{DRAW_AUTOMATION.highlight}</KeyLine>,
                steps: guideSteps(DRAW_AUTOMATION.steps),
              },
              {
                id: 'what',
                label: t.what,
                heading: WHAT_TO_AUTOMATE_TITLE,
                children: <InfoGrid cards={WHAT_TO_AUTOMATE} maxColumns={1} minColumn={220} />,
              },
              {
                id: 'moves',
                label: t.moves,
                heading: MOVES_TITLE,
                intro: MOVES_INTRO,
                children: <AutomationMoves label={MOVES_TITLE} />,
              },
              {
                id: 'live',
                label: t.live,
                heading: LIVE_TECHNIQUES_TITLE,
                intro: LIVE_TECHNIQUES_INTRO,
                children: <InfoGrid cards={LIVE_TECHNIQUES} maxColumns={1} minColumn={220} />,
              },
            ]}
          />
        </GuideColumn>
      }
    >
      <Panel title={SHAPES_TITLE} color="var(--color-green)" grow>
        <AutomationShapes />
      </Panel>
    </Columns>
  );
}

/** Call and response: the phrase at three lengths, the full example, ideas and the Live steps. */
function CallResponseView() {
  const t = COPY.callResponse.tabs;
  return (
    <Columns
      guide={
        <GuideColumn>
          <Guide
            title={COPY.callResponse.guideTitle}
            tabs={[
              {
                id: 'ideas',
                label: t.ideas,
                children: <InfoGrid cards={CALL_RESPONSE.cards} maxColumns={1} minColumn={220} />,
                callout: {
                  label: COPY.callResponse.linkLabel,
                  text: (
                    <Link href={CALL_RESPONSE.link.href} className={LINK}>
                      {CALL_RESPONSE.link.label}
                    </Link>
                  ),
                },
              },
              {
                id: 'live',
                label: t.live,
                heading: COMBINE.inLiveTitle,
                steps: guideSteps(COMBINE.inLive),
              },
            ]}
          />
        </GuideColumn>
      }
    >
      <CallResponseChart className="flex-none" />
      <CombinedExample />
    </Columns>
  );
}

export function ArrangePage() {
  const view = useView();
  return (
    <>
      <PageHeader />
      <HashToView map={ARRANGE_OLD_ANCHORS} />
      {view === 'tension-and-drops' ? (
        <TensionView />
      ) : view === 'automation' ? (
        <AutomationView />
      ) : view === 'call-and-response' ? (
        <CallResponseView />
      ) : (
        <StructureView />
      )}
    </>
  );
}
