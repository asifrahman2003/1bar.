/**
 * @file src/components/master/MasterPage.tsx
 * @author Asifur Rahman
 * @description The Finishing and mastering page in the v3 layout: the page header with its views,
 * then one screen per view. Chain: the master chain · finish the mix first. Loudness: the targets
 * per platform · the LUFS primer. Export: Live's export dialog · how to export. Checklist: the
 * saved checklist and the numbers to check · how to export. Tips: mastering tips · finish the
 * mix first. Exports MasterPage.
 */
'use client';

import { PageHeader } from '@/components/shell/PageHeader';
import { Columns, Panel } from '@/components/v3';
import { useView } from '@/hooks/useView';
import { MASTER_COPY, MASTER_TIPS, TIPS_INTRO } from '@/content/master';
import { ExportGuide, ExportSettings } from './ExportSettings';
import { FinalChecklist } from './FinalChecklist';
import { FinishSteps } from './FinishSteps';
import { LoudnessGuide, LoudnessTable, LoudnessTargets } from './Loudness';
import { MasterChain } from './MasterChain';
import { TipTiles } from './shared';

export function MasterPage() {
  const view = useView();

  return (
    <>
      <PageHeader />
      {view === 'loudness' ? (
        <Columns guide={<LoudnessGuide />}>
          <LoudnessTable />
        </Columns>
      ) : view === 'export' ? (
        <Columns guide={<ExportGuide />}>
          <ExportSettings />
        </Columns>
      ) : view === 'checklist' ? (
        // The checklist is mostly about the exported file, so the export steps sit beside it.
        <Columns guide={<ExportGuide />}>
          <FinalChecklist />
          <LoudnessTargets />
        </Columns>
      ) : view === 'tips' ? (
        <Columns guide={<FinishSteps />}>
          <Panel
            title={MASTER_COPY.tipsTitle}
            color="var(--color-pink)"
            meta={TIPS_INTRO.intro}
            className="flex-initial"
          >
            <TipTiles tips={MASTER_TIPS} label={MASTER_COPY.tipsTitle} max={2} />
          </Panel>
        </Columns>
      ) : (
        <Columns guide={<FinishSteps />}>
          <MasterChain />
        </Columns>
      )}
    </>
  );
}
