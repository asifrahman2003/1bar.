/**
 * @file src/components/master/FinishSteps.tsx
 * @author Asifur Rahman
 * @description The top of the Master page: the "In your process" line and the numbered steps that
 * define a finished mix. Exports ProcessLine and FinishSteps.
 */

import Link from 'next/link';
import { LinkedText } from '@/components/sampling/LinkedText';
import { FINISH_STEPS, PROCESS_LINE } from '@/content/master';
import { LINK_CLASS, SourceLabel } from './shared';

/** The "In your process" line at the top of the page. */
export function ProcessLine() {
  const p = PROCESS_LINE;
  return (
    <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1 rounded-[4px] border border-line bg-panel px-4 py-3 text-[15px]">
      <span className="label">{p.lead}</span>
      <span className="text-dim">
        {p.before}
        <Link href={p.stage.href} className={LINK_CLASS}>
          {p.stage.label}
        </Link>
        {p.middle}
        <Link href={p.mix.href} className={LINK_CLASS}>
          {p.mix.label}
        </Link>
        {p.after}
      </span>
    </p>
  );
}

/** What "done" means before you start mastering, as numbered steps. */
export function FinishSteps() {
  return (
    <ol className="panel grid grid-cols-[repeat(auto-fit,minmax(min(340px,100%),1fr))] gap-x-8 gap-y-5 p-[22px]">
      {FINISH_STEPS.map((s, i) => (
        <li key={s.lead} className="flex gap-3">
          <span aria-hidden="true" className="w-4 flex-none font-mono font-bold text-amber">
            {i + 1}
          </span>
          <div className="flex min-w-0 flex-col gap-1">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3">
              <strong className="font-semibold">{s.lead}</strong>
              <SourceLabel source={s.source} />
            </div>
            <p className="text-[15px] text-dim">
              <LinkedText text={s.text} link={s.link} />
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}
