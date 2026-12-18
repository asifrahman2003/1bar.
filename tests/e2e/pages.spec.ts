/**
 * @file tests/e2e/pages.spec.ts
 * @author Asifur Rahman
 * @description End-to-end smoke tests across the site: no horizontal overflow on any route at 375,
 * 390, 768 and 1440px, one h1 per page, and a few key interactions (transport, chords,
 * drum steps).
 */

import { expect, test } from '@playwright/test';

const ROUTES = [
  '/',
  '/chords',
  '/drums',
  '/bass',
  '/mix',
  '/master',
  '/reference',
  '/arrange',
  '/sampling',
  '/synths',
  '/synths?view=waveforms',
  '/synths?view=roles',
  '/synths?view=live-instruments',
  '/synths?view=synthesis',
  '/synths?view=frequency-map',
  '/play',
  '/play?view=takes',
  '/play?view=into-live',
  '/devices',
  '/devices/analog',
  '/library',
  '/notes',
  '/about',
  '/contact',
  '/privacy',
  '/terms',
];
// The phone, tablet and desktop widths the layout must fit.
const WIDTHS = [375, 390, 768, 1440];

for (const route of ROUTES) {
  for (const width of WIDTHS) {
    test(`${route} has no horizontal overflow at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(route);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }
}

test('the control bar changes key and tempo', async ({ page }) => {
  await page.goto('/chords');
  await page.getByRole('button', { name: 'Next key' }).click();
  const key = page.getByRole('combobox', { name: 'Key' });
  await expect(key.locator('option:checked')).toHaveText('B♭');
  // The key and scale are dropdowns too.
  await key.selectOption({ label: 'E' });
  await page.getByRole('combobox', { name: 'Scale' }).selectOption({ label: 'Dorian' });
  await expect(page.getByRole('button', { name: /^i Em/ }).first()).toBeVisible();
  await page.getByRole('button', { name: 'Faster' }).click();
  await expect(page.getByRole('banner').getByRole('group', { name: 'Tempo' })).toContainText(
    '125.00',
  );
});

test('picking a chord updates the piano-roll notes', async ({ page }) => {
  await page.goto('/chords');
  await page.getByRole('button', { name: /^v\s*Em/ }).click();
  await expect(page.getByText('E2 G2 B2 E3')).toBeVisible();
});

test('drum steps toggle', async ({ page }) => {
  await page.goto('/drums');
  const step = page.getByRole('button', { name: 'Kick, 1.1.2', exact: true });
  await expect(step).toHaveAttribute('aria-pressed', 'false');
  await step.click();
  await expect(step).toHaveAttribute('aria-pressed', 'true');
});

test('every page has exactly one h1', async ({ page }) => {
  for (const route of ROUTES) {
    await page.goto(route);
    await expect(page.locator('h1'), route).toHaveCount(1);
  }
});
