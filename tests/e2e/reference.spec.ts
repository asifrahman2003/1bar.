/**
 * @file tests/e2e/reference.spec.ts
 * @author Asifur Rahman
 * @description End-to-end tests for the Reference page: no overflow on any view, the drop slots,
 * analysing a generated WAV in the browser and reading it on each view, comparing a bounce with
 * the reference, bad files, and finding a breakdown and drop.
 */

import { expect, test, type Page } from '@playwright/test';
import { clickAndDrone, partsTrack } from './fixtures/wav';

/** How far the page is wider than the viewport; 0 or less means no sideways scroll. */
const overflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);

/** Drop a generated click-and-drone WAV into one of the slots, as if picked from disk. */
async function analyse(
  page: Page,
  slot: 'Reference track' | 'Your bounce',
  name: string,
  gain = 1,
) {
  await page.getByLabel(`${slot} file`).setInputFiles({
    name,
    mimeType: 'audio/wav',
    buffer: clickAndDrone({ gain }),
  });
}

/** Opens a view with its tab in the page header; the analysis stays loaded. */
async function openView(page: Page, label: 'Compare' | 'Spectrum' | 'Loudness' | 'Sections') {
  await page
    .getByRole('navigation', { name: 'Reference views' })
    .getByRole('link', { name: label, exact: true })
    .click();
  if (label !== 'Compare') await expect(page).toHaveURL(new RegExp(`view=${label.toLowerCase()}$`));
}

test.describe('Reference page', () => {
  for (const view of ['', '?view=spectrum', '?view=loudness', '?view=sections']) {
    for (const width of [375, 768, 1440]) {
      test(`/reference${view} has no horizontal overflow at ${width}px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(`/reference${view}`);
        expect(await overflow(page)).toBeLessThanOrEqual(0);
      });
    }
  }

  test('shows the drop slots and the privacy note', async ({ page }) => {
    await page.goto('/reference');
    await expect(page).toHaveTitle(/Reference track analyser/);
    for (const name of [
      'Reference track',
      'Your bounce',
      'Compare with your bounce',
      'How to use a reference',
    ]) {
      await expect(page.getByRole('heading', { level: 2, name, exact: true })).toBeAttached();
    }
    await expect(
      page.getByText('Your file stays on your computer. Nothing is uploaded.'),
    ).toBeVisible();
    await expect(page.getByLabel('Reference track file')).toBeAttached();
    await expect(page.getByLabel('Your bounce file')).toBeAttached();
  });

  test('analyses a WAV in the browser: tempo, loudness, key and sections', async ({ page }) => {
    const requests: string[] = [];
    page.on('request', (r) => {
      if (r.method() !== 'GET') requests.push(r.url());
    });
    await page.goto('/reference');
    await analyse(page, 'Reference track', 'click-124.wav');

    await expect(page.getByText('Analysed', { exact: true })).toBeVisible({ timeout: 30_000 });
    // The drop slot shows the headline numbers in display fields.
    await expect(
      page.getByRole('region', { name: 'Reference track', exact: true }).getByRole('group', {
        name: 'Integrated',
      }),
    ).toContainText(/−\d+\.\d LUFS/);

    await openView(page, 'Loudness');
    const tempo = page.getByRole('region', { name: 'Tempo', exact: true });
    const bpm = Number(
      await tempo
        .getByText(/^\d+\.\d$/)
        .first()
        .textContent(),
    );
    expect(Math.abs(bpm - 124)).toBeLessThanOrEqual(1);

    const loudness = page.getByRole('region', { name: 'Loudness', exact: true });
    const integrated = loudness.getByRole('row', { name: /Integrated/ });
    await expect(integrated).toContainText(/−\d+\.\d\s*LUFS/);

    await expect(page.getByRole('region', { name: 'Key', exact: true })).toContainText(
      /(major|minor)/,
    );
    await openView(page, 'Spectrum');
    await expect(
      page.getByRole('region', { name: 'Spectrum', exact: true }).getByRole('img'),
    ).toHaveAttribute('aria-label', /Average spectrum/);
    // Ten seconds is only five bars: too short for sections.
    await openView(page, 'Sections');
    await expect(page.getByRole('region', { name: 'Sections', exact: true })).toContainText(
      'Too short to find sections.',
    );

    // ÷2 halves the tempo, ×2 puts it back.
    await openView(page, 'Loudness');
    await tempo.getByRole('button', { name: /Halve the tempo/ }).click();
    await expect(tempo.getByText(/^\d+\.\d$/).first()).toHaveText((bpm / 2).toFixed(1));
    await tempo.getByRole('button', { name: /Double the tempo/ }).click();
    await expect(tempo.getByText(/^\d+\.\d$/).first()).toHaveText(bpm.toFixed(1));

    // Nothing was sent anywhere.
    expect(requests).toEqual([]);

    await page.setViewportSize({ width: 375, height: 900 });
    expect(await overflow(page)).toBeLessThanOrEqual(0);
  });

  test('compares a quieter bounce with the reference', async ({ page }) => {
    await page.goto('/reference');
    await analyse(page, 'Reference track', 'reference.wav');
    await analyse(page, 'Your bounce', 'bounce.wav', 0.5);
    await expect(page.getByText('Analysed', { exact: true })).toHaveCount(2, { timeout: 30_000 });

    // The default view is Compare.
    const compare = page.getByRole('main');
    // Half the level is 6 dB quieter; the tone is the same, so the bands are close.
    await expect(
      compare.getByText(/Your track is 6\.\d LU quieter than the reference\./),
    ).toBeVisible();
    await expect(
      compare.getByText('Your low end (20–250 Hz) is close to the reference.'),
    ).toBeVisible();
    await expect(
      page.getByRole('region', { name: 'Band differences', exact: true }).getByRole('img'),
    ).toHaveAttribute('aria-label', /Sub: close/);
  });

  test('says so when a file cannot be decoded', async ({ page }) => {
    await page.goto('/reference');
    await page.getByLabel('Reference track file').setInputFiles({
      name: 'broken.wav',
      mimeType: 'audio/wav',
      buffer: Buffer.from('this is not audio'),
    });
    await expect(page.getByRole('alert').filter({ hasText: "couldn't decode" })).toBeVisible();
  });

  test('finds a breakdown and the drop that follows', async ({ page }) => {
    await page.goto('/reference');
    await page.getByLabel('Reference track file').setInputFiles({
      name: 'parts.wav',
      mimeType: 'audio/wav',
      buffer: partsTrack([
        { bars: 16, full: true },
        { bars: 8, full: false },
        { bars: 16, full: true },
      ]),
    });
    await expect(page.getByText('Analysed', { exact: true })).toBeVisible({ timeout: 30_000 });
    await expect(page.getByText(/Mono file/)).toBeVisible();
    await openView(page, 'Sections');
    const sections = page.getByRole('region', { name: 'Sections', exact: true });
    await expect(sections.getByRole('img')).toHaveAttribute(
      'aria-label',
      /Breakdown from bar 17 to 24, Drop from bar 25/,
    );
  });
});
