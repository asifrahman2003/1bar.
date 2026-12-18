/**
 * @file src/components/library/SampleSources.tsx
 * @author Asifur Rahman
 * @description The Samples view of the Library page: SourceFilters (how you pay, for the browser
 * column) and SourceGrid (the sample sources as link tiles that always form full rows), plus
 * useSourceFilter, the shared filter state.
 */
'use client';

import { useState, type CSSProperties } from 'react';
import { ListRow, Panel, evenColumns } from '@/components/v3';
import {
  LIBRARY_COPY,
  SAMPLE_SOURCES,
  SOURCE_FILTERS,
  SOURCE_KINDS,
  type SourceKind,
} from '@/content/library';

export type SourceFilter = 'all' | SourceKind;

const COPY = LIBRARY_COPY.samples;

const count = (f: SourceFilter) =>
  f === 'all' ? SAMPLE_SOURCES.length : SAMPLE_SOURCES.filter((s) => s.kind === f).length;

/** The picked filter, shared by the filter list and the grid. */
export function useSourceFilter() {
  return useState<SourceFilter>('all');
}

/** How you pay for a source: All, Subscription, Buy packs, Free, Cleared songs. */
export function SourceFilters({
  value,
  onChange,
}: {
  value: SourceFilter;
  onChange: (f: SourceFilter) => void;
}) {
  return (
    <Panel title={COPY.filterTitle} className="flex-none" padded={false} scroll={false}>
      <div role="group" aria-label={COPY.filterAria} className="flex flex-col">
        {SOURCE_FILTERS.map((f) => (
          <ListRow
            key={f}
            selected={value === f}
            onSelect={() => onChange(f)}
            title={
              <span className="flex items-center gap-2 whitespace-nowrap">
                <span
                  aria-hidden="true"
                  className="size-2 flex-none rounded-[2px]"
                  style={{
                    background: f === 'all' ? 'var(--color-faint)' : SOURCE_KINDS[f].color,
                  }}
                />
                {f === 'all' ? COPY.allLabel : SOURCE_KINDS[f].label}
              </span>
            }
            trailing={<span aria-hidden="true">{count(f)}</span>}
          />
        ))}
      </div>
    </Panel>
  );
}

/** The sources for the filter, as link tiles in full rows: 2 across, then up to 3. */
export function SourceGrid({ filter }: { filter: SourceFilter }) {
  const shown = SAMPLE_SOURCES.filter((s) => filter === 'all' || s.kind === filter);
  const cols = {
    '--cols-2': evenColumns(shown.length, 2),
    '--cols-3': evenColumns(shown.length, 3),
  } as CSSProperties;

  return (
    <Panel
      title={COPY.title}
      color="var(--color-yellow)"
      meta={`${shown.length} ${shown.length === 1 ? 'source' : 'sources'}`}
      grow
    >
      <p className="text-[13.5px] text-pretty text-dim">{COPY.intro}</p>
      <p className="sr-only" aria-live="polite">
        {shown.length} {shown.length === 1 ? 'source' : 'sources'}
      </p>
      <div className="@container">
        <ul
          aria-label={COPY.listAria}
          style={cols}
          className="grid grid-cols-1 gap-2 @min-[520px]:grid-cols-[repeat(var(--cols-2),minmax(0,1fr))] @min-[820px]:grid-cols-[repeat(var(--cols-3),minmax(0,1fr))]"
        >
          {shown.map((s) => {
            const kind = SOURCE_KINDS[s.kind];
            return (
              <li key={s.name} className="flex min-w-0">
                <a
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full min-w-0 flex-col gap-1.5 rounded border border-line bg-inset/60 px-3.5 py-3 transition-colors hover:border-line-strong hover:bg-inset"
                >
                  <span className="flex items-center gap-2">
                    <span
                      className="rounded-[3px] border px-1.5 text-[10.5px] leading-4 font-semibold whitespace-nowrap"
                      style={{ color: kind.color, borderColor: kind.color }}
                    >
                      {kind.label}
                    </span>
                    <span className="ml-auto min-w-0 truncate font-mono text-[11px] text-faint">
                      {s.host}
                    </span>
                  </span>
                  <span className="text-[15px] font-semibold text-balance text-ink">{s.name}</span>
                  <span className="text-[13.5px] leading-relaxed text-pretty text-dim">
                    {s.what}
                  </span>
                  <span className="text-[12.5px] leading-relaxed text-pretty text-faint">
                    {s.note}
                  </span>
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </Panel>
  );
}
