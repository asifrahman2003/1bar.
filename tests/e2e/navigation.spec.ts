/**
 * @file tests/e2e/navigation.spec.ts
 * @author Asifur Rahman
 * @description End-to-end tests for scroll position on navigation (new pages open at the top, #hash
 * links land on their section, Back restores the position) and for scroll-reveal motion.
 */

import { expect, test, type Page } from '@playwright/test';

const scrollY = (page: Page) => page.evaluate(() => window.scrollY);

/** Follow a page link in the sidebar. */
async function navTo(page: Page, link: string) {
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: link }).click();
}

/** Jump down the page (no smooth scroll) and wait until the browser is really there. */
async function scrollDown(page: Page, y = 2000) {
  // Retry: the scroll reset on first load can put a scroll made before hydration back to 0.
  await expect(async () => {
    await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y);
    expect(await scrollY(page)).toBeGreaterThan(500);
  }).toPass();
}

test.describe('navigation scroll', () => {
  // Below 1180px pages grow with their content, so there is page scroll to test.
  test.use({ viewport: { width: 1024, height: 768 } });
  test('a nav link opens the next page at the top', async ({ page }) => {
    // The device list is long enough to scroll at this width.
    await page.goto('/devices');
    await scrollDown(page);
    await navTo(page, 'Drums');
    await expect(page).toHaveURL(/\/drums$/);
    await expect.poll(() => scrollY(page)).toBe(0);
  });

  test('a footer link opens the next page at the top', async ({ page }) => {
    // The app pages have no footer; the home and info pages do.
    await page.goto('/about');
    await page.evaluate(() =>
      window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }),
    );
    await page.locator('footer a[href="/privacy"]').click();
    await expect(page).toHaveURL(/\/privacy$/);
    await expect.poll(() => scrollY(page)).toBe(0);
  });

  test('clicking the current page in the nav scrolls back to the top', async ({ page }) => {
    await page.goto('/devices');
    await scrollDown(page);
    await navTo(page, 'Devices');
    await expect.poll(() => scrollY(page)).toBe(0);
  });

  test('a link with a #hash lands on its section', async ({ page }) => {
    await page.goto('/master');
    await page.locator('main a[href="/#process"]').first().click();
    await expect(page).toHaveURL(/\/#process$/);
    await expect(page.locator('#process')).toBeInViewport();
    expect(await scrollY(page)).toBeGreaterThan(0);
  });

  test('Back returns to where you were', async ({ page }) => {
    // The device list is still a long scrolling page; the app pages fit one screen.
    await page.goto('/devices');
    await scrollDown(page, 1500);
    await navTo(page, 'Mix');
    await expect(page).toHaveURL(/\/mix$/);
    await expect.poll(() => scrollY(page)).toBe(0);
    await page.goBack();
    await expect(page).toHaveURL(/\/devices$/);
    await expect.poll(() => scrollY(page)).toBeGreaterThan(500);
  });
});

test.describe('motion', () => {
  test('content below the fold is revealed when scrolled to', async ({ page }) => {
    await page.goto('/devices');
    const last = page.locator('section[aria-labelledby] h2').last();
    await last.scrollIntoViewIfNeeded();
    await expect(last).toHaveCSS('opacity', '1');
    // After the reveal finishes, no inline styles are left behind on what was revealed. Blocks
    // the jump skipped past stay hidden until they are scrolled to; most are skipped.
    await expect
      .poll(() =>
        page.evaluate(() => document.querySelectorAll('main [style*="opacity: 0"]').length),
      )
      .toBeLessThan(80);
  });

  test('nothing is hidden for reduced motion', async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    await page.goto('/drums');
    // Wait for hydration and lazy chunks, so any reveal that would hide content has run.
    await page.waitForLoadState('networkidle');
    const hidden = await page.evaluate(
      () =>
        Array.from(document.querySelectorAll<HTMLElement>('main *')).filter(
          (el) => el.style.opacity === '0',
        ).length,
    );
    expect(hidden).toBe(0);
    await ctx.close();
  });
});
