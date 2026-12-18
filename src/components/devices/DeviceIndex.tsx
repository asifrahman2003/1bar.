/**
 * @file src/components/devices/DeviceIndex.tsx
 * @author Asifur Rahman
 * @description The Devices page (/devices) as a v3 page: Live's browser categories on the left, the
 * devices of the chosen category in the middle (grouped by family, the way Live's browser groups
 * them) and what a guide holds on the right. Exports `DeviceIndex`, a client component.
 *
 * `?kind=<id>` picks a category, so a filtered list can be linked to and survives Back. The picked
 * category opens like a folder in Live's browser: its families sit indented under it, each with
 * its device count, and jump to that family in the list.
 */

'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import { PageHeader } from '@/components/shell/PageHeader';
import { Callout, Columns, GuideSteps, List, ListRow, Panel, Tag } from '@/components/v3';
import { useQueryParam } from '@/hooks/useQuery';

export interface DeviceCard {
  slug: string;
  name: string;
  suite: boolean;
  useFor: string;
}

export interface DeviceKindGroup {
  /** URL id, e.g. "audio-effect". */
  id: string;
  title: string;
  families: readonly { family: string; devices: readonly DeviceCard[] }[];
}

const ALL = 'all';

/** The id of a family's block in the workspace: "audio-effect-reverb-and-delay". */
const familyId = (kind: string, family: string) =>
  `${kind}-${family.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;

/** Scrolls the workspace (or the page, on phones) to a family's block. */
function jumpTo(id: string) {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document
    .getElementById(id)
    ?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
}

const STEPS = [
  { lead: 'Overview.', text: 'When to use it, where to start, things to try and common mistakes.' },
  { lead: 'Modes and menus.', text: 'Every mode and chooser on the device, one table per menu.' },
  { lead: 'Device map.', text: 'A Live 12 screenshot with every control numbered. Tap a number.' },
  { lead: 'Read more.', text: 'Its note, the Live manual and devices it pairs with.' },
];

export function DeviceIndex({ kinds }: { kinds: readonly DeviceKindGroup[] }) {
  const asked = useQueryParam('kind');
  const current = kinds.find((k) => k.id === asked);
  const shown = current ? [current] : kinds;
  const count = (k: DeviceKindGroup) => k.families.reduce((a, f) => a + f.devices.length, 0);
  const total = kinds.reduce((a, k) => a + count(k), 0);
  const shownCount = shown.reduce((a, k) => a + count(k), 0);

  const pick = (id: string) => {
    // Pass null: Next treats a state object of its own as internal and skips the sync.
    window.history.replaceState(null, '', id === ALL ? '/devices' : `/devices?kind=${id}`);
  };

  const rows: ReactNode[] = [
    <ListRow
      key={ALL}
      selected={!current}
      onSelect={() => pick(ALL)}
      title="All devices"
      trailing={total}
    />,
  ];
  for (const k of kinds) {
    rows.push(
      <ListRow
        key={k.id}
        selected={current?.id === k.id}
        onSelect={() => pick(k.id)}
        title={k.title}
        trailing={count(k)}
      />,
    );
    // A category with one family of its own name (Modulators) has nothing to open.
    const open =
      current?.id === k.id && !(k.families.length === 1 && k.families[0]?.family === k.title);
    if (!open) continue;
    for (const f of k.families) {
      rows.push(
        <button
          key={`${k.id}/${f.family}`}
          type="button"
          aria-label={`${f.family}, ${f.devices.length} devices`}
          onClick={() => jumpTo(familyId(k.id, f.family))}
          className="flex w-full items-center gap-2.5 py-1.5 pr-3 pl-7 text-left text-[13px] leading-tight text-dim transition-colors hover:bg-inset/50 hover:text-ink"
        >
          <span className="min-w-0 flex-1">{f.family}</span>
          <span className="flex-none font-mono text-[11px] text-faint">{f.devices.length}</span>
        </button>,
      );
    }
  }

  const browser = (
    <Panel title="Browser" grow>
      <List label="Device categories">{rows}</List>
    </Panel>
  );

  const guide = (
    <>
      <Panel title="What a guide holds" scroll={false}>
        <p className="-mt-0.5 text-[13.5px] leading-relaxed text-dim">
          Every device has its own page, built from a screenshot of Live 12 and the Live manual.
        </p>
        <GuideSteps steps={STEPS} />
      </Panel>
      <Panel title="Editions" grow>
        <Callout label="Suite only">
          Devices tagged Suite come with Live 12 Suite. Each of their guides names the route on Live
          12 Standard.
        </Callout>
      </Panel>
    </>
  );

  return (
    <>
      <PageHeader views={[]} />
      <Columns browser={browser} guide={guide}>
        <Panel
          title={current?.title ?? 'All devices'}
          meta={`${shownCount} devices`}
          grow
          color="var(--color-blue)"
        >
          <div className="flex flex-col gap-6">
            {shown.map((k) => (
              <section key={k.id} aria-label={k.title} className="flex flex-col gap-3">
                {/* One category shown: the panel title already names it. */}
                {!current && <h2 className="text-[18px] font-semibold text-ink">{k.title}</h2>}
                {k.families.map((f) => (
                  <div
                    key={f.family}
                    id={familyId(k.id, f.family)}
                    className="flex scroll-mt-[calc(var(--header-h,0px)+8px)] flex-col gap-2 min-[1180px]:scroll-mt-2"
                  >
                    <h3 className="v3-label">{f.family}</h3>
                    <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(min(220px,100%),1fr))] gap-2 p-0">
                      {f.devices.map((d) => (
                        <li key={d.slug}>
                          <Link
                            href={`/devices/${d.slug}`}
                            className="flex h-full flex-col gap-1 rounded border border-line bg-inset/40 p-3 hover:border-faint/60 hover:bg-inset"
                          >
                            <span className="flex items-center gap-2">
                              <span className="text-[14.5px] font-semibold text-ink">{d.name}</span>
                              {d.suite ? <Tag>Suite</Tag> : null}
                            </span>
                            <span className="text-[13px] leading-snug text-dim">{d.useFor}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </section>
            ))}
          </div>
        </Panel>
      </Columns>
    </>
  );
}
