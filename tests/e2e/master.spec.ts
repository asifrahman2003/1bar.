/**
 * @file tests/e2e/master.spec.ts
 * @author Asifur Rahman
 * @description End-to-end tests for the Finishing and mastering page: headings, the master chain,
 * the loudness table, the checklist (saved across reloads, and working without storage), safe
 * external links, and no overflow.
 */

import { expect, test } from '@playwright/test';

const SECTIONS = [
  'Finish the mix first',
  'A simple master chain in Live',
  'How loud: loudness targets',
  'Export it from Live',
  'Final checklist before you send it out',
  'Mastering tips',
];

const PLATFORMS = [
  'Spotify',
  'Apple Music',
  'YouTube',
  'SoundCloud',
  'TIDAL',
  'Amazon Music',
  'Beatport, clubs and DJs',
];

test.describe('Finishing and mastering page', () => {
  test('has its title, one h1 and every section heading', async ({ page }) => {
    await page.goto('/master');
    await expect(page).toHaveTitle(/^Finishing and mastering/);
    await expect(page.locator('h1')).toHaveCount(1);
    for (const name of SECTIONS) {
      await expect(page.getByRole('heading', { level: 2, name })).toBeAttached();
    }
    await expect(page.getByRole('link', { name: 'stage 9, Finish and export' })).toHaveAttribute(
      'href',
      '/#process',
    );
    await expect(page.getByRole('link', { name: 'Mix page' })).toHaveAttribute('href', '/mix');
  });

  test('the master chain ends with Limiter', async ({ page }) => {
    await page.goto('/master');
    const chain = page.getByRole('list', { name: 'Device chain, left to right' });
    const devices = chain.getByRole('heading', { level: 4 });
    await expect(devices).toHaveText([
      '1. EQ Eight',
      '2. Glue Compressor',
      '3. Saturator',
      '4. Utility',
      '5. Limiter',
    ]);
    await expect(
      page.getByText('Limiter must be the last device on the Main track.'),
    ).toBeVisible();
  });

  test('the loudness table lists every platform', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/master');
    const table = page.getByRole('table', { name: 'Loudness targets by platform' });
    await expect(table).toBeVisible();
    for (const name of PLATFORMS) {
      await expect(table.getByRole('rowheader', { name, exact: true })).toBeVisible();
    }
    await expect(table.getByRole('row', { name: /^Spotify/ })).toContainText('−14 LUFS');
  });

  test('the checklist ticks, survives a reload and resets', async ({ page }) => {
    await page.goto('/master');
    const progress = page.getByText(/^\d+ of 10 done/);
    await expect(progress).toHaveText('0 of 10 done');
    await expect(page.getByRole('checkbox')).toHaveCount(10);

    const peak = page.getByRole('checkbox', { name: 'True peak below −1 dBTP' });
    await peak.check();
    await expect(peak).toBeChecked();
    await expect(progress).toHaveText('1 of 10 done');

    await page.reload();
    await expect(page.getByRole('checkbox', { name: 'True peak below −1 dBTP' })).toBeChecked();
    await expect(page.getByText(/^\d+ of 10 done/)).toHaveText('1 of 10 done');

    await page.getByRole('button', { name: 'Reset' }).click();
    await expect(page.getByRole('checkbox', { name: 'True peak below −1 dBTP' })).not.toBeChecked();
    await expect(page.getByText(/^\d+ of 10 done/)).toHaveText('0 of 10 done');

    await page.reload();
    await expect(page.getByText(/^\d+ of 10 done/)).toHaveText('0 of 10 done');
  });

  test('the checklist still works when storage is blocked', async ({ page }) => {
    // Runs before the page's own scripts: any read of localStorage throws, as it can in
    // private modes or with storage blocked.
    await page.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', {
        get() {
          throw new Error('blocked');
        },
      });
    });
    await page.goto('/master');
    const box = page.getByRole('checkbox', { name: 'Metadata and artwork ready' });
    await box.check();
    await expect(box).toBeChecked();
    await expect(page.getByText(/^\d+ of 10 done/)).toHaveText('1 of 10 done');
  });

  test('external links open safely in a new tab', async ({ page }) => {
    await page.goto('/master');
    const external = page.locator('main a[href^="http"]');
    expect(await external.count()).toBeGreaterThan(5);
    for (const link of await external.all()) {
      await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
      await expect(link).toHaveAttribute('target', '_blank');
    }
  });

  for (const width of [375, 768, 1440]) {
    test(`has no horizontal overflow at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/master');
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }
});
