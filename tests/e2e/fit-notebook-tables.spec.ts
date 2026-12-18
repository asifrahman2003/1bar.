/**
 * @file tests/e2e/fit-notebook-tables.spec.ts
 * @author Asifur Rahman
 * @description End-to-end tests that the notebook-style tables (instrument groups, Drum Synths,
 * sound categories, the stock setup and the worked example note) fit a phone.
 */

import { expect, test, type Locator, type Page } from '@playwright/test';

/** True when the element and every ancestor up to <main> fit without scrolling sideways. */
const fits = (el: Locator) =>
  el.evaluate((node) => {
    for (let n: Element | null = node; n && n.tagName !== 'MAIN'; n = n.parentElement) {
      if (n.scrollWidth > n.clientWidth + 1) return false;
    }
    return true;
  });

/** How far the page is wider than the viewport; 0 or less means no sideways scroll. */
const pageOverflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);

for (const width of [375, 390]) {
  test.describe(`notebook tables fit a ${width}px phone`, () => {
    test.use({ viewport: { width, height: 844 } });

    test('instrument groups and the Drum Synths list', async ({ page }) => {
      await page.goto('/synths?view=live-instruments');
      // Wait until the page has switched to the view in the address.
      await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
      const ds = page.getByRole('list', { name: 'Drum Synths in Live 12' });
      await expect(ds).toBeVisible();
      expect(await fits(ds)).toBe(true);
      expect(await fits(page.getByRole('heading', { level: 4, name: 'External Instrument' }))).toBe(
        true,
      );
      expect(await pageOverflow(page)).toBeLessThanOrEqual(0);
    });

    test('sound categories', async ({ page }) => {
      await page.goto('/library');
      const table = page.getByRole('table', { name: 'Sound categories in Live’s browser' });
      await expect(table).toBeAttached();
      expect(await fits(table)).toBe(true);
      expect(await pageOverflow(page)).toBeLessThanOrEqual(0);
    });

    test('the stock setup', async ({ page }) => {
      await page.goto('/mix?view=plugins');
      // Wait until the page has switched to the view in the address.
      await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
      const cards = page.getByRole('list', { name: /Stock instruments and effects/ });
      await expect(cards).toBeVisible();
      expect(await fits(cards)).toBe(true);
      expect(await pageOverflow(page)).toBeLessThanOrEqual(0);
    });

    test('the worked example note', async ({ page }) => {
      await page.goto('/notes/rebuilding-a-reference-drop');
      const heading = page.getByRole('heading', { name: 'The chords (unconfirmed)' });
      await expect(heading).toBeVisible();
      expect(await pageOverflow(page)).toBeLessThanOrEqual(0);
    });
  });
}
