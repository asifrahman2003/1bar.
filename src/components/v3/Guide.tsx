/**
 * @file src/components/v3/Guide.tsx
 * @author Asifur Rahman
 * @description The v3 guide column: tabs of numbered tips (GuideSteps) and "In Live" boxes
 * (Callout). Exports Guide, GuideBody, GuideSteps and Callout.
 */
'use client';

import { useState, type ReactNode } from 'react';
import { Panel } from './Panel';
import { Segmented } from './Segmented';

export interface GuideStep {
  /** Bold first words. */
  lead: string;
  text: ReactNode;
}

export interface GuideTab {
  id: string;
  label: string;
  heading?: string;
  intro?: ReactNode;
  steps?: readonly GuideStep[];
  /** A boxed tip at the bottom: "From your notes", "In Live"… */
  callout?: { label: string; text: ReactNode };
  children?: ReactNode;
}

/**
 * The right-hand column on most pages: short numbered steps, with tabs
 * for Tips / Theory / In Live. Content only, no controls.
 */
export function Guide({
  title = 'Guide',
  tabs,
  color,
  grow = true,
}: {
  title?: string;
  tabs: readonly GuideTab[];
  color?: string;
  grow?: boolean;
}) {
  const [tab, setTab] = useState(tabs[0]?.id ?? '');
  const cur = tabs.find((t) => t.id === tab) ?? tabs[0];
  return (
    <Panel title={title} color={color} grow={grow}>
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

export function GuideBody({ tab }: { tab: GuideTab }) {
  return (
    <div className="flex flex-col gap-3">
      {tab.heading && (
        <h3 className="text-[15px] font-semibold text-balance text-ink">{tab.heading}</h3>
      )}
      {tab.intro && <p className="text-[13.5px] leading-relaxed text-dim">{tab.intro}</p>}
      {tab.steps && <GuideSteps steps={tab.steps} />}
      {tab.children}
      {tab.callout && <Callout label={tab.callout.label}>{tab.callout.text}</Callout>}
    </div>
  );
}

/**
 * Numbered steps with hairlines between them. No rule above the first or padding under the last:
 * the panel's title bar and the column's gaps already frame the list.
 */
export function GuideSteps({ steps }: { steps: readonly GuideStep[] }) {
  return (
    <ol className="flex flex-col">
      {steps.map((s, i) => (
        <li
          key={i}
          className="flex gap-2.5 border-t border-line py-2.5 text-[13.5px] leading-relaxed first:border-t-0 first:pt-0 last:pb-0"
        >
          <span className="mt-0.5 font-mono text-[11px] text-faint">
            {String(i + 1).padStart(2, '0')}
          </span>
          <span className="text-dim">
            <b className="font-semibold text-ink">{s.lead}</b> {s.text}
          </span>
        </li>
      ))}
    </ol>
  );
}

/** A quiet boxed note with an amber rule: "From your notes", "In Live", "Learn first". */
export function Callout({ label, children }: { label: string; children: ReactNode }) {
  return (
    <aside className="rounded-r border-l-2 border-amber bg-inset px-3 py-2.5">
      <div className="v3-label mb-1">{label}</div>
      <div className="text-[13.5px] leading-relaxed text-ink">{children}</div>
    </aside>
  );
}
