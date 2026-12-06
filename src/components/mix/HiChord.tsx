/**
 * @file src/components/mix/HiChord.tsx
 * @author Asifur Rahman
 * @description The HiChord gear card on the Mix page: what it is and how to use it with Live.
 * Exports HiChord, a server component.
 */

import { GEAR } from '@/content/mix';

/** HiChord: what it is, and five steps for using it with Live. */
export function HiChord() {
  return (
    <article className="flex flex-wrap gap-8 rounded-[4px] border border-line bg-panel p-[22px]">
      <div className="flex min-w-0 flex-[1_1_300px] flex-col gap-3">
        <p className="font-mono text-[12px] uppercase tracking-[0.1em] text-blue">{GEAR.kicker}</p>
        <h3 className="text-[28px] leading-[1.1]">{GEAR.heading}</h3>
        <p className="text-dim">{GEAR.body}</p>
        <p className="text-[15px]">
          <span className="hl">{GEAR.highlight}</span>
        </p>
        <ul aria-label="HiChord features" className="flex flex-wrap gap-1">
          {GEAR.chips.map((c) => (
            <li key={c} className="rounded-[3px] bg-raised px-3 py-2 text-[14px]">
              {c}
            </li>
          ))}
        </ul>
      </div>
      <ol
        aria-label="Using HiChord with Live"
        className="flex min-w-0 flex-[2_1_420px] flex-col gap-2.5"
      >
        {GEAR.steps.map((s, i) => (
          <li key={s.title} className="flex gap-3">
            <span aria-hidden="true" className="font-mono font-bold text-amber">
              {i + 1}
            </span>
            <span>
              <strong className="font-semibold">{s.title}</strong>{' '}
              <span className="text-dim">{s.text}</span>
            </span>
          </li>
        ))}
      </ol>
    </article>
  );
}
