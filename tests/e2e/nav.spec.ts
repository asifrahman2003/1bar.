/**
 * @file tests/e2e/nav.spec.ts
 * @author Asifur Rahman
 * @description End-to-end tests for site navigation: the desktop dropdown groups (click, hover,
 * keyboard, focus), the mobile Menu dialog, and the sliding highlight in the main nav.
 */

import { expect, test, type Page } from '@playwright/test';

const mainNav = (page: Page) => page.getByRole('navigation', { name: 'Main' });

test.describe('desktop nav', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test('a group opens on click and lists its pages with a line each', async ({ page }) => {
    await page.goto('/library');
    const write = mainNav(page).getByRole('button', { name: 'Write' });
    await expect(write).toHaveAttribute('aria-expanded', 'false');
    await expect(mainNav(page).getByRole('link', { name: /Drums/ })).toBeHidden();
    await write.click();
    await expect(write).toHaveAttribute('aria-expanded', 'true');
    const panel = page.locator(`#${await write.getAttribute('aria-controls')}`);
    await expect(panel).toBeVisible();
    await expect(panel.getByRole('link')).toHaveCount(4);
    await expect(panel.getByRole('link', { name: /Chords/ })).toContainText(
      'Keys, chords and loops',
    );
    await expect(panel.getByRole('link', { name: /Bass/ })).toContainText('lock to the kick');
    // Only one menu at a time.
    await mainNav(page).getByRole('button', { name: 'Finish' }).click();
    await expect(write).toHaveAttribute('aria-expanded', 'false');
    await expect(mainNav(page).getByRole('button', { name: 'Finish' })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
  });

  test('the current group and page are marked', async ({ page }) => {
    await page.goto('/drums');
    const write = mainNav(page).getByRole('button', { name: 'Write' });
    await expect(write).toHaveAttribute('aria-current', 'true');
    await expect(mainNav(page).getByRole('button', { name: 'Build' })).not.toHaveAttribute(
      'aria-current',
    );
    await write.click();
    await expect(mainNav(page).getByRole('link', { name: /Drums/ })).toHaveAttribute(
      'aria-current',
      'page',
    );
    await page.goto('/notes');
    await expect(mainNav(page).getByRole('link', { name: 'My notes' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });

  test('Escape closes the menu and puts focus back on its button', async ({ page }) => {
    await page.goto('/');
    const build = mainNav(page).getByRole('button', { name: 'Build' });
    await build.click();
    await expect(build).toHaveAttribute('aria-expanded', 'true');
    await page.keyboard.press('Escape');
    await expect(build).toHaveAttribute('aria-expanded', 'false');
    await expect(build).toBeFocused();
  });

  test('ArrowDown opens the menu and focuses the first page', async ({ page }) => {
    await page.goto('/');
    const finish = mainNav(page).getByRole('button', { name: 'Finish' });
    await finish.focus();
    await page.keyboard.press('ArrowDown');
    await expect(finish).toHaveAttribute('aria-expanded', 'true');
    await expect(mainNav(page).getByRole('link', { name: /Mix/ })).toBeFocused();
    // Tab moves on through the links; tabbing past the last one closes the menu.
    await page.keyboard.press('Tab');
    await expect(mainNav(page).getByRole('link', { name: /Master/ })).toBeFocused();
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await expect(mainNav(page).getByRole('link', { name: 'Library' })).toBeFocused();
    await expect(finish).toHaveAttribute('aria-expanded', 'false');
  });

  test('a click outside closes the menu', async ({ page }) => {
    await page.goto('/');
    const write = mainNav(page).getByRole('button', { name: 'Write' });
    await write.click();
    await expect(write).toHaveAttribute('aria-expanded', 'true');
    await page.mouse.click(20, 500);
    await expect(write).toHaveAttribute('aria-expanded', 'false');
  });

  test('hovering a group opens it', async ({ page }) => {
    await page.goto('/');
    const build = mainNav(page).getByRole('button', { name: 'Build' });
    await build.hover();
    await expect(build).toHaveAttribute('aria-expanded', 'true');
    // A click right after hover keeps it open rather than closing it.
    await build.click();
    await expect(build).toHaveAttribute('aria-expanded', 'true');
  });

  test('following a link navigates and closes the menu', async ({ page }) => {
    await page.goto('/chords');
    const finish = mainNav(page).getByRole('button', { name: 'Finish' });
    await finish.click();
    await mainNav(page)
      .getByRole('link', { name: /Master/ })
      .click();
    await expect(page).toHaveURL(/\/master$/);
    await expect(finish).toHaveAttribute('aria-expanded', 'false');
    await expect(finish).toHaveAttribute('aria-current', 'true');
  });

  test('the wordmark goes home', async ({ page }) => {
    await page.goto('/mix');
    await page.getByRole('banner').getByRole('link', { name: 'Onebar home' }).click();
    await expect(page).toHaveURL(/\/$/);
  });
});

test.describe('mobile nav', () => {
  test.use({ viewport: { width: 375, height: 812 }, hasTouch: true });

  const menuButton = (page: Page) => page.getByRole('button', { name: 'Menu' });

  test('Menu opens a modal dialog with every page', async ({ page }) => {
    await page.goto('/drums');
    await expect(page.locator('header')).toContainText('Drums');
    await expect(menuButton(page)).toHaveAttribute('aria-expanded', 'false');
    await menuButton(page).click();
    const dialog = page.getByRole('dialog', { name: 'Menu' });
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveAttribute('aria-modal', 'true');
    await expect(menuButton(page)).toHaveAttribute('aria-expanded', 'true');
    for (const group of ['Write', 'Build', 'Finish']) {
      await expect(dialog.getByRole('group', { name: group })).toBeVisible();
    }
    await expect(dialog.getByRole('link')).toHaveCount(12);
    await expect(dialog.getByRole('link', { name: /Drums/ })).toHaveAttribute(
      'aria-current',
      'page',
    );
    // Focus starts inside and Tab can't leave.
    await expect(dialog.getByRole('button', { name: 'Close' })).toBeFocused();
    for (let i = 0; i < 16; i++) await page.keyboard.press('Tab');
    expect(await dialog.evaluate((d) => d.contains(document.activeElement))).toBe(true);
    await page.keyboard.press('Shift+Tab');
    expect(await dialog.evaluate((d) => d.contains(document.activeElement))).toBe(true);
  });

  test('Escape and Close close the menu and focus returns to Menu', async ({ page }) => {
    await page.goto('/');
    await menuButton(page).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(menuButton(page)).toBeFocused();
    await menuButton(page).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Close' }).click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(menuButton(page)).toBeFocused();
  });

  test('the backdrop closes the menu', async ({ page }) => {
    await page.goto('/');
    await menuButton(page).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.mouse.click(10, 400);
    await expect(page.getByRole('dialog')).toHaveCount(0);
  });

  test('the page behind does not scroll while the menu is open', async ({ page }) => {
    await page.goto('/arrange');
    await menuButton(page).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    expect(await page.evaluate(() => getComputedStyle(document.body).overflow)).toBe('hidden');
    await page.getByRole('dialog').getByRole('button', { name: 'Close' }).click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    expect(await page.evaluate(() => getComputedStyle(document.body).overflow)).not.toBe('hidden');
  });

  test('a link navigates, closes the menu and opens the page at the top', async ({ page }) => {
    await page.goto('/library');
    await page.evaluate(() => window.scrollTo({ top: 1500, behavior: 'instant' }));
    await menuButton(page).click();
    await page.getByRole('dialog').getByRole('link', { name: /Mix/ }).click();
    await expect(page).toHaveURL(/\/mix$/);
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
    await expect(page.locator('header')).toContainText('Mix');
  });

  test('the header stays at the top while you scroll', async ({ page }) => {
    // A page without the transport bar, so the header is only the top row.
    await page.goto('/library');
    await page.evaluate(() => window.scrollTo({ top: 2500, behavior: 'instant' }));
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(2000);
    const box = await page.locator('header').boundingBox();
    expect(box?.y).toBe(0);
    expect(box?.height).toBeLessThanOrEqual(60);
    await expect(menuButton(page)).toBeInViewport();
    const headerH = await page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue('--header-h'),
    );
    expect(parseFloat(headerH)).toBe(box?.height);
  });

  test('the transport is a compact strip and More shows the rest', async ({ page }) => {
    await page.goto('/chords');
    const header = page.locator('header');
    await expect(header.getByRole('button', { name: 'Play' })).toBeVisible();
    await expect(header.getByRole('button', { name: 'Faster' })).toBeVisible();
    await expect(header.getByText('BPM')).toBeVisible();
    const tap = header.getByRole('button', { name: 'Tap' });
    await expect(tap).toBeHidden();
    const more = header.getByRole('button', { name: 'More transport controls' });
    await expect(more).toHaveAttribute('aria-expanded', 'false');
    await more.click();
    await expect(more).toHaveAttribute('aria-expanded', 'true');
    await expect(tap).toBeVisible();
    await expect(header.getByRole('button', { name: 'Next key' })).toBeVisible();
    await expect(header.getByRole('button', { name: 'Next scale' })).toBeVisible();
    await expect(header.getByText('POS')).toBeVisible();
    // Every transport control is a 44px touch target.
    for (const b of await header.locator('div.border-t button').all()) {
      const box = await b.boundingBox();
      expect(box?.height).toBeGreaterThanOrEqual(44);
    }
  });
});

test.describe('the highlight in the main nav', () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  /** Sample the highlight every frame for a while; report where it went relative to the nav. */
  const track = (page: import('@playwright/test').Page) =>
    page.evaluate(() => {
      const w = window as unknown as { __nav: { dy: number; left: number }[] };
      w.__nav = [];
      const t0 = performance.now();
      const tick = () => {
        const list = document.querySelector('nav[aria-label="Main"] ul');
        const pill = [
          ...(list?.querySelectorAll<HTMLElement>('span[aria-hidden="true"]') ?? []),
        ].find((el) => el.classList.contains('bg-amber') && el.getClientRects().length > 0);
        if (list && pill) {
          const a = list.getBoundingClientRect();
          const b = pill.getBoundingClientRect();
          w.__nav.push({ dy: Math.round(b.top - a.top), left: Math.round(b.left - a.left) });
        }
        if (performance.now() - t0 < 3500) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  const samples = (page: import('@playwright/test').Page) =>
    page.evaluate(() => (window as unknown as { __nav: { dy: number; left: number }[] }).__nav);

  test('slides sideways inside the nav when a link is followed from a scrolled page', async ({
    page,
  }) => {
    await page.goto('/library');
    const nav = page.getByRole('navigation', { name: 'Main' });
    await expect(nav.getByRole('link', { name: 'Library' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    await page.evaluate(() => window.scrollTo({ top: 1800, behavior: 'instant' }));
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(1500);
    await track(page);
    await nav.getByRole('link', { name: 'My notes' }).click();
    await expect(page).toHaveURL(/\/notes$/);
    // Just longer than the 3.5 s that track() samples for.
    await page.waitForTimeout(3600);
    const seen = await samples(page);
    expect(seen.length).toBeGreaterThan(20);
    // It never leaves its row: the page resetting to the top must not carry it off.
    expect(new Set(seen.map((s) => s.dy))).toEqual(new Set([seen[0]!.dy]));
    // It moves right, from Library to My notes, through places in between.
    const lefts = seen.map((s) => s.left);
    expect(lefts.at(-1)!).toBeGreaterThan(lefts[0]! + 40);
    expect([...lefts].sort((a, b) => a - b)).toEqual(lefts);
    expect(new Set(lefts).size).toBeGreaterThan(4);
  });

  test('is in place on first load and sits under the current entry', async ({ page }) => {
    await page.goto('/drums');
    const write = page.getByRole('button', { name: 'Write' });
    await expect(write).toHaveAttribute('aria-current', 'true');
    const box = await write.boundingBox();
    await expect
      .poll(async () => {
        const pill = await page.locator('nav[aria-label="Main"] ul > span').boundingBox();
        return pill && box
          ? Math.round(Math.abs(pill.x - box.x) + Math.abs(pill.width - box.width))
          : -1;
      })
      .toBe(0);
    // The home page has no entry, so nothing is highlighted.
    await page.getByRole('link', { name: 'Onebar home' }).first().click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator('nav[aria-label="Main"] ul > span')).toHaveCSS('opacity', '0');
  });
});

test('the site shows its version beside the wordmark and in the footer', async ({ page }) => {
  await page.goto('/');
  const home = page.getByRole('banner').getByRole('link', { name: /Onebar home/ });
  await expect(home).toHaveAccessibleName('Onebar home, version 0.1.0 beta');
  await expect(home).toContainText('v0.1.0');
  await expect(home).toContainText('beta');
  const footer = page.getByRole('contentinfo');
  await expect(footer).toContainText('Version 0.1.0 beta');
  // The owner's name links to their portfolio, in a new tab.
  const name = footer.getByRole('link', { name: /Asifur Rahman/ });
  await expect(name).toHaveAttribute('href', 'https://iamasiff.com');
  await expect(name).toHaveAttribute('target', '_blank');
});

test('the tab titles use the wordmark', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle('1bar. | Music production for Ableton Live');
  await page.goto('/notes');
  await expect(page).toHaveTitle('My notes | 1bar.');
});

test('the footer links to About, Privacy and Terms, and each page has its own title', async ({
  page,
}) => {
  for (const [label, title, heading] of [
    ['About 1bar.', 'About | 1bar.', 'About 1bar.'],
    ['Privacy policy', 'Privacy policy | 1bar.', 'Privacy policy'],
    ['Terms of use', 'Terms | 1bar.', 'Terms of use'],
  ] as const) {
    await page.goto('/');
    await page.getByRole('contentinfo').getByRole('link', { name: label, exact: true }).click();
    await expect(page).toHaveTitle(title);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading);
  }
  await expect(page.getByRole('complementary', { name: 'At a glance' })).toContainText('Updated');
});

// Works with whatever address the build has (CI reads .env.production): the test reads it off the page.
test('Contact: the form opens an email with everything filled in, and nothing links to GitHub', async ({
  page,
}) => {
  await page.goto('/');
  const footer = page.getByRole('contentinfo');
  await expect(footer.getByRole('link', { name: /GitHub/ })).toHaveCount(0);
  await footer.getByRole('link', { name: 'Contact', exact: true }).click();
  await expect(page).toHaveTitle('Contact | 1bar.');
  const form = page.getByRole('form', { name: 'Contact form' });
  await form.getByRole('button', { name: 'Problem' }).click();
  await form.getByLabel('Which page? (optional)').fill('Drums');
  await form.getByLabel('Your message').fill('The swing knob does nothing.');
  // The address shown beside the form, as a mailto: link.
  const direct = page.getByRole('complementary', { name: 'Email' }).getByRole('link');
  const address = ((await direct.textContent()) ?? '').trim();
  expect(address).toMatch(/^[^@\s]+@[^@\s]+\.[a-z]+$/);
  await expect(direct).toHaveAttribute('href', `mailto:${address}`);
  // The form keeps the email it will open; read it there instead of opening an email app.
  const mail = (await form.getAttribute('data-mailto')) ?? '';
  expect(mail.startsWith(`mailto:${address}?subject=1bar.%20problem%3A%20Drums&body=`)).toBe(true);
  expect(decodeURIComponent(mail)).toContain('The swing knob does nothing.');
  await form.getByRole('button', { name: 'Send' }).click();
  await expect(page.getByRole('status')).toContainText('Your email app should open');
  // The About and Terms pages no longer point to GitHub either.
  for (const route of ['/about', '/terms', '/privacy']) {
    await page.goto(route);
    await expect(page.locator('main a[href*="github.com/asifrahman"]')).toHaveCount(0);
  }
});

test('the info page cards end on one line, and short cards in a column share it evenly', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const route of ['/privacy', '/terms', '/about']) {
    await page.goto(route);
    const columns = await page.evaluate(() =>
      [...document.querySelectorAll('main article > div:last-child > div')].map((c) => ({
        top: Math.round(c.getBoundingClientRect().top),
        bottom: Math.round(c.lastElementChild!.getBoundingClientRect().bottom),
        heights: [...c.children].map((x) => Math.round(x.getBoundingClientRect().height)),
      })),
    );
    // Columns in the same row end on the same line.
    const rows = new Map<number, Set<number>>();
    for (const c of columns) rows.set(c.top, (rows.get(c.top) ?? new Set()).add(c.bottom));
    for (const ends of rows.values()) expect(ends.size, route).toBe(1);
  }
  // On the privacy policy, Links to other sites and Changes split their column in half.
  await page.goto('/privacy');
  const links = await page.getByRole('region', { name: 'Links to other sites' }).boundingBox();
  const changes = await page.getByRole('region', { name: 'Changes' }).boundingBox();
  expect(Math.round(links!.height)).toBe(Math.round(changes!.height));
  expect(Math.round(links!.x)).toBe(Math.round(changes!.x));
});
