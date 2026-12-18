/**
 * @file tests/e2e/nav.spec.ts
 * @author Asifur Rahman
 * @description End-to-end tests for site navigation: the app sidebar (groups, current page, number
 * keys, collapsing, the info links), the info pages' header, the phone's bottom bar and control
 * bar, the version, tab titles, the footer and the info pages.
 */

import { expect, test, type Page } from '@playwright/test';

const mainNav = (page: Page) => page.getByRole('navigation', { name: 'Main' });

test.describe('sidebar', () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test('lists every page by group and marks the current one', async ({ page }) => {
    await page.goto('/drums');
    const nav = mainNav(page);
    await expect(nav).toBeVisible();
    for (const group of ['Write', 'Build', 'Finish', 'Keep'])
      await expect(nav.getByText(group, { exact: true })).toBeVisible();
    await expect(nav.getByRole('link')).toHaveCount(13);
    await expect(nav.getByRole('link', { name: /Drums/ })).toHaveAttribute('aria-current', 'page');
    await nav.getByRole('link', { name: /Mix/ }).click();
    await expect(page).toHaveURL(/\/mix$/);
    await expect(nav.getByRole('link', { name: /Mix/ })).toHaveAttribute('aria-current', 'page');
    // Nested routes mark their page: a device guide is under Devices.
    await page.goto('/devices/analog');
    await expect(nav.getByRole('link', { name: /Devices/ })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });

  test('stays in view while the page scrolls', async ({ page }) => {
    await page.goto('/chords');
    await page.evaluate(() => window.scrollTo({ top: 2000, behavior: 'instant' }));
    await expect(mainNav(page).getByRole('link', { name: /Chords/ })).toBeInViewport();
  });

  test('number keys jump to pages, but not while typing', async ({ page }) => {
    await page.goto('/library');
    // Wait for hydration: the shortcut listener is added on the client.
    await expect(page.getByRole('button', { name: 'Collapse sidebar' })).toBeVisible();
    await expect(async () => {
      await page.keyboard.press('3');
      await expect(page).toHaveURL(/\/bass$/, { timeout: 1000 });
    }).toPass();
    await page.keyboard.press('0');
    await expect(page).toHaveURL(/\/reference$/);
    // In the search field, a number is just a character.
    await page.keyboard.press('Control+k');
    const field = page.getByRole('combobox', { name: 'Search the site' });
    await expect(field).toBeFocused();
    await page.keyboard.press('2');
    await expect(field).toHaveValue('2');
    await expect(page).toHaveURL(/\/reference$/);
  });

  test('collapses to icons and expands again', async ({ page }) => {
    await page.goto('/bass');
    const toggle = page.getByRole('button', { name: 'Collapse sidebar' });
    await toggle.click();
    const expand = page.getByRole('button', { name: 'Expand sidebar' });
    await expect(expand).toHaveAttribute('aria-expanded', 'false');
    const link = mainNav(page).getByRole('link', { name: 'Bass' });
    expect((await link.boundingBox())!.width).toBeLessThanOrEqual(56);
    // Still named for screen readers, and the state survives a page change.
    await mainNav(page).getByRole('link', { name: 'Drums' }).click();
    await expect(page).toHaveURL(/\/drums$/);
    await expect(expand).toBeVisible();
    await expand.click();
    await expect(page.getByRole('button', { name: 'Collapse sidebar' })).toBeVisible();
  });

  test('its foot holds only the version and the collapse button, not the info pages', async ({
    page,
  }) => {
    await page.goto('/mix');
    await expect(page.getByRole('navigation', { name: 'About this site' })).toHaveCount(0);
    // The info pages are still one search away.
    await page.keyboard.press('Meta+k');
    await page.getByRole('combobox', { name: 'Search the site' }).fill('privacy policy');
    await page
      .getByRole('option', { name: /^Privacy/ })
      .first()
      .click();
    await expect(page).toHaveTitle('Privacy policy | 1bar.');
  });

  test('the wordmark goes home', async ({ page }) => {
    await page.goto('/mix');
    await page
      .getByRole('banner')
      .getByRole('link', { name: /Onebar home/ })
      .click();
    await expect(page).toHaveURL(/\/$/);
  });
});

test.describe('the info pages header', () => {
  test.use({ viewport: { width: 1200, height: 800 } });

  test('has no page links: Open the studio is the way in', async ({ page }) => {
    await page.goto('/about');
    await expect(page.getByRole('banner').getByRole('navigation')).toHaveCount(0);
    await page.goto('/terms');
    await page.getByRole('banner').getByRole('link', { name: 'Open the studio' }).click();
    await expect(page).toHaveURL(/\/chords$/);
  });
});

