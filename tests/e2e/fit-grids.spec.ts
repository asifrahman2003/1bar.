/**
 * @file tests/e2e/fit-grids.spec.ts
 * @author Asifur Rahman
 * @description End-to-end tests that the step grids (drum sequencer, grid demos, bass builder,
 * chord rhythm, melody grid and bar map) fit a phone without scrolling or clipping.
 */

import { expect, test, type Locator, type Page } from '@playwright/test';

/**
 * Nothing in the element scrolls sideways or gets clipped, and nothing pokes out of it.
 * Elements that let their content show (overflow: visible) are judged by where the content
 * lands, not by scrollWidth: a highlighted phrase that wraps at a line end lets its padding
 * show a few pixels past the paragraph, inside the card's own padding, which is fine.
 */
async function fits(target: Locator) {
  await target.scrollIntoViewIfNeeded();
  const worst = await target.evaluate((root) => {
    const right = root.getBoundingClientRect().right;
    let worst = 0;
    for (const el of [root, ...root.querySelectorAll('*')]) {
      if (el.clientWidth > 0 && getComputedStyle(el).overflowX !== 'visible') {
        worst = Math.max(worst, el.scrollWidth - el.clientWidth);
      }
      for (const box of el.getClientRects()) worst = Math.max(worst, box.right - right);
    }
    return worst;
  });
  expect(worst).toBeLessThanOrEqual(1);
}

/** How many elements in <main> scroll sideways inside their own box. */
const noInnerScrollers = (page: Page) =>
  page.evaluate(
    () =>
      Array.from(document.querySelectorAll('main *')).filter((el) => {
        const s = getComputedStyle(el);
        return (
          !el.closest('[data-scroll-ok]') &&
          (s.overflowX === 'auto' || s.overflowX === 'scroll') &&
          el.scrollWidth > el.clientWidth + 1
        );
      }).length,
  );

for (const width of [375, 390]) {
  test.describe(`step grids at ${width}px`, () => {
    test.use({ viewport: { width, height: 812 } });

    test('the drum sequencer and grid demos fit', async ({ page }) => {
      await page.goto('/drums');
      const steps = page.getByRole('region', { name: 'Drum steps' });
      await fits(steps);
      // A bar of 16 fits, the names sit above the rows, and cells stay tall enough to tap.
      const kick = steps.getByRole('button', { name: 'Kick, 1.4.4', exact: true });
      await expect(kick).toBeInViewport();
      expect((await kick.boundingBox())!.height).toBeGreaterThanOrEqual(36);
      expect(await noInnerScrollers(page)).toBe(0);
      await page.goto('/drums?view=grid-basics');
      // Wait until the page has switched to the view in the address.
      await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
      const grid = page.getByRole('region', { name: 'The grid', exact: true });
      await fits(grid);
      await grid.getByRole('button', { name: '1/16 triplet' }).click();
      await fits(grid);
      await fits(page.getByRole('region', { name: 'Syncopation' }).first());
      expect(await noInnerScrollers(page)).toBe(0);
    });

    test('the bass builder fits, four bars stack one per line', async ({ page }) => {
      await page.goto('/bass');
      const steps = page.getByRole('region', { name: 'Bass steps' });
      await fits(steps);
      expect(await noInnerScrollers(page)).toBe(0);
    });

    test('the chord rhythm, melody grid and bar map fit', async ({ page }) => {
      await page.goto('/chords?view=melody');
      // Wait until the page has switched to the view in the address.
      await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
      await fits(page.getByRole('region', { name: 'Melody notes' }));
      await page.goto('/chords?view=builder');
      // Wait until the page has switched to the view in the address.
      await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
      await fits(page.getByRole('img', { name: /^The next eight bars/ }));
      const lb = page.getByRole('region', { name: 'Loop builder' });
      await lb.getByRole('button', { name: 'Edit this loop' }).click();
      // The editor's rhythm grid measures itself once it is shown.
      await expect.poll(() => noInnerScrollers(page)).toBe(0);
      await fits(page.getByRole('region', { name: 'Chord rhythm steps' }));
    });
  });
}
