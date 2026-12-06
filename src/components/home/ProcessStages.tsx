/**
 * @file src/components/home/ProcessStages.tsx
 * @author Asifur Rahman
 * @description The nine production stages on the home page. Picking a stage shows its steps, a tip
 * and a link to the page that covers it.
 */
'use client';

import Link from 'next/link';
import { useState } from 'react';
import { DEFAULT_STAGE, PROCESS } from '@/content/process';

/** Nine stage columns; picking one shows what to do in it. */
export function ProcessStages() {
  const [sel, setSel] = useState(DEFAULT_STAGE);
  const stage = PROCESS[sel]!;

  return (
    <div className="flex flex-col gap-7">
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(122px,100%),1fr))] gap-1">
        {PROCESS.map((g, i) => {
          const on = i === sel;
          return (
            <button
              key={g.n}
              type="button"
              aria-pressed={on}
              aria-controls="process-detail"
              onClick={() => setSel(i)}
              className="flex flex-col overflow-hidden rounded-[4px] border-2 bg-panel text-left text-ink transition-[border-color,transform] duration-150 active:scale-[0.97]"
              style={{ borderColor: on ? '#FFFFFF' : 'var(--color-line)' }}
            >
              <span
                className="block px-2 py-1.5 text-[13px] font-bold text-bg"
                style={{ background: g.color }}
              >
                {g.n} {g.name}
              </span>
              <span className="flex flex-col gap-[3px] p-1.5">
                {g.chips.map((c) => (
                  <span
                    key={c}
                    className="block rounded-[3px] bg-raised px-2 py-1.5 text-[12px] leading-[1.3]"
                  >
                    {c}
                  </span>
                ))}
              </span>
            </button>
          );
        })}
      </div>

      <div
        id="process-detail"
        aria-live="polite"
        className="flex flex-wrap gap-8 rounded-[6px] border border-line bg-panel p-[22px]"
      >
        <div className="flex min-w-0 flex-[1_1_280px] flex-col gap-3">
          <span className="tag self-start" style={{ background: stage.color }}>
            Stage {stage.n} of 9
          </span>
          <h3 className="text-[30px] font-semibold leading-[1.1]">{stage.title}</h3>
          <p className="text-dim">{stage.intro}</p>
          <p className="text-[15px]">
            <span className="hl">{stage.tip}</span>
          </p>
          <Link
            href={stage.href}
            className="self-start py-2 text-[15px] font-semibold text-amber underline max-[820px]:py-3 underline-offset-2 hover:text-[#FFD27A]"
          >
            {stage.linkLabel}
          </Link>
        </div>
        <ol className="flex min-w-0 flex-[2_1_420px] flex-col gap-2.5">
          {stage.steps.map((t, i) => (
            <li key={t} className="flex gap-3">
              <span className="font-mono font-bold text-amber">{i + 1}</span>
              <span>{t}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
