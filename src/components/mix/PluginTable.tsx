/**
 * @file src/components/mix/PluginTable.tsx
 * @author Asifur Rahman
 * @description Free and paid plugins for each mixing job, beside the Live devices that already do
 * it. PluginFilters is the browser panel (price and group filters); PluginTable is the table, or
 * cards when its panel is narrow. Exports PluginFilters, PluginTable and the filter types.
 */
'use client';

import { Button, Label, List, ListRow, Panel } from '@/components/v3';
import {
  PLUGIN_COPY,
  PLUGIN_FILTERS,
  PLUGIN_GROUPS,
  PLUGIN_JOBS,
  PLUGINS_INTRO,
  type PluginFilter,
  type PluginGroup,
  type PluginJob,
} from '@/content/mix';
import { LiveDevices, PluginPicks } from './PluginPicks';

export type GroupFilter = 'all' | PluginGroup;

const GROUP_IDS = Object.keys(PLUGIN_GROUPS) as PluginGroup[];
const C = PLUGIN_COPY.columns;
const HEAD = 'v3-label px-3.5 py-2 text-[10.5px]';

const jobsIn = (group: GroupFilter) =>
  PLUGIN_JOBS.filter((j) => group === 'all' || j.group === group);

/** The price filter and the job groups, for the browser column. */
export function PluginFilters({
  filter,
  group,
  onFilter,
  onGroup,
}: {
  filter: PluginFilter;
  group: GroupFilter;
  onFilter: (f: PluginFilter) => void;
  onGroup: (g: GroupFilter) => void;
}) {
  const groups: readonly { id: GroupFilter; label: string }[] = [
    { id: 'all', label: PLUGIN_COPY.allGroups },
    ...GROUP_IDS.map((g) => ({ id: g, label: PLUGIN_GROUPS[g] })),
  ];
  return (
    <Panel title={PLUGIN_COPY.filterTitle} color="var(--color-pink)" className="flex-none">
      <Label>{PLUGIN_COPY.filterLabel}</Label>
      <div
        role="group"
        aria-label={PLUGIN_COPY.filterLabel}
        className="-mt-2 grid grid-cols-3 gap-1"
      >
        {PLUGIN_FILTERS.map((f) => (
          <Button key={f.id} size="sm" pressed={filter === f.id} onClick={() => onFilter(f.id)}>
            {f.label}
          </Button>
        ))}
      </div>
      <Label>{PLUGIN_COPY.groupLabel}</Label>
      {/* List pulls itself out to the panel's edges; the padding keeps it under the label. */}
      <div className="pt-2">
        <List label={PLUGIN_COPY.groupLabel}>
          {groups.map((g) => (
            <ListRow
              key={g.id}
              selected={group === g.id}
              onSelect={() => onGroup(g.id)}
              title={<span className="whitespace-nowrap">{g.label}</span>}
              trailing={<span aria-hidden="true">{jobsIn(g.id).length}</span>}
            />
          ))}
        </List>
      </div>
    </Panel>
  );
}

/** Free and paid plugins for each job, next to the Live devices that already do it. */
export function PluginTable({ filter, group }: { filter: PluginFilter; group: GroupFilter }) {
  const jobs = jobsIn(group);
  const groups = GROUP_IDS.flatMap((g) => {
    const rows = jobs.filter((j) => j.group === g);
    return rows.length > 0 ? [{ id: g, label: PLUGIN_GROUPS[g], rows }] : [];
  });
  const showFree = filter !== 'paid';
  const showPaid = filter !== 'free';
  const columns = 2 + Number(showFree) + Number(showPaid);

  return (
    <Panel
      title={PLUGINS_INTRO.title}
      color="var(--color-pink)"
      meta={
        <span aria-live="polite">
          {jobs.length} {jobs.length === 1 ? 'job' : 'jobs'}
        </span>
      }
      grow
      bodyClassName="@container"
    >
      <p className="text-[13.5px] leading-relaxed text-pretty text-dim">{PLUGINS_INTRO.intro}</p>

      {/* A table when the panel is wide enough; stacked cards when four columns will not fit. */}
      <div className="hidden flex-none overflow-hidden rounded border border-line @min-[600px]:block">
        <table className="w-full table-fixed border-collapse text-left">
          <caption className="sr-only">{PLUGIN_COPY.caption}</caption>
          <colgroup>
            <col className={columns === 4 ? 'w-[19%]' : 'w-[24%]'} />
            {showFree ? <col /> : null}
            {showPaid ? <col /> : null}
            <col className={columns === 4 ? 'w-[25%]' : 'w-[32%]'} />
          </colgroup>
          <thead className="bg-head">
            <tr>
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
                  className="px-3.5 pt-2 pb-1 text-[11px] font-semibold tracking-[0.06em] text-dim uppercase"
                >
                  {g.label}
                </th>
              </tr>
              {g.rows.map((j) => (
                <tr
                  key={j.job}
                  className="border-t border-line align-top transition-colors hover:bg-white/[0.025]"
                >
                  <th scope="row" className="px-3.5 py-2.5 text-[13.5px] font-semibold text-ink">
                    {j.job}
                  </th>
                  {showFree ? (
                    <td className="px-3.5 py-2.5">
                      <PluginPicks picks={j.free} note={j.freeNote} />
                    </td>
                  ) : null}
                  {showPaid ? (
                    <td className="px-3.5 py-2.5">
                      <PluginPicks picks={j.paid} />
                    </td>
                  ) : null}
                  <td className="px-3.5 py-2.5">
                    <LiveDevices job={j} />
                  </td>
                </tr>
              ))}
            </tbody>
          ))}
        </table>
      </div>

      <div className="flex flex-col gap-4 @min-[600px]:hidden">
        {groups.map((g) => (
          <section key={g.id} aria-labelledby={`plugins-${g.id}`} className="flex flex-col gap-2">
            <h3 id={`plugins-${g.id}`} className="v3-label">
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

      <p className="flex-none text-[12.5px] leading-relaxed text-faint">{PLUGINS_INTRO.footnote}</p>
    </Panel>
  );
}

/** One job as a card, for narrow panels, where the table's columns will not fit. */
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
    <li className="flex flex-col gap-3 rounded border border-line bg-inset/60 px-3.5 py-3">
      <h4 className="text-[14px] font-semibold tracking-normal text-ink">{j.job}</h4>
      <dl className="flex flex-col gap-3">
        {showFree ? (
          <div className="flex min-w-0 flex-col gap-1.5">
            <dt className="v3-label text-[10.5px]">{C.free}</dt>
            <dd>
              <PluginPicks picks={j.free} note={j.freeNote} />
            </dd>
          </div>
        ) : null}
        {showPaid ? (
          <div className="flex min-w-0 flex-col gap-1.5">
            <dt className="v3-label text-[10.5px]">{C.paid}</dt>
            <dd>
              <PluginPicks picks={j.paid} />
            </dd>
          </div>
        ) : null}
        <div className="flex min-w-0 flex-col gap-1.5">
          <dt className="v3-label text-[10.5px]">{C.live}</dt>
          <dd>
            <LiveDevices job={j} />
          </dd>
        </div>
      </dl>
    </li>
  );
}
