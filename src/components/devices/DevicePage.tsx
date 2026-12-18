/**
 * @file src/components/devices/DevicePage.tsx
 * @author Asifur Rahman
 * @description One device's guide as a v3 page with four views: Overview (the screenshot, when to
 * use it, things to try), Modes and menus (reference tables), Device map (every numbered part)
 * and Read more (the note, the manual and the devices it pairs with). Exports DevicePage.
 */
'use client';

import Link from 'next/link';
import { useState, type CSSProperties, type ReactNode } from 'react';
import type { DeviceGuide } from '@/content/devices/types';
import { navItemFor } from '@/content/site';
import { PageHeader } from '@/components/shell/PageHeader';
import { Callout, Columns, cx, evenColumns, GuideSteps, Panel, Tag } from '@/components/v3';
import { useView } from '@/hooks/useView';
import { DeviceMenus } from './DeviceMenus';
import { DeviceFigure, ImageTabs, PartCard, PartList, type CropBox } from './DeviceGuideView';
import { Arrow } from '@/components/v3/Arrow';

/** Plain lines as numbered steps. */
const steps = (lines: readonly string[]) => lines.map((text) => ({ lead: '', text }));

/** A link as a tile: a small label, the title and an optional line of text. */
function ReadTile({
  href,
  label,
  title,
  text,
  external,
  image,
}: {
  href: string;
  label: string;
  title: ReactNode;
  text?: string;
  external?: boolean;
  image?: { id: string; alt: string; width: number; height: number };
}) {
  const words = (
    <span className="flex min-w-0 flex-col gap-1">
      <span className="v3-label">{label}</span>
      <span className="text-[14px] font-semibold text-balance text-amber-text">{title}</span>
      {text ? <span className="text-[13px] text-pretty text-dim">{text}</span> : null}
    </span>
  );
  // With a preview, the words sit beside it. The screenshot keeps its own shape and is at most
  // 160px tall, so a wide Reverb and a narrow Chorus-Ensemble both show whole, with no letterbox.
  const body = image ? (
    <>
      <span className="flex-none min-[1180px]:max-w-[60%]">
        {/* eslint-disable-next-line @next/next/no-img-element -- a fixed-size, pre-optimised WebP */}
        <img
          src={`/devices/${image.id}.webp`}
          alt=""
          width={image.width}
          height={image.height}
          loading="lazy"
          decoding="async"
          className="block h-auto max-h-[160px] w-auto max-w-full rounded-[3px] border border-line"
        />
      </span>
      <span className="min-w-0 min-[1180px]:flex-1">{words}</span>
    </>
  ) : (
    words
  );
  const cls = cx(
    'flex h-full flex-col gap-3 rounded border border-line bg-inset p-3 hover:border-line-strong hover:bg-raised',
    image && 'min-[1180px]:flex-row',
  );
  return external ? (
    <a href={href} target="_blank" rel="noreferrer" className={cls}>
      {body}
    </a>
  ) : (
    <Link href={href} className={cls}>
      {body}
    </Link>
  );
}

function EditionLine({ g }: { g: DeviceGuide }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="v3-label">{`${g.kind} · ${g.family}`}</span>
      <Tag>{g.edition === 'Suite' ? 'Suite' : `${g.edition} +`}</Tag>
    </div>
  );
}

/** A device this one pairs with, and its guide's link details when it has one. */
export interface PairedDevice {
  name: string;
  guide?: {
    slug: string;
    kind: string;
    family: string;
    what: string;
    /** Its first screenshot, as a preview. */
    image: { id: string; alt: string; width: number; height: number };
  };
}

/**
 * Tiles in whole rows: one column on phones, `n` across (at most `max`) from 760px. Each row is as
 * tall as its tallest tile; spare panel height stays below the grid.
 */
function tileGrid(n: number, max = 4) {
  return {
    className:
      'grid grid-cols-1 content-start gap-2 min-[760px]:grid-cols-[repeat(var(--cols),minmax(0,1fr))]',
    style: { '--cols': evenColumns(n, max) } as CSSProperties,
  };
}

