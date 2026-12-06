/**
 * @file src/components/synths/LearnFirst.tsx
 * @author Asifur Rahman
 * @description The "learn these first" list on the Synths page: five of Live's synths in order,
 * with what each is best for and why. Exports LearnFirst.
 */

import { LEARN_FIRST, LEARN_FIRST_COPY as COPY, instrumentAnchor } from '@/content/synths';
import { suiteOnly } from '@/content/editions';
import { SuiteTag } from '@/components/ui/SuiteTag';

const TERM = 'label text-[11px] md:sr-only';

/**
 * Five of Live's synths in the order to learn them: what each is best for and why it comes
 * where it does. One list at every width: a row of columns from 768px, stacked below.
 */
export function LearnFirst() {
  return (
    <section aria-labelledby="learn-first-title" className="flex flex-col gap-3">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h3 id="learn-first-title" className="font-sans text-[20px] font-semibold tracking-normal">
          {COPY.title}
        </h3>
        <span className="font-mono text-[12px] tracking-[0.1em] text-blue">{COPY.added}</span>
      </div>
      <p className="max-w-[72ch] text-[14px] text-dim">{COPY.intro}</p>
      <div className="overflow-hidden rounded-[4px] border border-line bg-panel">
        <div
          aria-hidden="true"
          className="hidden grid-cols-[28px_150px_minmax(0,1fr)_minmax(0,1.5fr)] gap-x-5 px-4 py-3 font-mono text-[12px] tracking-[0.1em] text-dim uppercase md:grid"
        >
          <span />
          <span>Synth</span>
          <span>{COPY.best}</span>
          <span>{COPY.why}</span>
        </div>
        <ol aria-label={COPY.listLabel}>
          {LEARN_FIRST.map((s, i) => {
            const suite = suiteOnly(s.name);
            return (
              <li
                key={s.name}
                className="grid grid-cols-[20px_minmax(0,1fr)] gap-x-3 gap-y-2 border-line px-4 py-3.5 not-first:border-t md:grid-cols-[28px_150px_minmax(0,1fr)_minmax(0,1.5fr)] md:gap-x-5 md:border-t"
              >
                <span
                  aria-hidden="true"
                  className="font-mono text-[13px] leading-[26px] font-bold text-amber"
                >
                  {i + 1}
                </span>
                <div className="text-[16px] font-semibold">
                  <a
                    href={`#${instrumentAnchor(s.name)}`}
                    className="underline decoration-faint underline-offset-4 transition-colors hover:text-amber hover:decoration-amber"
                  >
                    {s.name}
                  </a>
                  {suite ? <SuiteTag device={suite} /> : null}
                </div>
                <div className="col-start-2 flex flex-col gap-0.5 md:col-start-auto">
                  <span className={TERM}>{COPY.best}</span>
                  <p className="text-[14px]">{s.best}</p>
                </div>
                <div className="col-start-2 flex flex-col gap-0.5 md:col-start-auto">
                  <span className={TERM}>{COPY.why}</span>
                  <p className="text-[14px] text-dim">{s.why}</p>
                  {suite ? (
                    <p className="mt-1 text-[14px] text-dim">
                      <strong className="font-semibold text-ink">{COPY.standard}:</strong>{' '}
                      {suite.standard.replace(/^./, (c) => c.toUpperCase())}.
                    </p>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ol>
      </div>
      <p className="text-[14px] text-dim">{COPY.note}</p>
    </section>
  );
}
