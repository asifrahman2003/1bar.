/**
 * @file src/components/sampling/Acapella.tsx
 * @author Asifur Rahman
 * @description Acapella content for the Sampling page: where acapellas come from, the hook-chopping
 * lesson and what the vocal does in each section. Exports AcapellaSources, HookLesson and
 * TrackPlaces.
 */

import { Panel } from '@/components/ui/Panel';
import { ACAPELLA_SOURCES, HOOK_LESSON, HOOK_MOVES, TRACK_PLACES } from '@/content/sampling';
import { LinkedText } from './LinkedText';

/** Where acapellas come from, with what you are allowed to do with each. */
export function AcapellaSources() {
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(min(270px,100%),1fr))] gap-2">
      {ACAPELLA_SOURCES.map((s) => (
        <Panel
          key={s.title}
          title={s.title}
          color={s.color}
          className="flex flex-col"
          bodyClassName="flex flex-col gap-2 px-4 pt-3.5 pb-4"
        >
          <p className="text-[15px]">
            <LinkedText text={s.body} link={s.link} />
          </p>
          <p className="text-[14px] text-dim">
            <strong className="font-semibold text-ink">Rights:</strong> {s.rights}
          </p>
        </Panel>
      ))}
    </div>
  );
}

/** The seven-step lesson that takes a raw acapella to a chopped hook. */
export function HookLesson() {
  return (
    <Panel
      title={HOOK_LESSON.label}
      color="var(--color-blue)"
      meta={HOOK_LESSON.meta}
      bodyClassName="flex flex-wrap gap-x-8 gap-y-6 p-4 sm:p-[22px]"
    >
      <div className="flex min-w-0 flex-[1_1_260px] flex-col gap-3">
        <h3 className="text-[26px]">{HOOK_LESSON.title}</h3>
        <p className="text-[15px]">
          <span className="hl">{HOOK_LESSON.key}</span>
        </p>
      </div>
      <ol className="flex min-w-0 flex-[2_1_420px] flex-col gap-2.5">
        {HOOK_MOVES.map((m, i) => (
          <li key={m.title} className="flex gap-3">
            <span aria-hidden="true" className="font-mono font-bold text-amber">
              {i + 1}
            </span>
            <span className="min-w-0">
              <strong className="font-semibold">{m.title}</strong>{' '}
              <span className="text-dim">
                <LinkedText text={m.body} link={m.link} />
              </span>
            </span>
          </li>
        ))}
      </ol>
    </Panel>
  );
}

/** What the vocal does in each section of the arrangement. */
export function TrackPlaces() {
  return (
    <div className="rounded-[4px] border border-line bg-panel">
      <div
        aria-hidden="true"
        className="hidden grid-cols-[1fr_2.4fr] gap-3.5 px-4 py-3 font-mono text-[12px] uppercase tracking-[0.1em] text-dim sm:grid"
      >
        <span>Section</span>
        <span>What the vocal does</span>
      </div>
      <dl>
        {TRACK_PLACES.map((p, i) => (
          <div
            key={p.section}
            className={`grid gap-1 px-4 py-3 sm:grid-cols-[1fr_2.4fr] sm:items-start sm:gap-3.5 ${
              i > 0 ? 'border-t border-line' : 'sm:border-t sm:border-line'
            }`}
          >
            <dt className="font-semibold">{p.section}</dt>
            <dd className="text-[14px] text-dim">{p.body}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