export function DevicePage({
  guide: g,
  crops,
  pairs,
}: {
  guide: DeviceGuide;
  /** Each image's crop, in the same order as guide.images. */
  crops: readonly CropBox[];
  pairs: readonly PairedDevice[];
}) {
  const all = navItemFor('/devices')?.views ?? [];
  // A device without menus has no Modes and menus view.
  const views = g.menus?.length ? all : all.filter((v) => v.id !== 'modes-and-menus');
  const view = useView(views);

  // Kept here so the picked image and part stay picked across views.
  const [tab, setTab] = useState(0);
  const [pick, setPick] = useState(0);
  const image = g.images[tab] ?? g.images[0]!;
  const crop = crops[tab] ?? crops[0]!;
  const spots = image.hotspots;
  const at = Math.min(pick, spots.length - 1);
  const choose = (i: number) => setPick(((i % spots.length) + spots.length) % spots.length);
  const onTab = (i: number) => {
    setTab(i);
    setPick(0);
  };

  const device = (
    <Panel
      title={g.images.length > 1 ? `${g.name} · ${image.label}` : g.name}
      color="var(--color-amber)"
      className="flex-none"
      scroll={false}
      actions={<ImageTabs images={g.images} tab={tab} onTab={onTab} />}
    >
      <DeviceFigure guide={g} image={image} crop={crop} pick={at} onPick={choose} />
      <PartCard h={spots[at]!} n={at + 1} total={spots.length} onStep={(d) => choose(at + d)} />
    </Panel>
  );

  return (
    <>
      <PageHeader section="Devices" title={g.name} views={views} />

      {view === 'overview' && (
        <Columns
          guide={
            <>
              <Panel title="When to use it" color="var(--color-green)" className="flex-none">
                <EditionLine g={g} />
                <p className="text-[14px] text-pretty text-ink">{g.what}</p>
                <p className="text-[13.5px] text-pretty text-dim">{g.guide.useFor}</p>
                <ul aria-label="Good on" className="flex flex-wrap gap-1">
                  {g.guide.goodOn.map((s) => (
                    <li key={s}>
                      <Tag>{s}</Tag>
                    </li>
                  ))}
                </ul>
                {g.standardAlternative ? (
                  <Callout label="Suite only">In Live Standard: {g.standardAlternative}.</Callout>
                ) : null}
              </Panel>
              <Panel title="Start here" color="var(--color-blue)" grow>
                <GuideSteps steps={steps(g.guide.startHere)} />
                <Callout label="Watch out">{g.guide.watchOut}</Callout>
              </Panel>
            </>
          }
        >
          {device}
          {/* Side by side and only as tall as their lists, so spare height stays below them. On a
              short screen the row shrinks (minmax(0, auto)) and the lists scroll instead. */}
          <div className="grid min-h-0 flex-initial gap-2 min-[1180px]:grid-cols-2 min-[1180px]:grid-rows-[minmax(0,auto)]">
            <Panel title="Try this" color="var(--color-yellow)">
              <GuideSteps steps={steps(g.tryThis)} />
            </Panel>
            <Panel title="Common mistakes" color="var(--color-red)">
              {g.mistakes?.length ? (
                <GuideSteps steps={steps(g.mistakes)} />
              ) : (
                <p className="text-[13.5px] text-dim">No common mistakes listed for {g.name}.</p>
              )}
            </Panel>
          </div>
        </Columns>
      )}

      {view === 'modes-and-menus' && g.menus?.length ? (
        <Columns>
          <DeviceMenus tables={g.menus} />
        </Columns>
      ) : null}

      {view === 'device-map' && (
        <Columns>
          {device}
          <Panel
            title={`Every part${g.images.length > 1 ? ` · ${image.label}` : ''}`}
            meta={`${spots.length} parts`}
            grow
          >
            <PartList guide={g} image={image} pick={at} onPick={choose} />
          </Panel>
        </Columns>
      )}

      {view === 'read-more' && (
        <Columns>
          <Panel title="Read more" color="var(--color-violet)" className="flex-none">
            <ul {...tileGrid(g.note ? 3 : 2)}>
              {g.note ? (
                <li>
                  <ReadTile href={`/notes/${g.note}`} label="Notes" title={`Notes on ${g.name}`} />
                </li>
              ) : null}
              <li>
                <ReadTile
                  href={g.manualUrl}
                  external
                  label={`Live 12 manual · ${g.manualSection}`}
                  title={
                    <>
                      {g.name} in the Live 12 manual <Arrow />
                    </>
                  }
                />
              </li>
              <li>
                <ReadTile href="/devices" label="Devices" title="Every device" />
              </li>
            </ul>
          </Panel>
          <Panel title="Pairs with" color="var(--color-green)" grow>
            {pairs.length ? (
              <ul {...tileGrid(pairs.length, 2)}>
                {pairs.map((p) => (
                  <li key={p.name}>
                    {p.guide ? (
                      <ReadTile
                        href={`/devices/${p.guide.slug}`}
                        label={`${p.guide.kind} · ${p.guide.family}`}
                        title={p.name}
                        text={p.guide.what}
                        image={p.guide.image}
                      />
                    ) : (
                      <div className="flex h-full flex-col gap-1 rounded border border-line bg-inset p-3">
                        <span className="text-[14px] font-semibold text-ink">{p.name}</span>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-[13.5px] text-dim">{g.name} works on its own.</p>
            )}
          </Panel>
        </Columns>
      )}
    </>
  );
}
