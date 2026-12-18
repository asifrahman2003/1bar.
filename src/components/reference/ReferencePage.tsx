/**
 * @file src/components/reference/ReferencePage.tsx
 * @author Asifur Rahman
 * @description The Reference page in the v3 layout: the page header with its views, the two drop
 * slots in the browser column on every view, and the reference habits in the guide column.
 * Compare: band differences and what to try. Spectrum: the average spectra and the band levels.
 * Loudness: loudness, then tempo and key side by side. Sections: the estimated sections. Exports
 * ReferencePage.
 */
'use client';

import Link from 'next/link';
import { PageHeader } from '@/components/shell/PageHeader';
import { Columns, Guide, type GuideStep } from '@/components/v3';
import { useView } from '@/hooks/useView';
import {
  LOUDNESS_COPY,
  REFERENCE_TIPS,
  SECTIONS_COPY,
  SPECTRUM_COPY,
  TIPS_INTRO,
  VIEW_EMPTY,
} from '@/content/reference';
import { Compare, EmptyPanel } from './Compare';
import { DropSlots } from './DropSlots';
import { KeyPanel, LoudnessPanel, TempoPanel, useLoaded } from './MetricPanels';
import { SectionsPanel } from './SectionsTimeline';
import { BandLevels, SpectrumChart } from './SpectrumChart';

const LINK = 'text-amber-text underline underline-offset-2 hover:text-amber';

const TIP_STEPS: GuideStep[] = REFERENCE_TIPS.map((t) => ({
  lead: `${t.title}.`,
  text: t.link ? (
    <>
      {t.body}{' '}
      <Link href={t.link.href} className={LINK}>
        {t.link.label}
      </Link>
      .
    </>
  ) : (
    t.body
  ),
}));

/** The workspace of the current view. */
function Workspace({ view }: { view: string }) {
  const loaded = useLoaded();
  if (view === 'spectrum')
    return loaded.length ? (
      <>
        <SpectrumChart />
        <BandLevels />
      </>
    ) : (
      <EmptyPanel title={SPECTRUM_COPY.title} color="var(--color-violet)">
        {VIEW_EMPTY.spectrum}
      </EmptyPanel>
    );
  if (view === 'loudness')
    return loaded.length ? (
      <>
        <LoudnessPanel loaded={loaded} />
        <div className="grid min-h-0 flex-1 gap-2 md:grid-cols-2">
          <TempoPanel loaded={loaded} />
          <KeyPanel loaded={loaded} />
        </div>
      </>
    ) : (
      <EmptyPanel title={LOUDNESS_COPY.title} color="var(--color-green)">
        {VIEW_EMPTY.loudness}
      </EmptyPanel>
    );
  if (view === 'sections')
    return loaded.length ? (
      <SectionsPanel loaded={loaded} grow />
    ) : (
      <EmptyPanel title={SECTIONS_COPY.title} color="var(--color-pink)">
        {VIEW_EMPTY.sections}
      </EmptyPanel>
    );
  return <Compare />;
}

export function ReferencePage() {
  const view = useView();
  return (
    <>
      <PageHeader />
      <Columns
        browser={<DropSlots />}
        guide={
          <Guide
            title={TIPS_INTRO.title}
            color="var(--color-blue)"
            tabs={[{ id: 'tips', label: 'Tips', intro: TIPS_INTRO.intro, steps: TIP_STEPS }]}
          />
        }
      >
        <Workspace view={view} />
      </Columns>
    </>
  );
}
