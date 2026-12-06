/**
 * @file src/components/reference/Results.tsx
 * @author Asifur Rahman
 * @description Lays out every measurement for the loaded tracks as device panels: spectrum,
 * loudness, tempo, key and sections. Exports Results.
 */
'use client';

import { RESULTS_INTRO } from '@/content/reference';
import { KeyPanel, LoudnessPanel, TempoPanel, useLoaded } from './MetricPanels';
import { SectionsPanel } from './SectionsTimeline';
import { SpectrumChart } from './SpectrumChart';

/** Every measurement for the loaded tracks, as device panels. */
export function Results() {
  const loaded = useLoaded();
  if (!loaded.length) {
    return (
      <div className="rounded-[4px] border border-dashed border-line bg-inset p-6 text-center text-dim">
        {RESULTS_INTRO.empty}
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-2">
      <SpectrumChart />
      <div className="grid items-start gap-2 lg:grid-cols-3">
        <LoudnessPanel loaded={loaded} />
        <TempoPanel loaded={loaded} />
        <KeyPanel loaded={loaded} />
      </div>
      <SectionsPanel loaded={loaded} />
    </div>
  );
}
