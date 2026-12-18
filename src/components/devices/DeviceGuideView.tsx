/**
 * @file src/components/devices/DeviceGuideView.tsx
 * @author Asifur Rahman
 * @description The interactive parts of a device guide: the screenshot with a numbered marker on
 * each part (DeviceFigure), the card for the part you picked (PartCard) and the numbered list of
 * every part (PartList). The page holds which image and part are picked, so they stay picked
 * when you switch views. Exports DeviceFigure, PartCard, PartList, ImageTabs and CropBox.
 */
'use client';

import type { DeviceGuide, GuideImage, Hotspot } from '@/content/devices/types';
import { Button } from '@/components/v3';

export interface CropBox {
  left: number;
  top: number;
  width: number;
  height: number;
}

const pct = (n: number) => `${Math.round(n * 1000) / 1000}%`;

/** The hotspot's box as percentages of the cropped image. */
function place(h: Hotspot, c: CropBox) {
  return {
    left: pct(((h.x - c.left) / c.width) * 100),
    top: pct(((h.y - c.top) / c.height) * 100),
    width: pct((h.w / c.width) * 100),
    height: pct((h.h / c.height) * 100),
  };
}

/** Device, Matrix tab, Mod tab…: which screenshot of the device to show. */
export function ImageTabs({
  images,
  tab,
  onTab,
}: {
  images: readonly GuideImage[];
  tab: number;
  onTab: (i: number) => void;
}) {
  if (images.length < 2) return null;
  return (
    <div role="group" aria-label="Views of the device" className="flex flex-wrap gap-1">
      {images.map((img, i) => (
        <Button
          key={img.id}
          size="sm"
          pressed={i === tab}
          onClick={() => onTab(i)}
          className="whitespace-nowrap"
        >
          {img.label}
        </Button>
      ))}
    </div>
  );
}

/**
 * Where a part's number sits: centred on the hotspot's top-right corner, so it clears the label
 * Live prints at the top left of most controls. Clamped half a badge in from each edge, so a part
 * at the image's edge keeps its whole number in view.
 */
function badgeAt(h: Hotspot, c: CropBox) {
  const right = ((h.x + h.w - c.left) / c.width) * 100;
  const top = ((h.y - c.top) / c.height) * 100;
  return {
    left: `clamp(8px, ${pct(right)}, calc(100% - 8px))`,
    top: `clamp(8px, ${pct(top)}, calc(100% - 8px))`,
  };
}

export function DeviceFigure({
  guide,
  image,
  crop,
  pick,
  onPick,
}: {
  guide: DeviceGuide;
  image: GuideImage;
  crop: CropBox;
  pick: number;
  onPick: (i: number) => void;
}) {
  return (
    <figure className="m-0 flex flex-col gap-2">
      {/* The screenshot with a numbered marker on each part. Markers are buttons; the numbered
          list on the Device map view is the same set for keyboard and screen readers. The
          screenshots are 2× (Retina): shown at up to 1.33× their real size, so the labels in a
          small device such as Compressor stay readable in a wide panel. */}
      <div
        className="relative mx-auto w-full rounded border border-line bg-well"
        style={{ maxWidth: Math.round(crop.width / 1.5) }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- a fixed-size, pre-optimised WebP */}
        <img
          src={`/devices/${image.id}.webp`}
          alt={image.alt}
          width={crop.width}
          height={crop.height}
          className="block h-auto w-full rounded-[3px]"
          decoding="async"
        />
        {image.hotspots.map((h, i) => {
          const on = i === pick;
          return (
            <button
              key={h.id}
              type="button"
              tabIndex={-1}
              aria-hidden="true"
              onClick={() => onPick(i)}
              className={`absolute rounded-[3px] transition-colors motion-reduce:transition-none ${
                on
                  ? 'z-10 bg-amber/15 outline-2 outline-amber'
                  : h.kind === 'section'
                    ? 'hover:outline-1 hover:outline-dashed hover:outline-amber/70'
                    : 'hover:bg-amber/10 hover:outline-1 hover:outline-amber/70'
              }`}
              style={place(h, crop)}
            />
          );
        })}
        {/* The numbers sit in their own layer, above every hotspot. On phones only the picked
            part shows its number; the rest are dots, as 30-odd numbers would cover the device. */}
        {image.hotspots.map((h, i) => {
          const on = i === pick;
          return (
            <button
              key={h.id}
              type="button"
              tabIndex={-1}
              aria-hidden="true"
              onClick={() => onPick(i)}
              className={`absolute grid size-4 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full font-mono text-[9.5px] leading-none font-bold shadow-[0_0_0_1.5px_rgb(0_0_0/0.6)] ${
                on
                  ? 'z-30 bg-amber text-bg max-sm:size-[18px] max-sm:text-[10px]'
                  : 'z-20 bg-bg text-amber sm:hover:bg-raised max-sm:size-1.5 max-sm:bg-amber/80 max-sm:text-[0px]'
              }`}
              style={badgeAt(h, crop)}
            >
              {i + 1}
            </button>
          );
        })}
      </div>
      <figcaption className="text-center text-[12.5px] text-pretty text-faint">
        Tap a number on the device to see what it does.{' '}
        {image.source === 'manual'
          ? 'Image: Ableton Live 12 Reference Manual.'
          : `Screenshot of ${guide.name} in Live 12.`}
      </figcaption>
    </figure>
  );
}

