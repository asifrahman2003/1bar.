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
          !el.closest('[data-scroll-ok]') &&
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
      // The charts live on different views of the page now; check each where it is shown.
      const check = async (parts: Locator[]) => {
        for (const part of parts) {
          await expect(part).toBeVisible();
          expect(await fits(part)).toBe(true);
        }
        expect(await innerScrollers(page)).toEqual([]);
        expect(await pageOverflow(page)).toBeLessThanOrEqual(0);
      };
      await page.goto('/arrange');
      await check([page.getByRole('img', { name: /^Arrangement chart/ })]);

      await page.goto('/arrange?view=tension-and-drops');
      // Wait until the page has switched to the view in the address.
      await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
      await check([page.getByRole('region', { name: 'Build and drop' }).getByRole('img').first()]);
      await page.getByRole('radio', { name: 'Transitions' }).click();
      await check([page.getByRole('list', { name: 'Transition effects' })]);
      // The table is kept for wider screens; phones get the cards.
      await expect(page.getByRole('table', { name: 'Transition effects' })).toBeHidden();

      await page.goto('/arrange?view=call-and-response');
      // Wait until the page has switched to the view in the address.
      await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
      await check([page.getByRole('img', { name: /^4 bars\. Call: bars 1 to 2/ })]);
    });

    test('synth types and the frequency map fit without sideways scrolling', async ({ page }) => {
      // Each has its own view of the page.
      const views: [string, Locator[]][] = [
        ['/synths?view=synthesis', [page.getByRole('list', { name: 'Five kinds of synth' })]],
        [
          '/synths?view=frequency-map',
          [
            page.getByRole('list', { name: 'EQ bands in hertz' }),
            page.getByRole('img', { name: /^Rough frequency ranges/ }),
          ],
        ],
      ];
      for (const [url, parts] of views) {
        await page.goto(url);
        for (const part of parts) {
          await expect(part).toBeVisible();
          expect(await fits(part)).toBe(true);
        }
        expect(await innerScrollers(page)).toEqual([]);
        expect(await pageOverflow(page)).toBeLessThanOrEqual(0);
      }
      await page.goto('/synths?view=synthesis');
      // Wait until the page has switched to the view in the address.
      await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
      await expect(page.getByRole('table', { name: 'Five kinds of synth' })).toBeHidden();
    });
  });
}

test('the tables come back from 768px', async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 900 });
  await page.goto('/arrange?view=tension-and-drops');
  // Wait until the page has switched to the view in the address.
  await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
  await page.getByRole('radio', { name: 'Transitions' }).click();
  await expect(page.getByRole('table', { name: 'Transition effects' })).toBeVisible();
  expect(await innerScrollers(page)).toEqual([]);
  await page.goto('/synths?view=synthesis');
  // Wait until the page has switched to the view in the address.
  await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
  await expect(page.getByRole('table', { name: 'Five kinds of synth' })).toBeVisible();
  expect(await innerScrollers(page)).toEqual([]);
});
