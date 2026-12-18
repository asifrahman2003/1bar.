/**
 * @file src/components/library/LibraryPage.tsx
 * @author Asifur Rahman
 * @description The Library page in the v3 layout: the page header with its views, then one screen
 * per view. Browser: the labels of Live's browser · the picked label and the sound categories ·
 * tips and keys. Samples: how you pay and the licence tips · the sample sources. Your folders:
 * the Places labels as tiles (your own files first), then the tips for keeping sounds close. Exports
 * LibraryPage.
 */
'use client';

import { PageHeader } from '@/components/shell/PageHeader';
import {
  Columns,
  GuideSteps,
  InfoGrid,
  Kbd,
  Label,
  Panel,
  evenColumns,
  type GuideStep,
} from '@/components/v3';
import { useView } from '@/hooks/useView';
import {
  BROWSER_FOOTNOTE,
  BROWSER_SHORTCUTS,
  BROWSER_TIPS,
  FOLDER_LABELS,
  FOLDER_TIPS,
  LIBRARY_COPY,
  LICENCE_TIPS,
  type Tip,
} from '@/content/library';
import { BrowserLabels, GROUP_COLOR, LABELS, LabelDetail, useBrowserLabel } from './BrowserMap';
import { SourceFilters, SourceGrid, useSourceFilter } from './SampleSources';
import { SoundCategories } from './SoundCategories';

const COPY = LIBRARY_COPY;

const steps = (tips: readonly Tip[]): GuideStep[] =>
  tips.map((t) => ({ lead: `${t.title}.`, text: t.body }));

/**
 * The browser keys as rows sized for the narrow guide column: the keys never wrap, and the action
 * takes the rest of the row, so "Cmd Opt B" stays on one line.
 */
function BrowserKeys() {
  return (
    <dl aria-label={COPY.browser.shortcutsTitle} className="rounded border border-line">
      {BROWSER_SHORTCUTS.map((k) => (
        <div
          key={k.action}
          className="flex items-center gap-3 border-t border-line px-2.5 py-2 first:border-t-0"
        >
          <dt className="min-w-0 flex-1 text-[13.5px] leading-snug text-pretty text-dim">
            {k.action}
          </dt>
          <dd className="flex-none">
            <Kbd keys={k.keys} />
          </dd>
        </div>
      ))}
    </dl>
  );
}

function BrowserView() {
  const { current, pick, detailRef } = useBrowserLabel();
  return (
    <Columns
      browser={<BrowserLabels current={current} onPick={pick} />}
      guide={
        <Panel title={COPY.browser.tipsTitle} color="var(--color-blue)" grow>
          <GuideSteps steps={steps(BROWSER_TIPS)} />
          <Label>{COPY.browser.shortcutsTitle}</Label>
          <BrowserKeys />
          <p className="text-[12.5px] text-pretty text-faint">{BROWSER_FOOTNOTE}</p>
        </Panel>
      }
    >
      <LabelDetail current={current} panelRef={detailRef} />
      <SoundCategories grow />
    </Columns>
  );
}

function SamplesView() {
  const [filter, setFilter] = useSourceFilter();
  return (
    <Columns
      browser={
        <>
          <SourceFilters value={filter} onChange={setFilter} />
          <Panel title={COPY.samples.licenceTitle} color="var(--color-yellow)" grow>
            <GuideSteps steps={steps(LICENCE_TIPS)} />
          </Panel>
        </>
      }
    >
      <SourceGrid filter={filter} />
    </Columns>
  );
}

function FoldersView() {
  const labels = FOLDER_LABELS.map((n) => LABELS.find((l) => l.name === n)).filter(
    (l) => l !== undefined,
  );
  return (
    <Columns>
      {/* Only as tall as the cards; on a short screen it shrinks and scrolls. */}
      <Panel
        title={COPY.folders.placesTitle}
        color={GROUP_COLOR.get('Places')}
        meta={COPY.folders.placesMeta}
        className="flex-initial"
      >
        {/* Each card is a subgrid of four rows, so the name, what, when and tip start at the same
            height across a row, and each card is only as tall as the longest text in its row. */}
        <ul
          className="grid gap-2 max-[1179px]:!grid-cols-[repeat(auto-fit,minmax(min(240px,100%),1fr))]"
          style={{
            gridTemplateColumns: `repeat(${evenColumns(labels.length, 4)}, minmax(0, 1fr))`,
          }}
        >
          {labels.map((l) => (
            <li
              key={l.name}
              className="row-span-4 grid min-w-0 grid-rows-subgrid gap-2 rounded border border-line bg-inset/60 px-3.5 py-3"
            >
              <h3 className="text-[14px] font-semibold whitespace-nowrap text-ink">{l.name}</h3>
              <p className="text-[13.5px] leading-relaxed text-pretty text-dim">{l.what}</p>
              <div className="flex flex-col gap-0.5">
                <Label>{COPY.browser.whenLabel}</Label>
                <p className="text-[13.5px] leading-relaxed text-pretty text-dim">{l.when}</p>
              </div>
              <p className="self-start border-t border-line pt-2 text-[13px] leading-relaxed text-pretty text-ink">
                {l.tip}
              </p>
            </li>
          ))}
        </ul>
      </Panel>
      <Panel
        title={COPY.folders.tipsTitle}
        color={GROUP_COLOR.get('Places')}
        className="flex-none"
        scroll={false}
        // The cards keep an 8px bottom margin for their columns; this evens out the padding.
        bodyClassName="pb-1.5"
      >
        <InfoGrid cards={FOLDER_TIPS} maxColumns={3} minColumn={240} />
      </Panel>
    </Columns>
  );
}

export function LibraryPage() {
  const view = useView();
  return (
    <>
      <PageHeader />
      {view === 'samples' ? (
        <SamplesView />
      ) : view === 'your-folders' ? (
        <FoldersView />
      ) : (
        <BrowserView />
      )}
    </>
  );
}
