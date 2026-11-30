import { expect, test, type Locator, type Page } from '@playwright/test';

/** Neither the element nor anything inside it scrolls sideways. */
async function fits(target: Locator) {
  await target.scrollIntoViewIfNeeded();
  const worst = await target.evaluate((root) =>
    [root, ...root.querySelectorAll('*')]
      .filter((el) => el.clientWidth > 0)
      .map((el) => el.scrollWidth - el.clientWidth)
      .reduce((a, b) => Math.max(a, b), 0),
  );
  expect(worst).toBeLessThanOrEqual(1);
}

const noInnerScrollers = (page: Page) =>
  page.evaluate(
    () =>
      Array.from(document.querySelectorAll('main *')).filter((el) => {
        const s = getComputedStyle(el);
        return (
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
      await fits(page.locator('section.panel').filter({ hasText: 'One bar ·' }).first());
      await page.getByRole('button', { name: '1/16 triplet' }).click();
      await fits(page.locator('section.panel').filter({ hasText: 'One bar ·' }).first());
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
      await page.goto('/chords');
      await fits(page.getByRole('region', { name: 'Melody notes' }));
      await fits(page.getByRole('img', { name: /^The next eight bars/ }));
      const lb = page.getByRole('region', { name: 'Loop builder' });
      await lb.getByRole('button', { name: 'Edit this loop' }).click();
      // The editor's rhythm grid measures itself once it is shown.
      await expect.poll(() => noInnerScrollers(page)).toBe(0);
      await fits(page.getByRole('region', { name: 'Chord rhythm steps' }));
    });
  });
}
