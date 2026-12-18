/**
 * @file src/content/devices/devices.test.ts
 * @author Asifur Rahman
 * @description Content tests for the device guides: unique slugs, every image built and every
 * hotspot inside its crop, unique hotspot ids, the text limits from the authoring guide, links to
 * real notes and to Ableton's online manual.
 */

import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { DEVICE_GUIDES, deviceImage, devicesByKind } from './index';

const words = (s: string) => s.trim().split(/\s+/).length;
const sentence = (s: string, max: number, where: string) => {
  expect(words(s), `${where}: "${s}"`).toBeLessThanOrEqual(max);
  expect(s, where).toMatch(/[.!?]$/);
};

describe('device guides', () => {
  it('have unique slugs and appear on the Devices page', () => {
    const slugs = DEVICE_GUIDES.map((d) => d.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const s of slugs) expect(s).toMatch(/^[a-z0-9-]+$/);
    const listed = devicesByKind().flatMap((k) => k.families.flatMap((f) => f.devices));
    expect(listed).toHaveLength(DEVICE_GUIDES.length);
  });

  it.each(DEVICE_GUIDES.map((d) => [d.name, d] as const))('%s: images and hotspots', (_, d) => {
    expect(d.images.length).toBeGreaterThan(0);
    for (const image of d.images) {
      const { crop } = deviceImage(image.id);
      expect(image.id.startsWith(`${d.slug}/`), image.id).toBe(true);
      expect(existsSync(join(process.cwd(), 'public/devices', `${image.id}.webp`)), image.id).toBe(
        true,
      );
      expect(image.alt.length, image.id).toBeGreaterThan(20);
      const ids = image.hotspots.map((h) => h.id);
      expect(new Set(ids).size, image.id).toBe(ids.length);
      expect(image.hotspots.length, image.id).toBeGreaterThan(0);
      for (const h of image.hotspots) {
        const where = `${image.id} ${h.id}`;
        expect(h.x, where).toBeGreaterThanOrEqual(crop.left);
        expect(h.y, where).toBeGreaterThanOrEqual(crop.top);
        expect(h.x + h.w, where).toBeLessThanOrEqual(crop.left + crop.width);
        expect(h.y + h.h, where).toBeLessThanOrEqual(crop.top + crop.height);
        expect(h.w > 0 && h.h > 0, where).toBe(true);
        sentence(h.does, 20, where);
        if (h.start) sentence(h.start, 20, `${where} start`);
      }
    }
  });

  it.each(DEVICE_GUIDES.map((d) => [d.name, d] as const))('%s: text and links', (_, d) => {
    sentence(d.what, 30, `${d.name} what`);
    sentence(d.guide.useFor, 25, `${d.name} useFor`);
    sentence(d.guide.watchOut, 25, `${d.name} watchOut`);
    expect(d.guide.goodOn.length).toBeGreaterThan(0);
    expect(d.guide.startHere.length).toBeGreaterThanOrEqual(2);
    for (const s of d.guide.startHere) sentence(s, 25, `${d.name} startHere`);
    expect(d.tryThis.length).toBeGreaterThanOrEqual(2);
    for (const t of d.tryThis) sentence(t, 30, `${d.name} tryThis`);
    for (const m of d.mistakes ?? []) sentence(m, 30, `${d.name} mistake`);
    const menuIds = new Set<string>();
    for (const menu of d.menus ?? []) {
      const where = `${d.name} ${menu.title}`;
      expect(menuIds.has(menu.id ?? menu.title), `${where}: duplicate menu id`).toBe(false);
      menuIds.add(menu.id ?? menu.title);
      const rows = menu.groups.flatMap((g) => g.rows);
      expect(rows.length, where).toBeGreaterThan(0);
      // Labels on every group or on none, and long menus split into groups.
      const labelled = menu.groups.filter((g) => g.label).length;
      expect([0, menu.groups.length], `${where}: group labels`).toContain(labelled);
      if (rows.length > 10)
        expect(menu.groups.length, `${where}: split into groups`).toBeGreaterThan(1);
      for (const r of rows) {
        const at = `${where} ${r.term}`;
        // The scale-aware marker is a tag now, not part of the name.
        expect(r.term, at).not.toMatch(/[♭♯*]/);
        expect(r.text.split('**').length % 2, `${at}: unbalanced **`).toBe(1);
        sentence(r.text.replaceAll('**', ''), 20, at);
      }
    }
    if (d.edition === 'Suite') expect(d.standardAlternative, d.name).toBeTruthy();
    expect(d.manualUrl).toMatch(
      /^https:\/\/www\.ableton\.com\/en\/live-manual\/12\/[a-z-]+\/#[a-z0-9-]+$/,
    );
    expect(d.manualSection).toMatch(/^\d+\.\d+$/);
    if (d.note) {
      expect(existsSync(join(process.cwd(), 'src/content/notes', `${d.note}.mdx`)), d.note).toBe(
        true,
      );
    }
  });
});
