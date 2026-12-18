/**
 * @file src/components/master/ExportSettings.tsx
 * @author Asifur Rahman
 * @description The Master page's export guide: Live's Export Audio/Video dialog setting by setting
 * (the workspace), and the steps, notes and sources (the guide column, also beside the
 * checklist). Exports ExportSettings and ExportGuide, server components.
 */

import { Callout, GuideSteps, Label, Panel } from '@/components/v3';
import {
  EXPORT_GROUPS,
  EXPORT_INTRO,
  EXPORT_NOTES,
  EXPORT_SOURCES,
  EXPORT_STEPS,
  MASTER_COPY,
} from '@/content/master';
import { LinkList, SourceLabel } from './shared';

/** Live's Export Audio/Video dialog, setting by setting, for a master. */
export function ExportSettings() {
  return (
    <Panel
      title={MASTER_COPY.exportTitle}
      color="var(--color-violet)"
      meta={MASTER_COPY.exportKeys}
      grow
    >
      <p className="text-[13.5px] leading-relaxed text-pretty text-dim">{EXPORT_INTRO.intro}</p>
      {EXPORT_GROUPS.map((g) => (
        <div key={g.title} className="flex flex-col">
          <Label className="pb-1.5">{g.title}</Label>
          <dl className="flex flex-col overflow-hidden rounded border border-line">
            {g.settings.map((s, i) => (
              <div
                key={s.name}
                className={`grid gap-x-4 gap-y-1 px-3.5 py-2 min-[760px]:grid-cols-[minmax(0,14rem)_minmax(0,11rem)_minmax(0,1fr)] ${i > 0 ? 'border-t border-line' : ''}`}
              >
                <dt className="text-[13.5px] font-semibold text-ink">{s.name}</dt>
                <dd className="font-mono text-[13px] text-ink">{s.value}</dd>
                <dd className="flex flex-wrap items-baseline justify-between gap-x-3 text-[13px] leading-relaxed text-dim">
                  <span className="min-w-0 flex-1 basis-[220px] text-pretty">{s.why}</span>
                  <SourceLabel source={s.source} />
                </dd>
              </div>
            ))}
          </dl>
        </div>
      ))}
    </Panel>
  );
}

/** How to open the dialog, the notes on dither and bit depth, and where the names come from. */
export function ExportGuide() {
  return (
    <Panel title={MASTER_COPY.exportStepsTitle} color="var(--color-violet)" grow>
      <GuideSteps steps={EXPORT_STEPS.map((s) => ({ lead: '', text: s }))} />
      <Callout label={MASTER_COPY.exportNotesLabel}>
        <ul className="flex flex-col gap-1.5">
          {EXPORT_NOTES.map((n) => (
            <li key={n}>{n}</li>
          ))}
        </ul>
      </Callout>
      <p className="text-[12.5px] leading-relaxed text-faint">
        Option names checked against <LinkList links={EXPORT_SOURCES} />.
      </p>
    </Panel>
  );
}
