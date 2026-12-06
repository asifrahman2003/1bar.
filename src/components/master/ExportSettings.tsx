/**
 * @file src/components/master/ExportSettings.tsx
 * @author Asifur Rahman
 * @description The Master page's export guide: the steps, then Live's Export Audio/Video dialog
 * setting by setting. Exports ExportSettings, a server component.
 */

import { Panel } from '@/components/ui/Panel';
import { EXPORT_GROUPS, EXPORT_NOTES, EXPORT_SOURCES, EXPORT_STEPS } from '@/content/master';
import { LinkList, SourceLabel } from './shared';

/** Live's Export Audio/Video dialog, setting by setting, for a master. */
export function ExportSettings() {
  return (
    <div className="flex flex-col gap-3">
      <ol className="panel flex flex-col gap-3 p-5">
        {EXPORT_STEPS.map((s, i) => (
          <li key={s} className="flex gap-3">
            <span aria-hidden="true" className="w-4 flex-none font-mono font-bold text-amber">
              {i + 1}
            </span>
            <span>{s}</span>
          </li>
        ))}
      </ol>

      <Panel
        title="Export Audio/Video"
        color="var(--color-violet)"
        meta="Cmd Shift R"
        bodyClassName="flex flex-col gap-5 p-4 sm:p-[22px]"
      >
        {EXPORT_GROUPS.map((g) => (
          <div key={g.title} className="flex flex-col gap-1">
            <h3 className="label pb-1 font-normal">{g.title}</h3>
            <dl className="flex flex-col">
              {g.settings.map((s) => (
                <div
                  key={s.name}
                  className="grid gap-x-5 gap-y-1 border-t border-line py-2.5 md:grid-cols-[minmax(0,15rem)_minmax(0,12rem)_minmax(0,1fr)]"
                >
                  <dt className="font-mono text-[13px] text-dim">{s.name}</dt>
                  <dd className="font-semibold text-amber">{s.value}</dd>
                  <dd className="flex flex-wrap items-baseline justify-between gap-x-3 text-[14px] text-dim">
                    <span className="min-w-0 flex-1 basis-[240px]">{s.why}</span>
                    <SourceLabel source={s.source} />
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        ))}

        <ul className="flex flex-col gap-1.5 border-t border-line pt-4 text-[14px] text-dim">
          {EXPORT_NOTES.map((n) => (
            <li key={n}>{n}</li>
          ))}
        </ul>
      </Panel>

      <p className="text-[14px] text-dim">
        Option names checked against <LinkList links={EXPORT_SOURCES} />.
      </p>
    </div>
  );
}
