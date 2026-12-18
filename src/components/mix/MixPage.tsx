/**
 * @file src/components/mix/MixPage.tsx
 * @author Asifur Rahman
 * @description The Mix page in the v3 layout: the page header with its views, then one screen per
 * view. Mixer: the mixer and the "try this" moves · the device view of the picked strip. EQ by
 * track: the tracks · the EQ curve and moves · letting the mix breathe. Plugins: filters and
 * plugin basics · the Live 12 Standard setup and the plugin table. Hardware: HiChord, its
 * seven buttons in the current key and using it with Live, in one column. Exports
 * MixPage.
 */
'use client';

import { useState } from 'react';
import { PageHeader } from '@/components/shell/PageHeader';
import { Columns, GuideSteps, Panel, type GuideStep } from '@/components/v3';
import { useView } from '@/hooks/useView';
import { BREATHE_TIPS, MIX_COPY, PLUGIN_TIPS, type PluginFilter } from '@/content/mix';
import type { Tip } from '@/content/sampling';
import { InlineText, SourceLabel } from '@/components/master/shared';
import { DeviceView } from './DeviceView';
import { EqPanel, EqTrackList } from './EqSuggestions';
import { HiChordIntro, HiChordSteps } from './HiChord';
import { HiChordButtons } from './HiChordButtons';
import { MixMoves, Mixer } from './Mixer';
import { PluginFilters, PluginTable, type GroupFilter } from './PluginTable';
import { StockSetup } from './StockSetup';

/** Tips as guide steps, each with its NOTES / ADDED label. */
const tipSteps = (tips: readonly Tip[]): GuideStep[] =>
  tips.map((t) => ({
    lead: `${t.title}.`,
    text: (
      <>
        <InlineText text={t.body} link={t.link} /> <SourceLabel source={t.source} />
      </>
    ),
  }));

function EqView() {
  const [index, setIndex] = useState(0);
  return (
    <Columns
      browser={<EqTrackList index={index} onPick={setIndex} />}
      guide={
        <Panel title={MIX_COPY.breatheTitle} color="var(--color-green)" grow>
          <GuideSteps steps={tipSteps(BREATHE_TIPS)} />
        </Panel>
      }
    >
      <EqPanel index={index} />
    </Columns>
  );
}

function PluginsView() {
  const [filter, setFilter] = useState<PluginFilter>('all');
  const [group, setGroup] = useState<GroupFilter>('all');
  return (
    <Columns
      browser={
        <>
          <PluginFilters filter={filter} group={group} onFilter={setFilter} onGroup={setGroup} />
          <Panel title={MIX_COPY.pluginTipsTitle} color="var(--color-pink)" grow>
            <GuideSteps steps={tipSteps(PLUGIN_TIPS)} />
          </Panel>
        </>
      }
    >
      <StockSetup className="min-[1180px]:max-h-[44%]" />
      <PluginTable filter={filter} group={group} />
    </Columns>
  );
}

export function MixPage() {
  const view = useView();

  return (
    <>
      <PageHeader />
      {view === 'eq-by-track' ? (
        <EqView />
      ) : view === 'plugins' ? (
        <PluginsView />
      ) : view === 'hardware' ? (
        <Columns>
          <HiChordIntro />
          <HiChordButtons />
          <HiChordSteps />
        </Columns>
      ) : (
        <Columns guide={<DeviceView />}>
          <Mixer />
          <MixMoves />
        </Columns>
      )}
    </>
  );
}