test.describe('phone layout', () => {
  test.use({ viewport: { width: 375, height: 812 }, hasTouch: true });

  test('the sidebar is a bottom bar that reaches every page', async ({ page }) => {
    await page.goto('/drums');
    const nav = mainNav(page);
    const box = (await nav.boundingBox())!;
    // Pinned to the bottom of the screen.
    expect(Math.round(box.y + box.height)).toBe(812);
    await expect(nav.getByRole('link')).toHaveCount(13);
    await expect(nav.getByRole('link', { name: 'Drums' })).toHaveAttribute('aria-current', 'page');
    // The last pages are reached by scrolling the bar sideways, not the page.
    const notes = nav.getByRole('link', { name: 'Notes', exact: true });
    await notes.scrollIntoViewIfNeeded();
    await expect(notes).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
    await notes.click();
    await expect(page).toHaveURL(/\/notes$/);
  });

  test('a link opens the page at the top', async ({ page }) => {
    await page.goto('/library');
    await page.evaluate(() => window.scrollTo({ top: 1500, behavior: 'instant' }));
    await mainNav(page).getByRole('link', { name: 'Mix' }).click();
    await expect(page).toHaveURL(/\/mix$/);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  });

  test('the control bar stays at the top while you scroll', async ({ page }) => {
    await page.goto('/devices');
    // Retry: the scroll reset on first load can put a scroll made before hydration back to 0.
    await expect(async () => {
      await page.evaluate(() => window.scrollTo({ top: 2500, behavior: 'instant' }));
      expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(2000);
    }).toPass();
    const box = await page.locator('header.v3-bar').boundingBox();
    expect(box?.y).toBe(0);
    expect(box?.height).toBeLessThanOrEqual(60);
    const headerH = await page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue('--header-h'),
    );
    expect(parseFloat(headerH)).toBe(box?.height);
  });

  test('the transport scrolls sideways under search, which stays in reach', async ({ page }) => {
    await page.goto('/chords');
    const bar = page.getByRole('banner');
    await expect(bar.getByRole('button', { name: 'Play beat' })).toBeInViewport();
    await expect(bar.getByRole('button', { name: 'Search', exact: true })).toBeInViewport();
    const scale = bar.getByRole('combobox', { name: 'Scale' });
    await scale.scrollIntoViewIfNeeded();
    await expect(scale).toBeInViewport();
    await expect(bar.getByRole('button', { name: 'Search', exact: true })).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
  });
});

test('the site shows its version beside the wordmark and in the footer', async ({ page }) => {
  await page.setViewportSize({ width: 1200, height: 800 });
  await page.goto('/');
  const home = page.getByRole('banner').getByRole('link', { name: /Onebar home/ });
  await expect(home).toHaveAccessibleName('Onebar home, version 0.2.0 beta');
  await expect(home).toContainText('v0.2.0');
  const footer = page.getByRole('contentinfo');
  await expect(footer).toContainText('Version 0.2.0 beta');
  // The owner's name links to their portfolio, in a new tab.
  const name = footer.getByRole('link', { name: /Asifur Rahman/ });
  await expect(name).toHaveAttribute('href', 'https://iamasiff.com');
  await expect(name).toHaveAttribute('target', '_blank');
});

test('the tab titles use the wordmark', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle('1bar. | Music production for Ableton Live');
  await page.goto('/notes');
  await expect(page).toHaveTitle('Notes | 1bar.');
});

test('the footer links to About, Privacy and Terms, and each page has its own title', async ({
  page,
}) => {
  for (const [label, title, heading] of [
    ['About', 'About | 1bar.', 'About 1bar.'],
    ['Privacy', 'Privacy policy | 1bar.', 'Privacy policy'],
    ['Terms', 'Terms | 1bar.', 'Terms of use'],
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

test('the info page cards keep their natural height, with no blank block under the text', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const route of ['/privacy', '/terms', '/about']) {
    await page.goto(route);
    // Each card ends just under its last line: never stretched to match a taller neighbour.
    const blanks = await page.evaluate(() =>
      [...document.querySelectorAll('main article section[aria-label]')]
        .filter((card) => card.lastElementChild)
        .map((card) => {
          const pad = parseFloat(getComputedStyle(card).paddingBottom) || 0;
          const gap =
            card.getBoundingClientRect().bottom -
            card.lastElementChild!.getBoundingClientRect().bottom -
            pad;
          return { name: card.getAttribute('aria-label') ?? card.id, gap: Math.round(gap) };
        }),
    );
    expect(blanks.length, route).toBeGreaterThan(0);
    for (const b of blanks) expect(b.gap, `${route}: ${b.name}`).toBeLessThanOrEqual(4);
  }
});
