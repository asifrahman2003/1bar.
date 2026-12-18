/**
 * @file src/app/(app)/devices/page.tsx
 * @author Asifur Rahman
 * @description The Devices page (`/devices`): every Live device with a guide, grouped the way Live's
 * browser groups them (Instruments, Audio Effects, MIDI Effects, Modulators), then by family. Only
 * the fields the cards show are handed to the client.
 */

import type { Metadata } from 'next';
import { DeviceIndex, type DeviceKindGroup } from '@/components/devices/DeviceIndex';
import { devicesByKind } from '@/content/devices';

export const metadata: Metadata = { title: 'Devices' };

export default function DevicesPage() {
  const kinds: DeviceKindGroup[] = devicesByKind().map((k) => ({
    id: k.kind.toLowerCase().replace(/\s+/g, '-'),
    title: k.title,
    families: k.families.map((f) => ({
      family: f.family,
      devices: f.devices.map((d) => ({
        slug: d.slug,
        name: d.name,
        suite: d.edition === 'Suite',
        useFor: d.guide.useFor,
      })),
    })),
  }));
  return <DeviceIndex kinds={kinds} />;
}
