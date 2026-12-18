/**
 * @file src/components/chords/TabbedGuide.tsx
 * @author Asifur Rahman
 * @description The Chords page's guide column: v3's Guide (a panel with tabs of tips), with its
 * parts kept at their own height so a long tab scrolls instead of squashing the tabs. Exports
 * TabbedGuide.
 */
'use client';

import { useState } from 'react';
import { GuideBody, Panel, Segmented, type GuideTab } from '@/components/v3';

/** A guide panel with tabs. Same props as v3's Guide. */
export function TabbedGuide({
  title,
  tabs,
  color,
}: {
  title: string;
  tabs: readonly GuideTab[];
  color?: string;
}) {
  const [tab, setTab] = useState(tabs[0]?.id ?? '');
  const cur = tabs.find((t) => t.id === tab) ?? tabs[0];
  return (
    <Panel title={title} color={color} grow bodyClassName="[&>*]:flex-none">
      {tabs.length > 1 && (
        <Segmented
          label={`${title} topics`}
          items={tabs.map((t) => ({ value: t.id, label: t.label }))}
          value={tab}
          onChange={setTab}
          size="sm"
          grow
        />
      )}
      {cur && <GuideBody tab={cur} />}
    </Panel>
  );
}
