/**
 * @file src/components/mix/PluginTable.tsx
 * @author Asifur Rahman
 * @description Free and paid plugins for each mixing job, beside the Live devices that already do
 * it, with price and group filters. A table from 768px and cards below. Exports PluginTable.
 */
'use client';

import { useState } from 'react';
import { OptionButton } from '@/components/ui/OptionButton';
import {
  PLUGIN_COPY,
  PLUGIN_FILTERS,
  PLUGIN_GROUPS,
  PLUGIN_JOBS,
  type PluginFilter,
  type PluginGroup,
  type PluginJob,
} from '@/content/mix';
import { LiveDevices, PluginPicks } from './PluginPicks';

type GroupFilter = 'all' | PluginGroup;

const GROUP_IDS = Object.keys(PLUGIN_GROUPS) as PluginGroup[];
const C = PLUGIN_COPY.columns;
const HEAD = 'px-4 py-3 font-normal';

/** Free and paid plugins for each job, next to the Live devices that already do it. */
export function PluginTable() {
  const [filter, setFilter] = useState<PluginFilter>('all');
  const [group, setGroup] = useState<GroupFilter>('all');

  const jobs = PLUGIN_JOBS.filter((j) => group === 'all' || j.group === group);
  const groups = GROUP_IDS.flatMap((g) => {
    const rows = jobs.filter((j) => j.group === g);
    return rows.length > 0 ? [{ id: g, label: PLUGIN_GROUPS[g], rows }] : [];
  });
  const showFree = filter !== 'paid';
  const showPaid = filter !== 'free';
  const columns = 2 + Number(showFree) + Number(showPaid);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-2">
        <div role="group" aria-label={PLUGIN_COPY.filterLabel} className="flex flex-wrap gap-1">
          {PLUGIN_FILTERS.map((f) => (
            <OptionButton key={f.id} on={filter === f.id} onClick={() => setFilter(f.id)}>
              {f.label}
            </OptionButton>
          ))}
        </div>
        <div role="group" aria-label={PLUGIN_COPY.groupLabel} className="flex flex-wrap gap-1">
          <OptionButton on={group === 'all'} onClick={() => setGroup('all')}>
            {PLUGIN_COPY.allGroups}
          </OptionButton>
          {GROUP_IDS.map((g) => (
            <OptionButton key={g} on={group === g} onClick={() => setGroup(g)}>
              {PLUGIN_GROUPS[g]}
            </OptionButton>
          ))}
        </div>
        <p aria-live="polite" className="font-mono text-[12px] tracking-[0.08em] text-dim">
          {jobs.length} {jobs.length === 1 ? 'job' : 'jobs'}
        </p>
      </div>

      {/* A table from 768px up; stacked cards below, where four columns will not fit. */}
      <div className="hidden overflow-hidden rounded-[4px] border border-line bg-panel md:block">
        <table className="w-full table-fixed border-collapse text-left">
          <caption className="sr-only">{PLUGIN_COPY.caption}</caption>
          <colgroup>
            <col className={columns === 4 ? 'w-[19%]' : 'w-[24%]'} />
            {showFree ? <col /> : null}
            {showPaid ? <col /> : null}
            <col className={columns === 4 ? 'w-[25%]' : 'w-[32%]'} />
          </colgroup>
          <thead>
            <tr className="font-mono text-[12px] uppercase tracking-[0.1em] text-dim">
              <th scope="col" className={HEAD}>
                {C.job}
              </th>
              {showFree ? (
                <th scope="col" className={HEAD}>
                  {C.free}
                </th>
              ) : null}
              {showPaid ? (
                <th scope="col" className={HEAD}>
                  {C.paid}
                </th>
              ) : null}
              <th scope="col" className={HEAD}>
                {C.live}
              </th>
            </tr>
          </thead>
          {groups.map((g) => (
            <tbody key={g.id}>
              <tr className="border-t border-line bg-inset">
                <th
                  scope="colgroup"
                  colSpan={columns}
                  className="px-4 py-2 font-mono text-[12px] font-normal uppercase tracking-[0.1em] text-pink"
                >
                  {g.label}
                </th>
              </tr>
              {g.rows.map((j) => (
                <tr key={j.job} className="border-t border-line align-top">
                  <th scope="row" className="px-4 py-3 text-[15px] font-semibold">
                    {j.job}
                  </th>
                  {showFree ? (
                    <td className="px-4 py-3">
                      <PluginPicks picks={j.free} note={j.freeNote} />
                    </td>
                  ) : null}
                  {showPaid ? (
                    <td className="px-4 py-3">
                      <PluginPicks picks={j.paid} />
                    </td>
                  ) : null}
                  <td className="px-4 py-3">
                    <LiveDevices job={j} />
                  </td>
                </tr>
              ))}
            </tbody>
          ))}
        </table>
      </div>

      <div className="flex flex-col gap-5 md:hidden">
        {groups.map((g) => (
          <section key={g.id} aria-labelledby={`plugins-${g.id}`} className="flex flex-col gap-2">
            <h3
              id={`plugins-${g.id}`}
              className="font-mono text-[12px] font-normal uppercase tracking-[0.1em] text-pink"
            >
              {g.label}
            </h3>
            <ul className="flex flex-col gap-2">
              {g.rows.map((j) => (
                <PluginCard key={j.job} job={j} showFree={showFree} showPaid={showPaid} />
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}

/** One job as a card, for phones, where the table's columns will not fit. */
function PluginCard({
  job: j,
  showFree,
  showPaid,
}: {
  job: PluginJob;
  showFree: boolean;
  showPaid: boolean;
}) {
  return (
    <li className="flex flex-col gap-3 rounded-[4px] border border-line bg-panel p-4">
      <h4 className="font-sans text-[17px] font-semibold tracking-normal">{j.job}</h4>
      <dl className="flex flex-col gap-3">
        {showFree ? (
          <div className="flex min-w-0 flex-col gap-1.5">
            <dt className="label text-[11px]">{C.free}</dt>
            <dd>
              <PluginPicks picks={j.free} note={j.freeNote} />
            </dd>
          </div>
        ) : null}
        {showPaid ? (
          <div className="flex min-w-0 flex-col gap-1.5">
            <dt className="label text-[11px]">{C.paid}</dt>
            <dd>
              <PluginPicks picks={j.paid} />
            </dd>
          </div>
        ) : null}
        <div className="flex min-w-0 flex-col gap-1.5">
          <dt className="label text-[11px]">{C.live}</dt>
          <dd>
            <LiveDevices job={j} />
          </dd>
        </div>
      </dl>
    </li>
  );
}
