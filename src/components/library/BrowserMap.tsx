/**
 * @file src/components/library/BrowserMap.tsx
 * @author Asifur Rahman
 * @description The Library page's map of Live's browser sidebar, as two v3 Panels: BrowserLabels
 * (the "I am looking for" dropdown and the labels in their groups, for the browser column) and
 * LabelDetail (what the picked label holds, when to use it and a tip). Also exports
 * useBrowserLabel, the shared pick state, which brings the detail into view on phones.
 */
'use client';

import { useCallback, useRef, useState, type RefObject } from 'react';
import { Callout, Label, ListRow, Panel, Select, Tag } from '@/components/v3';
import {
  BROWSER_GROUPS,
  BROWSER_LABELS,
  DEFAULT_LABEL,
  FINDS,
  LIBRARY_COPY,
  type BrowserLabel,
  type BrowserLabelName,
} from '@/content/library';

const COPY = LIBRARY_COPY.browser;
/** Widened so optional fields like `examples` can be read on every label. */
export const LABELS: readonly (BrowserLabel & { name: BrowserLabelName })[] = BROWSER_LABELS;
export const GROUP_COLOR = new Map(BROWSER_GROUPS.map((g) => [g.name, g.color]));

/**
 * The picked label, and a ref for its detail panel. Picking scrolls the panel into view when it
 * is off screen (on phones it sits below the list); on desktop it is always in view.
 */
export function useBrowserLabel() {
  const [current, setCurrent] = useState<BrowserLabelName>(DEFAULT_LABEL);
  const detailRef = useRef<HTMLDivElement>(null);

  const pick = useCallback((name: BrowserLabelName) => {
    setCurrent(name);
    // The short delay lets the new label render first, so the measured position is current.
    window.setTimeout(() => {
      const el = detailRef.current;
      if (!el) return;
      const top = el.getBoundingClientRect().top;
      if (top < 0 || top > window.innerHeight * 0.6) {
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      }
    }, 40);
  }, []);

  return { current, pick, detailRef };
}

/** The browser column: the "I am looking for" shortcuts and every label in its group. */
export function BrowserLabels({
  current,
  onPick,
}: {
  current: BrowserLabelName;
  onPick: (name: BrowserLabelName) => void;
}) {
  return (
    <Panel
      title={COPY.title}
      meta={`${LABELS.length} labels`}
      grow
      padded={false}
      // Unpadded and gapless: the groups follow the picker straight on, like Live's sidebar.
      bodyClassName="gap-0"
    >
      <div className="flex flex-none flex-col gap-1.5 border-b border-line p-3.5">
        <div aria-hidden="true" className="v3-label">
          {COPY.findsLabel}
        </div>
        <Select
          label={COPY.findsLabel}
          options={FINDS.map((f) => ({ value: f.to, label: f.label }))}
          value={null}
          onChange={onPick}
          placeholder="Pick what you need"
        />
      </div>
      <div role="group" aria-label={COPY.labelsAria} className="flex flex-col pb-1">
        {BROWSER_GROUPS.map((g) => {
          const id = `lib-group-${g.name.toLowerCase()}`;
          return (
            <div key={g.name} className="flex flex-col">
              <div
                id={id}
                className="v3-label flex items-center gap-2 border-b border-line bg-head/60 px-3 pt-2.5 pb-1.5"
              >
                <span
                  aria-hidden="true"
                  className="size-2 flex-none rounded-[2px]"
                  style={{ background: g.color }}
                />
                {g.name}
              </div>
              <ul aria-labelledby={id} className="flex flex-col">
                {LABELS.filter((l) => l.group === g.name).map((l) => (
                  <li key={l.name}>
                    <ListRow
                      selected={l.name === current}
                      onSelect={() => onPick(l.name)}
                      title={<span className="whitespace-nowrap">{l.name}</span>}
                    />
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </Panel>
  );
}

/** What the picked label holds, when to go there, a tip, and examples. */
export function LabelDetail({
  current,
  panelRef,
}: {
  current: BrowserLabelName;
  panelRef: RefObject<HTMLDivElement | null>;
}) {
  const cur = LABELS.find((l) => l.name === current) ?? LABELS[0];
  if (!cur) return null;
  return (
    <div
      ref={panelRef}
      id="lib-detail"
      aria-live="polite"
      className="flex flex-none scroll-mt-[calc(var(--header-h,0px)+8px)] flex-col"
    >
      <Panel title={cur.name} color={GROUP_COLOR.get(cur.group)} meta={cur.group} scroll={false}>
        <div className="grid gap-3.5 sm:grid-cols-2">
          <div className="flex flex-col gap-1">
            <Label>{COPY.whatLabel}</Label>
            <p className="text-[14px] leading-relaxed text-pretty text-ink">{cur.what}</p>
          </div>
          <div className="flex flex-col gap-1">
            <Label>{COPY.whenLabel}</Label>
            <p className="text-[14px] leading-relaxed text-pretty text-ink">{cur.when}</p>
          </div>
        </div>
        <Callout label={COPY.tipLabel}>{cur.tip}</Callout>
        {cur.examples || cur.more ? (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            {cur.examples ? (
              <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                <Label className="mr-1">{cur.examples.title}</Label>
                {cur.examples.items.map((x) => (
                  <Tag key={x}>{x}</Tag>
                ))}
              </div>
            ) : null}
            {cur.more ? (
              <a
                href={cur.more.href}
                className="text-[13.5px] text-amber-text underline underline-offset-2 hover:text-amber"
              >
                {cur.more.label}
                {/* An in-page link points down the page to what it opens. */}
                {cur.more.href.startsWith('#') ? (
                  <>
                    {' '}
                    <span aria-hidden="true" className="v3-arrow-d">
                      ↓
                    </span>
                  </>
                ) : null}
              </a>
            ) : null}
          </div>
        ) : null}
      </Panel>
    </div>
  );
}
