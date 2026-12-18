/**
 * @file tests/e2e/devicepanel.spec.ts
 * @author Asifur Rahman
 * @description End-to-end tests for the device guide pages (Wavetable and Drift): the
 * screenshot with its numbered parts, switching views, picking a part, the Suite line, and that
 * nothing overflows at 375, 768 or 1440 in any view.
 */

import { expect, test, type Page } from '@playwright/test';

/** Opens a guide on its Device map view, where the numbered list of parts is. */
async function open(page: Page, slug: string, device: string) {
  await page.goto(`/devices/${slug}?view=device-map`);
  // Wait until the page has switched to the view in the address.
  await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
  const body = page.getByRole('main');
  await expect(body.getByRole('list', { name: `Every part of ${device}, Device` })).toBeVisible({
    timeout: 15000,
  });
  return body;
}

test.describe('Device guide: Wavetable', () => {
  test('shows the screenshot, its views and the Suite line', async ({ page }) => {
    const note = await open(page, 'wavetable', 'Wavetable');
    await expect(note.getByRole('img', { name: /^Wavetable in Live 12/ })).toBeVisible();
    await expect(note.getByText(/^Tap a number on the device/)).toBeVisible();
    const views = note.getByRole('group', { name: 'Views of the device' }).getByRole('button');
    await expect(views).toHaveText(['Device', 'Mod Sources', 'Matrix tab', 'MIDI tab', 'MPE tab']);
    await expect(views.first()).toHaveAttribute('aria-pressed', 'true');
    await page.goto('/devices/wavetable');
    await expect(page.getByText(/In Live Standard: Drift or Analog/)).toBeVisible();
    await page.goto('/devices/wavetable?view=read-more');
    // Wait until the page has switched to the view in the address.
    await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
    await expect(page.getByRole('link', { name: /Live 12 manual · 32\.13/ })).toBeVisible();
  });

  test('picking a part shows its card, and a view swaps the parts', async ({ page }) => {
    const note = await open(page, 'wavetable', 'Wavetable');
    const parts = note.getByRole('list', { name: 'Every part of Wavetable, Device' });
    await expect(parts.getByRole('button').first()).toHaveAttribute('aria-pressed', 'true');
    const card = note.locator('[aria-live="polite"]').filter({ hasText: 'of' }).first();
    await expect(card).toContainText('Sub');

    // Before hydration a click does nothing, so retry until the list follows the click.
    const second = parts.getByRole('button').nth(1);
    await expect(async () => {
      await second.click({ timeout: 1000 });
      await expect(second).toHaveAttribute('aria-pressed', 'true', { timeout: 1000 });
    }).toPass();
    await expect(card).toContainText('2 of');

    await note.getByRole('button', { name: 'Matrix tab', exact: true }).click();
    await expect(note.getByRole('img', { name: /^Wavetable’s Matrix tab/ })).toBeVisible();
    const matrix = note.getByRole('list', { name: 'Every part of Wavetable, Matrix tab' });
    await expect(matrix.getByRole('button').first()).toHaveAttribute('aria-pressed', 'true');
  });
});

test.describe('Device guide: Drift', () => {
  test('has a Device view and a Mod tab view', async ({ page }) => {
    const note = await open(page, 'drift', 'Drift');
    await expect(note.getByRole('img', { name: /^Drift in Live 12/ })).toBeVisible();
    await expect(async () => {
      await note.getByRole('button', { name: 'Mod tab', exact: true }).click({ timeout: 1000 });
      await expect(note.getByRole('list', { name: 'Every part of Drift, Mod tab' })).toBeVisible({
        timeout: 1000,
      });
    }).toPass();
    await expect(note.getByRole('img', { name: /^Drift’s Mod tab/ })).toBeVisible();
    // The edition is on the Overview.
    await page.goto('/devices/drift');
    await expect(page.getByText('Intro +', { exact: true })).toBeVisible();
  });
});

for (const [note, device] of [
  ['wavetable', 'Wavetable'],
  ['drift', 'Drift'],
] as const) {
  for (const width of [375, 768, 1440]) {
    test(`${device} guide fits ${width}px in every view`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      const body = await open(page, note, device);
      const views = body.getByRole('group', { name: 'Views of the device' }).getByRole('button');
      const count = await views.count();
      for (let i = 0; i < count; i++) {
        await views.nth(i).click();
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth,
        );
        expect(overflow, `view ${i + 1}`).toBeLessThanOrEqual(0);
      }
    });
  }
}
