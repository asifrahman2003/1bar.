/**
 * @file src/components/devices/DeviceLink.tsx
 * @author Asifur Rahman
 * @description `<DeviceLink device="analog" />` for the notes: a compact card with the device's
 * screenshot, what it is, and a link to its guide on the Devices page. The guide itself lives only
 * there, so the notes keep their own ideas and recipes instead of repeating it. Exports DeviceLink.
 */

import Link from 'next/link';
import { deviceGuide, deviceImage } from '@/content/devices';
import { Arrow } from '@/components/v3/Arrow';

export function DeviceLink({ device }: { device: string }) {
  const g = deviceGuide(device);
  if (!g) throw new Error(`No device guide "${device}"`);
  const first = g.images[0]!;
  const { crop } = deviceImage(first.id);
  const parts = g.images.reduce((n, img) => n + img.hotspots.length, 0);
  return (
    <Link
      href={`/devices/${g.slug}`}
      className="group flex flex-col gap-3 rounded-[4px] border border-line bg-panel p-3 hover:border-faint sm:flex-row sm:items-center"
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- a fixed-size, pre-optimised WebP */}
      <img
        src={`/devices/${first.id}.webp`}
        alt=""
        width={crop.width}
        height={crop.height}
        loading="lazy"
        decoding="async"
        className="h-auto w-full rounded-[3px] border border-line sm:w-[46%] sm:flex-none"
      />
      <span className="flex min-w-0 flex-col gap-1">
        <span className="label">Device guide</span>
        <span className="text-[16px] font-semibold text-ink">{g.name}, part by part</span>
        <span className="text-[14px] leading-snug text-dim">
          {parts} numbered parts on a screenshot from Live 12, with where to start and what to try.
        </span>
        <span className="text-[14px] font-medium text-amber group-hover:underline">
          Open the {g.name} guide <Arrow />
        </span>
      </span>
    </Link>
  );
}
