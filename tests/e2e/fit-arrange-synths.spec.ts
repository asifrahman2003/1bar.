/**
 * @file tests/e2e/fit-arrange-synths.spec.ts
 * @author Asifur Rahman
 * @description End-to-end tests that the Arrangement charts and the Synths tables fit a phone
 * without sideways scrolling, and that the tables come back from 768px.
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

/** Elements in <main> that scroll sideways inside their own box. */
const innerScrollers = (page: Page) =>
  page.evaluate(() =>
    Array.from(document.querySelectorAll('main *'))
      .filter((el) => {
        const s = getComputedStyle(el);
        return (
          (s.overflowX === 'auto' || s.overflowX === 'scroll') &&
          el.scrollWidth > el.clientWidth + 1
        );
      })
      .map((el) => el.getAttribute('aria-label') ?? el.className.toString()),
  );

/** How far the page is wider than the viewport; 0 or less means no sideways scroll. */
const pageOverflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);

for (const width of [375, 390]) {
  test.describe(`fits a ${width}px phone`, () => {
    test.use({ viewport: { width, height: 844 } });

    test('arrange charts and the transitions list fit without sideways scrolling', async ({
      page,
    }) => {
      await page.goto('/arrange');
      const parts: Locator[] = [
        page.getByRole('img', { name: /^Arrangement chart/ }),
        page.getByRole('region', { name: 'Build and drop' }).getByRole('img').first(),
        page.getByRole('img', { name: /^4 bars\. Call: bars 1 to 2/ }),
        page.getByRole('list', { name: 'Transition effects' }),
      ];
      for (const part of parts) {
        await expect(part).toBeVisible();
        expect(await fits(part)).toBe(true);
      }
      // The table is kept for wider screens; phones get the cards.
      await expect(page.getByRole('table', { name: 'Transition effects' })).toBeHidden();
      expect(await innerScrollers(page)).toEqual([]);
      expect(await pageOverflow(page)).toBeLessThanOrEqual(0);
    });

    test('synth types and the frequency map fit without sideways scrolling', async ({ page }) => {
      await page.goto('/synths');
      const parts: Locator[] = [
        page.getByRole('list', { name: 'Five kinds of synth' }),
        page.getByRole('list', { name: 'EQ bands in hertz' }),
        page.getByRole('img', { name: /^Rough frequency ranges/ }),
      ];
      for (const part of parts) {
        await expect(part).toBeVisible();
        expect(await fits(part)).toBe(true);
      }
      await expect(page.getByRole('table', { name: 'Five kinds of synth' })).toBeHidden();
      expect(await innerScrollers(page)).toEqual([]);
      expect(await pageOverflow(page)).toBeLessThanOrEqual(0);
    });
  });
}

test('the tables come back from 768px', async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 900 });
  await page.goto('/arrange');
  await expect(page.getByRole('table', { name: 'Transition effects' })).toBeVisible();
  expect(await innerScrollers(page)).toEqual([]);
  await page.goto('/synths');
  await expect(page.getByRole('table', { name: 'Five kinds of synth' })).toBeVisible();
  expect(await innerScrollers(page)).toEqual([]);
});
