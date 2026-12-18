/**
 * @file src/components/synths/LearnFirst.tsx
 * @author Asifur Rahman
 * @description The "learn these first" list on the Synths page: five of Live's synths in order,
 * with what each is best for and why, as a panel for the Live instruments view. Exports
 * LearnFirst.
 */

import { LEARN_FIRST, LEARN_FIRST_COPY as COPY, instrumentAnchor } from '@/content/synths';
import { suiteOnly } from '@/content/editions';
import { SuiteTag } from '@/components/ui/SuiteTag';
import { Panel } from '@/components/v3';

const TERM = 'v3-label';

/**
 * Five of Live's synths in the order to learn them: what each is best for and why it comes
 * where it does. Each name links to its card in the instruments panel beside it.
 */
export function LearnFirst() {
  return (
    <Panel title={COPY.title} color="var(--color-blue)" meta={COPY.added} grow>
      <p className="text-[13.5px] leading-relaxed text-pretty text-dim">{COPY.intro}</p>
      <ol aria-label={COPY.listLabel} className="flex flex-col">
        {LEARN_FIRST.map((s, i) => {
          const suite = suiteOnly(s.name);
          return (
            <li key={s.name} className="flex gap-2.5 border-t border-line py-2.5">
              <span aria-hidden="true" className="mt-0.5 font-mono text-[11px] text-faint">
                {String(i + 1).padStart(2, '0')}
              </span>
              <div className="flex min-w-0 flex-col gap-1.5">
                <div className="text-[14px] font-semibold whitespace-nowrap text-ink">
                  <a
                    href={`#${instrumentAnchor(s.name)}`}
                    className="underline decoration-faint underline-offset-4 transition-colors hover:text-amber-text hover:decoration-amber"
                  >
                    {s.name}
                  </a>
                  {suite ? <SuiteTag device={suite} /> : null}
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className={TERM}>{COPY.best}</span>
                  <p className="text-[13.5px] leading-snug text-pretty text-ink">{s.best}</p>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className={TERM}>{COPY.why}</span>
                  <p className="text-[13.5px] leading-snug text-pretty text-dim">{s.why}</p>
                  {suite ? (
                    <p className="mt-1 text-[13.5px] leading-snug text-pretty text-dim">
                      <strong className="font-semibold text-ink">{COPY.standard}:</strong>{' '}
                      {suite.standard.replace(/^./, (c) => c.toUpperCase())}.
                    </p>
                  ) : null}
                </div>
              </div>
            </li>
          );
        })}
      </ol>
      <p className="border-t border-line pt-2.5 text-[13.5px] leading-snug text-pretty text-dim">
        {COPY.note}
      </p>
    </Panel>
  );
}
