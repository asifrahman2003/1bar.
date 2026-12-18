/**
 * @file src/components/master/FinishSteps.tsx
 * @author Asifur Rahman
 * @description The guide column of the Master page's Chain and Tips views: the numbered steps
 * that define a finished mix, and the "In your process" line. Exports FinishSteps.
 */

import Link from 'next/link';
import { Callout, GuideSteps, Panel } from '@/components/v3';
import { FINISH_INTRO, FINISH_STEPS, MASTER_COPY, PROCESS_LINE } from '@/content/master';
import { InlineText, LINK_CLASS, SourceLabel } from './shared';

const STEPS = FINISH_STEPS.map((s) => ({
  lead: s.lead,
  text: (
    <>
      <InlineText text={s.text} link={s.link} /> <SourceLabel source={s.source} />
    </>
  ),
}));

/** What "done" means before you start mastering, then where this page sits in your process. */
export function FinishSteps() {
  const p = PROCESS_LINE;
  return (
    <Panel title={FINISH_INTRO.title} color="var(--color-green)" grow>
      <p className="text-[13.5px] leading-relaxed text-pretty text-dim">{FINISH_INTRO.intro}</p>
      <GuideSteps steps={STEPS} />
      <Callout label={MASTER_COPY.processLabel}>
        {p.before}
        <Link href={p.stage.href} className={LINK_CLASS}>
          {p.stage.label}
        </Link>
        {p.middle}
        <Link href={p.mix.href} className={LINK_CLASS}>
          {p.mix.label}
        </Link>
        {p.after}
      </Callout>
    </Panel>
  );
}
