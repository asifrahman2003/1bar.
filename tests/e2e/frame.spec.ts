/**
 * @file tests/e2e/frame.spec.ts
 * @author Asifur Rahman
 * @description End-to-end tests for the v3 frame: at 1440×900 every app page and view fits the
 * window (panels scroll, the page does not), pages are rendered on the server with their content,
 * a page opened at ?view= shows that view, and the Devices list filters by category.
 */

import { expect, test } from '@playwright/test';
import { NAV_ITEMS } from '../../src/content/site';

const VIEW_ROUTES = NAV_ITEMS.filter((i) => i.ready && i.href !== '/devices').flatMap((i) =>
  i.views.map((v, k) => (k === 0 ? i.href : `${i.href}?view=${v.id}`)),
);
const ROUTES = [
  ...VIEW_ROUTES,
  '/devices',
  '/devices/meld',
  '/devices/meld?view=modes-and-menus',
  '/devices/meld?view=device-map',
  '/devices/meld?view=read-more',
  '/notes/make-your-first-beat',
  '/notes/eq-in-depth',
];

test.describe('at 1440×900', () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test('every app page and view fits the window without page scroll', async ({ page }) => {
    test.setTimeout(180_000);
    const tall: string[] = [];
    for (const route of ROUTES) {
      await page.goto(route);
      await expect(page.locator('main h1, main [id="note-title"]').first()).toBeVisible();
      const over = await page.evaluate(
        () => document.documentElement.scrollHeight - window.innerHeight,
      );
      if (over > 1) tall.push(`${route} +${over}px`);
    }
    expect(tall).toEqual([]);
  });
});

test('pages arrive from the server with their content, not an empty frame', async ({ request }) => {
  for (const [route, text] of [
    ['/bass', 'Off-beat house'],
    ['/devices', 'Analog'],
    ['/notes/make-your-first-beat', 'Start simple.'],
    ['/notes', 'Make a track'],
  ] as const) {
    const html = await (await request.get(route)).text();
    const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'));
    expect(main, route).toContain(text);
  }
});

test('a page opened at ?view= shows that view, and nothing stays hidden', async ({ page }) => {
  await page.goto('/bass?view=kick-and-bass');
  // Wait until the page has switched to the view in the address.
  await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
  await expect(page.getByRole('link', { name: 'Kick and bass' })).toHaveAttribute(
    'aria-current',
    'page',
  );
  await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
  await expect(page.locator('.v3-page')).toHaveCSS('visibility', 'visible');
});

test('the Devices list filters by category and keeps it in the URL', async ({ page }) => {
  await page.goto('/devices');
  const list = page.getByRole('list', { name: 'Device categories' });
  await list.getByRole('button', { name: /^MIDI Effects/ }).click();
  await expect(page).toHaveURL(/\/devices\?kind=midi-effect$/);
  await expect(page.getByRole('link', { name: /^Arpeggiator/ })).toBeVisible();
  await expect(page.getByRole('link', { name: /^Analog/ })).toHaveCount(0);
  await page.reload();
  await expect(list.getByRole('button', { name: /^MIDI Effects/ })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
});