/** What the picked part does, with previous and next. */
export function PartCard({
  h,
  n,
  total,
  onStep,
}: {
  h: Hotspot;
  n: number;
  total: number;
  onStep: (d: 1 | -1) => void;
}) {
  return (
    <div
      aria-live="polite"
      className="flex flex-none flex-col gap-1.5 rounded border border-amber-line bg-inset p-3"
    >
      <div className="flex items-center gap-2">
        <span className="grid size-6 flex-none place-items-center rounded-full bg-amber font-mono text-[12px] font-bold text-bg">
          {n}
        </span>
        <strong className="min-w-0 text-[14.5px] font-semibold text-ink">{h.name}</strong>
        <span className="ml-auto flex flex-none items-center gap-1">
          <Button size="sm" aria-label="Previous control" onClick={() => onStep(-1)}>
            <span aria-hidden="true" className="v3-arrow-l">
              ‹
            </span>
          </Button>
          <span className="font-mono text-[12px] whitespace-nowrap text-dim tabular-nums">
            {n} of {total}
          </span>
          <Button size="sm" aria-label="Next control" onClick={() => onStep(1)}>
            <span aria-hidden="true" className="v3-arrow-r">
              ›
            </span>
          </Button>
        </span>
      </div>
      <p className="text-[14px] text-pretty text-ink">{h.does}</p>
      {h.start ? (
        <p className="text-[13.5px] text-pretty text-dim">
          <span className="v3-label mr-2 text-amber-text">Start</span>
          {h.start}
        </p>
      ) : null}
    </div>
  );
}

/** Every part of the device, numbered like the markers on the screenshot. */
export function PartList({
  guide,
  image,
  pick,
  onPick,
}: {
  guide: DeviceGuide;
  image: GuideImage;
  pick: number;
  onPick: (i: number) => void;
}) {
  return (
    <ol
      aria-label={`Every part of ${guide.name}${guide.images.length > 1 ? `, ${image.label}` : ''}`}
      className="gap-x-6 [columns:3_300px]"
    >
      {image.hotspots.map((h, i) => (
        <li key={h.id} className="break-inside-avoid border-b border-line">
          <button
            type="button"
            aria-pressed={i === pick}
            onClick={() => onPick(i)}
            className="flex min-h-11 w-full items-start gap-2.5 px-1 py-2 text-left hover:bg-inset aria-pressed:bg-amber-tint min-[760px]:min-h-9"
          >
            <span className="mt-px grid size-5 flex-none place-items-center rounded-full bg-raised font-mono text-[11px] font-bold text-amber-text">
              {i + 1}
            </span>
            <span className="min-w-0 text-[13.5px] leading-snug text-pretty">
              <span className="font-semibold text-ink">{h.name}</span>
              <span className="text-dim"> · {h.does}</span>
            </span>
          </button>
        </li>
      ))}
    </ol>
  );
}
