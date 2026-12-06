/**
 * @file tests/e2e/navigation.spec.ts
 * @author Asifur Rahman
 * @description End-to-end tests for scroll position on navigation (new pages open at the top, #hash
 * links land on their section, Back restores the position) and for scroll-reveal motion.
 */

import { expect, test, type Page } from '@playwright/test';

const scrollY = (page: Page) => page.evaluate(() => window.scrollY);

/** Open a group in the desktop nav, then follow one of its links. */
async function navTo(page: Page, group: string, link: string) {
  const nav = page.getByRole('navigation', { name: 'Main' });
  await nav.getByRole('button', { name: group }).click();
  await nav.getByRole('link', { name: link }).click();
}

/** Jump down the page (no smooth scroll) and wait until the browser is really there. */
async function scrollDown(page: Page, y = 2000) {
  await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y);
  await expect.poll(() => scrollY(page)).toBeGreaterThan(500);
}

test.describe('navigation scroll', () => {
  test('a nav link opens the next page at the top', async ({ page }) => {
    await page.goto('/chords');
    await scrollDown(page);
    await navTo(page, 'Write', 'Drums');
    await expect(page).toHaveURL(/\/drums$/);
    await expect.poll(() => scrollY(page)).toBe(0);
  });

  test('a footer link opens the next page at the top', async ({ page }) => {
    await page.goto('/library');
    await page.evaluate(() =>
      window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }),
    );
    await page.locator('footer a[href="/arrange"]').click();
    await expect(page).toHaveURL(/\/arrange$/);
    await expect.poll(() => scrollY(page)).toBe(0);
  });

  test('clicking the current page in the nav scrolls back to the top', async ({ page }) => {
    await page.goto('/synths');
    await scrollDown(page);
    await navTo(page, 'Write', 'Synths');
    await expect.poll(() => scrollY(page)).toBe(0);
  });

  test('a link with a #hash lands on its section', async ({ page }) => {
    await page.goto('/chords');
    await page.locator('a[href="/drums#gridbasics"]').first().click();
    await expect(page).toHaveURL(/\/drums#gridbasics$/);
    await expect(page.locator('#gridbasics')).toBeInViewport();
    expect(await scrollY(page)).toBeGreaterThan(0);
  });

  test('Back returns to where you were', async ({ page }) => {
    await page.goto('/arrange');
    await scrollDown(page, 1500);
    await navTo(page, 'Finish', 'Mix');
    await expect(page).toHaveURL(/\/mix$/);
    await expect.poll(() => scrollY(page)).toBe(0);
    await page.goBack();
    await expect(page).toHaveURL(/\/arrange$/);
    await expect.poll(() => scrollY(page)).toBeGreaterThan(500);
  });
});

test.describe('motion', () => {
  test('content below the fold is revealed when scrolled to', async ({ page }) => {
    await page.goto('/arrange');
    const last = page.locator('section[aria-labelledby] h2').last();
    await last.scrollIntoViewIfNeeded();
    await expect(last).toHaveCSS('opacity', '1');
    // After the reveal finishes, no inline styles are left behind on what was revealed. Blocks
    // the jump skipped past stay hidden until they are scrolled to; the page has about 60.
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
