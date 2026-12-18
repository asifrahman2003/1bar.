/**
 * @file tests/e2e/links.spec.ts
 * @author Asifur Rahman
 * @description End-to-end tests for internal links. Every internal link lands where it should:
 * a page link opens at the top, and a #section link puts its section just below the sticky
 * header (also on direct loads), even when content above it changes size while the page settles.
 */

import { expect, test, type Page } from '@playwright/test';

const ROUTES = [
  '/',
  '/chords',
  '/drums',
  '/bass',
  '/arrange',
  '/sampling',
  '/synths',
  '/mix',
  '/master',
  '/reference',
  '/library',
  '/notes',
  '/about',
  '/contact',
  '/privacy',
  '/terms',
];

/** Where the hash target sits relative to the header: 0 means right under it. */
async function hashLanding(page: Page) {
  return page.evaluate(() => {
    const hash = decodeURIComponent(location.hash.slice(1));
    const el =
      document.getElementById(hash) ?? document.querySelector<HTMLElement>('[data-hash-landing]');
    const header = document.querySelector('header')?.getBoundingClientRect().height ?? 0;
    const maxY = document.documentElement.scrollHeight - innerHeight;
    if (!el) return { found: false, gap: NaN, atBottom: false };
    return {
      found: true,
      gap: el.getBoundingClientRect().top - header,
      atBottom: scrollY >= maxY - 2,
    };
  });
}

for (const width of [1440, 390]) {
  test(`every internal link lands at the top or on its section (${width}px)`, async ({ page }) => {
    test.setTimeout(240_000);
    await page.setViewportSize({ width, height: 900 });
    // Reduced motion turns off smooth scrolling and reveals, so positions settle sooner.
    await page.emulateMedia({ reducedMotion: 'reduce' });

    // Collect each distinct internal link once, with a page it appears on.
    const links = new Map<string, { src: string; href: string }>();
    for (const route of ROUTES) {
      await page.goto(route);
      const hrefs = await page
        .locator('main a[href], footer a[href]')
        .evaluateAll((as) => as.map((a) => a.getAttribute('href') ?? ''));
      for (const href of hrefs) {
        if (!href.startsWith('/') && !href.startsWith('#')) continue;
        const key = href.startsWith('#') ? route + href : href;
        if (!links.has(key)) links.set(key, { src: route, href });
      }
    }
    expect(links.size).toBeGreaterThan(15);

    const problems: string[] = [];
    for (const [key, { src, href }] of links) {
      await page.goto(src);
      // Start a little way down, so "opened at the top" is a real check and not the default.
      await page.evaluate(() => window.scrollTo(0, 400));
      await page
        .locator(`main a[href="${href}"], footer a[href="${href}"]`)
        .first()
        .evaluate((a: HTMLElement) => a.click());
      // A fixed wait: the scroll position can move after the URL changes (scroll reset, content
      // above the target growing), so there is no single event to wait for.
      await page.waitForTimeout(1000);
      if (!key.includes('#')) {
        const y = await page.evaluate(() => window.scrollY);
        if (y > 2) problems.push(`${key}: opened at y=${y}, not the top`);
        continue;
      }
      // A heavy page can take longer than the wait above to show its target: give it time.
      await page
        .waitForFunction(
          () => {
            const hash = decodeURIComponent(location.hash.slice(1));
            return !!(
              document.getElementById(hash) ?? document.querySelector('[data-hash-landing]')
            );
          },
          undefined,
          { timeout: 10_000 },
        )
        .then(() => page.waitForTimeout(300))
        .catch(() => {});
      const r = await hashLanding(page);
      if (!r.found) problems.push(`${key}: no target`);
      // Rounded: scroll positions are whole pixels, so a fractional header height can leave
      // the gap a fraction of a pixel over.
      else if (!(r.gap >= -4 && Math.round(r.gap) <= 48) && !(r.atBottom && r.gap >= -4))
        problems.push(`${key}: section ${Math.round(r.gap)}px from the header`);
    }
    expect(problems).toEqual([]);
  });
}

test('opening a URL with a #section lands on it after the page settles', async ({ page }) => {
  // A note's section lands inside the note's own scrolling panel, below the page header.
  for (const [url, most] of [
    ['/chords#melody', 48],
    ['/notes/decibels-and-headroom#peaks-are-not-loudness', 72],
  ] as const) {
    await page.goto(url);
    // Let late content above the target settle, so this checks where the section ends up.
    await page.waitForTimeout(1500);
    const r = await hashLanding(page);
    expect(r.found, url).toBe(true);
    expect(r.gap, url).toBeGreaterThanOrEqual(-4);
    expect(Math.round(r.gap), url).toBeLessThanOrEqual(most);
  }
});

test('the stages strip starts at stage 1 and opens its tool', async ({ page }) => {
  await page.goto('/');
  const first = page.locator('#process').getByRole('link').first();
  await expect(first).toHaveAccessibleName('1 Idea: Reference');
  await expect(first).toHaveAttribute('href', '/reference');
});
