/**
 * @file scripts/build-device-images.mjs
 * @author Asifur Rahman
 * @description Builds the device guide images: crops each of the owner's Live screenshots (kept
 * private in reference/notes-source/live-devices/) to the device's own frame, as listed in
 * src/content/devices/images/*.json (one file per family), and writes public/devices/<slug>/<view>.webp. Run with
 * `npm run devices:images` after adding or changing an entry. On a machine without the private
 * screenshots it only checks that every listed image has already been built.
 */

import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const manifestDir = join(root, 'src/content/devices/images');
const sources = join(root, 'reference/notes-source/live-devices');
/** Retina screenshots are twice the size they are shown at; this keeps them sharp but small. */
const MAX_WIDTH = 1600;

const files = readdirSync(manifestDir).filter((f) => f.endsWith('.json'));
let built = 0;
let total = 0;
const missing = [];
const ids = new Set();
for (const file of files) {
  const manifestPath = join(manifestDir, file);
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
  for (const entry of manifest) {
    total++;
    if (ids.has(entry.id)) {
      console.error(`Image id "${entry.id}" is listed twice.`);
      process.exit(1);
    }
    ids.add(entry.id);
    const out = join(root, 'public/devices', `${entry.id}.webp`);
    const src = join(sources, entry.src);
    if (!existsSync(src)) {
      if (!existsSync(out)) missing.push(entry.id);
      continue;
    }
    mkdirSync(dirname(out), { recursive: true });
    const { left, top, width, height } = entry.crop;
    await sharp(src)
      .extract({ left, top, width, height })
      .resize({ width: Math.min(width, MAX_WIDTH), withoutEnlargement: true })
      .webp({ quality: 82 })
      .toFile(out);
    built++;
  }
  // Sorted by id so the file only changes when an entry does.
  manifest.sort((a, b) => a.id.localeCompare(b.id));
  writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
}
if (missing.length) {
  console.error(`No screenshot and no built image for: ${missing.join(', ')}`);
  process.exit(1);
}
console.log(`Built ${built} of ${total} device images.`);
