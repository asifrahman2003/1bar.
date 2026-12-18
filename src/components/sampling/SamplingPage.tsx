/**
 * @file src/components/sampling/SamplingPage.tsx
 * @author Asifur Rahman
 * @description The Sampling and vocals page in the v3 layout: the page header with its views, then
 * one screen per view. Sampling: Simpler's three modes and the sampling techniques. Acapella: where
 * acapellas come from and what to do with a chop, with the hook lesson and where the vocal goes as
 * a guide. Vocals: the vocal chain and the vocal techniques. Robot vocals: the study guide note as
 * a view. Exports SamplingPage.
 */
'use client';

import { GuideColumn } from '@/components/arrange/Cards';
import { PageHeader } from '@/components/shell/PageHeader';
import { Columns, Panel } from '@/components/v3';
import { HashToView } from '@/components/v3/HashToView';
import { useView } from '@/hooks/useView';
import {
  ACAPELLA_INTRO,
  CHOP_TIPS,
  SAMPLING_INTRO,
  SAMPLING_OLD_ANCHORS,
  SAMPLING_TIPS,
  SAMPLING_VIEW_COPY as COPY,
  VOCAL_TIPS,
  VOCALS_INTRO,
} from '@/content/sampling';
import { AcapellaGuide, AcapellaSources } from './Acapella';
import { RobotVocalsView } from './RobotVocals';
import { SimplerModes } from './SimplerModes';
import { TipGrid } from './TipGrid';
import { VocalChain } from './VocalChain';

function Intro({ children }: { children: string }) {
  return (
    <p className="max-w-[90ch] text-[14px] leading-relaxed text-pretty text-dim">{children}</p>
  );
}

export function SamplingPage() {
  const view = useView();
  return (
    <>
      <PageHeader />
      <HashToView map={SAMPLING_OLD_ANCHORS} />
      {view === 'acapella' ? (
        <Columns
          guide={
            <GuideColumn>
              <AcapellaGuide />
            </GuideColumn>
          }
        >
          <Panel
            title={ACAPELLA_INTRO.title}
            color="var(--color-pink)"
            className="flex-none"
            scroll={false}
          >
            <Intro>{ACAPELLA_INTRO.intro}</Intro>
            <AcapellaSources />
          </Panel>
          <Panel title={COPY.acapella.chopsTitle} color="var(--color-pink)" grow>
            <TipGrid tips={CHOP_TIPS} label={COPY.acapella.chopsTitle} />
          </Panel>
        </Columns>
      ) : view === 'vocals' ? (
        <Columns>
          <Panel
            title={COPY.vocals.chainTitle}
            color="var(--color-blue)"
            meta={COPY.vocals.chainMeta}
            className="flex-none"
            scroll={false}
          >
            <Intro>{VOCALS_INTRO.intro}</Intro>
            <VocalChain />
          </Panel>
          <Panel title={VOCALS_INTRO.title} color="var(--color-blue)" grow>
            <TipGrid tips={VOCAL_TIPS} label={VOCALS_INTRO.title} />
          </Panel>
        </Columns>
      ) : view === 'robot-vocals' ? (
        <RobotVocalsView />
      ) : (
        <Columns>
          <Panel
            title={COPY.sampling.modesTitle}
            color="var(--color-yellow)"
            meta={COPY.sampling.modesMeta}
            className="flex-none"
            scroll={false}
          >
            <Intro>{SAMPLING_INTRO.intro}</Intro>
            <SimplerModes />
          </Panel>
          <Panel title={SAMPLING_INTRO.title} color="var(--color-yellow)" grow>
            <TipGrid tips={SAMPLING_TIPS} label={SAMPLING_INTRO.title} />
          </Panel>
        </Columns>
      )}
    </>
  );
}
