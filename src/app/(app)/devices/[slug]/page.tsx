/**
 * @file src/app/(app)/devices/[slug]/page.tsx
 * @author Asifur Rahman
 * @description One device's guide (`/devices/<slug>`), built for every guide at build time. The
 * page itself is the client DevicePage, with its views.
 */

import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { DevicePage } from '@/components/devices/DevicePage';
import { DEVICE_GUIDES, deviceGuide, deviceImage } from '@/content/devices';

export const dynamicParams = false;

export function generateStaticParams() {
  return DEVICE_GUIDES.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const g = deviceGuide((await params).slug);
  return g ? { title: `${g.name} · Devices`, description: g.what } : {};
}

export default async function DeviceRoute({ params }: { params: Promise<{ slug: string }> }) {
  const g = deviceGuide((await params).slug);
  if (!g) notFound();
  // Only the paired devices' link details go to the client, not every guide.
  const pairs = (g.guide.pairsWith ?? []).map((name) => {
    const d = DEVICE_GUIDES.find((x) => x.name === name);
    return {
      name,
      guide: d && {
        slug: d.slug,
        kind: d.kind,
        family: d.family,
        what: d.what,
        image: {
          id: d.images[0]!.id,
          alt: d.images[0]!.alt,
          width: deviceImage(d.images[0]!.id).crop.width,
          height: deviceImage(d.images[0]!.id).crop.height,
        },
      },
    };
  });
  return (
    <DevicePage guide={g} crops={g.images.map((img) => deviceImage(img.id).crop)} pairs={pairs} />
  );
}
