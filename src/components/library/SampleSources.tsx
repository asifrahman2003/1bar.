/**
 * @file src/components/library/SampleSources.tsx
 * @author Asifur Rahman
 * @description Sample-source link cards for the Library page, filterable by how you pay for them.
 * Exports SampleSources.
 */
'use client';

import { useState, type CSSProperties } from 'react';
import { OptionButton } from '@/components/ui/OptionButton';
import {
  LIBRARY_COPY,
  SAMPLE_SOURCES,
  SOURCE_FILTERS,
  SOURCE_KINDS,
  type SourceKind,
} from '@/content/library';

type Filter = 'all' | SourceKind;

/** Sample sources as link cards, filtered by how you pay for them. */
export function SampleSources() {
  const [filter, setFilter] = useState<Filter>('all');
  const shown = SAMPLE_SOURCES.filter((s) => filter === 'all' || s.kind === filter);

  return (
    <div className="flex flex-col gap-7">
      <div role="group" aria-label="Filter sources" className="flex flex-wrap gap-1">
        {SOURCE_FILTERS.map((f) => (
          <OptionButton key={f} on={filter === f} onClick={() => setFilter(f)}>
            <span className="font-semibold">
              {f === 'all' ? LIBRARY_COPY.samples.allLabel : SOURCE_KINDS[f].label}
            </span>
          </OptionButton>
        ))}
      </div>
      <p className="sr-only" aria-live="polite">
        {shown.length} {shown.length === 1 ? 'source' : 'sources'}
      </p>

      <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(340px,100%),1fr))] gap-2">
        {shown.map((s) => {
          const kind = SOURCE_KINDS[s.kind];
          return (
            <li key={s.name} className="flex min-w-0">
              <a
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full min-w-0 flex-col overflow-hidden rounded-[4px] border border-line bg-panel text-ink transition-[border-color,transform] duration-150 hover:border-faint active:scale-[0.99]"
                style={{ '--kind': kind.color } as CSSProperties}
              >
                <span className="flex items-center justify-between gap-2 bg-(--kind) px-3 py-1.5 font-mono text-[12px] font-bold text-bg">
                  <span className="uppercase">{kind.label}</span>
                  <span className="min-w-0 font-medium [overflow-wrap:anywhere]">{s.host}</span>
                </span>
                <span className="flex flex-col gap-1.5 px-4 pt-3.5 pb-[18px]">
                  <span className="font-display text-[22px] font-medium tracking-[-0.01em]">
                    {s.name}
                  </span>
                  <span className="text-[15px]">{s.what}</span>
                  <span className="text-[14px] text-dim">{s.note}</span>
                  <span className="sr-only">(opens in a new tab)</span>
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
