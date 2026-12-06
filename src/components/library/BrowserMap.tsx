/**
 * @file src/components/library/BrowserMap.tsx
 * @author Asifur Rahman
 * @description The Library page's map of Live's browser sidebar: pick a label to see what it holds,
 * when to use it and a tip. Exports BrowserMap.
 */
'use client';

import { useCallback, useRef, useState, type CSSProperties } from 'react';
import {
  BROWSER_GROUPS,
  BROWSER_LABELS,
  DEFAULT_LABEL,
  FINDS,
  LIBRARY_COPY,
  type BrowserLabel,
  type BrowserLabelName,
} from '@/content/library';
import { ChoiceGroup } from '@/components/ui/ChoiceGroup';

const COPY = LIBRARY_COPY.browser;
/** Widened so optional fields like `examples` can be read on every label. */
const LABELS: readonly (BrowserLabel & { name: BrowserLabelName })[] = BROWSER_LABELS;
const GROUP_COLOR = new Map(BROWSER_GROUPS.map((g) => [g.name, g.color]));

/**
 * Live's browser sidebar as a list of labels, with a detail panel for the picked one.
 * The panel is sticky beside the list on desktop, offset by the real header height.
 */
export function BrowserMap() {
  const [current, setCurrent] = useState<BrowserLabelName>(DEFAULT_LABEL);
  const detailRef = useRef<HTMLDivElement>(null);

  const pick = useCallback((name: BrowserLabelName) => {
    setCurrent(name);
    // When the panel is off screen (on phones it sits below the list), bring it into view.
    // The short delay lets the new label render first, so the measured position is current.
    window.setTimeout(() => {
      const el = detailRef.current;
      if (!el) return;
      const top = el.getBoundingClientRect().top;
      if (top < 0 || top > window.innerHeight * 0.6) {
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
      }
    }, 40);
  }, []);

  const cur = LABELS.find((l) => l.name === current) ?? LABELS[0];
  if (!cur) return null;
  const curColor = GROUP_COLOR.get(cur.group);

  return (
    <div className="flex flex-col gap-7">
      <ChoiceGroup
        label={COPY.findsLabel}
        labelClassName="label"
        options={FINDS.map((f) => ({ value: f.to, label: f.label }))}
        value={null}
        onChange={pick}
        action
        ghost
        chipClassName="font-semibold"
        placeholder="Pick what you need"
      />

      <div className="flex flex-wrap items-start gap-2">
        <div
          role="group"
          aria-label={COPY.labelsAria}
          className="flex min-w-0 flex-[1_1_250px] flex-col gap-3.5 rounded-[4px] border border-line bg-panel p-3"
        >
          {BROWSER_GROUPS.map((g) => (
            <div key={g.name} className="flex flex-col gap-0.5">
              <div className="label px-2.5 py-1" id={`lib-group-${g.name.toLowerCase()}`}>
                {g.name}
              </div>
              <ul
                aria-labelledby={`lib-group-${g.name.toLowerCase()}`}
                className="flex flex-col gap-0.5"
              >
                {LABELS.filter((l) => l.group === g.name).map((l) => {
                  const on = l.name === current;
                  return (
                    <li key={l.name}>
                      <button
                        type="button"
                        aria-pressed={on}
                        onClick={() => pick(l.name)}
                        className={`flex min-h-11 w-full items-center gap-2.5 rounded-[4px] px-2.5 py-1.5 text-left text-[15px] transition-colors ${
                          on ? 'bg-[#3a3a3a] font-semibold' : 'hover:bg-[#2e2e2e]'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className="size-2.5 flex-none rounded-[2px]"
                          style={{ background: on ? g.color : '#555555' }}
                        />
                        <span>{l.name}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>

        <div
          ref={detailRef}
          id="lib-detail"
          aria-live="polite"
          className="panel flex min-w-0 flex-[999_1_520px] flex-col self-start min-[821px]:sticky min-[821px]:top-[calc(var(--header-h,0px)+16px)]"
        >
          <div className="panel-head" style={{ '--head': curColor } as CSSProperties}>
            <span aria-hidden="true" className="size-2.5 rounded-[2px] bg-bg" />
            <span>{cur.name}</span>
            <span className="ml-auto font-mono text-[11px] font-medium tracking-wide uppercase">
              {cur.group}
            </span>
          </div>
          <div className="flex flex-col gap-[18px] p-[22px]">
            <h3 className="text-[34px] font-medium">{cur.name}</h3>
            <div className="flex flex-col gap-1">
              <div className="label">{COPY.whatLabel}</div>
              <p className="text-[17px]">{cur.what}</p>
            </div>
            <div className="flex flex-col gap-1">
              <div className="label">{COPY.whenLabel}</div>
              <p className="text-[17px]">{cur.when}</p>
            </div>
            <div className="flex flex-col gap-1">
              <div className="label">{COPY.tipLabel}</div>
              <p className="text-[16px]">
                <span className="hl">{cur.tip}</span>
              </p>
            </div>
            {cur.examples ? (
              <div className="flex flex-col gap-2">
                <div className="label">{cur.examples.title}</div>
                <ul className="flex flex-wrap gap-1">
                  {cur.examples.items.map((x) => (
                    <li key={x} className="rounded-[3px] bg-raised px-3 py-2 text-[14px]">
                      {x}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            {cur.more ? (
              <a
                href={cur.more.href}
                className="self-start text-[15px] text-amber underline decoration-amber/50 underline-offset-2 transition-colors hover:decoration-amber"
              >
                {cur.more.label}
              </a>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
