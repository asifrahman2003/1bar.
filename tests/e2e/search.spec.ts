/**
 * @file tests/e2e/search.spec.ts
 * @author Asifur Rahman
 * @description End-to-end tests for the site-wide search: opening it from the control bar and the
 * keyboard, results and their highlights, keyboard control, following a result (to another page,
 * to a section, and from one note to another), closing it, and the full-height sheet on phones.
 */

import { expect, test, type Page } from '@playwright/test';

const trigger = (page: Page) =>
  page.getByRole('banner').getByRole('button', { name: 'Search', exact: true });
const dialog = (page: Page) => page.getByRole('dialog', { name: 'Search' });
const field = (page: Page) => dialog(page).getByRole('combobox', { name: 'Search the site' });
const options = (page: Page) => dialog(page).getByRole('option');

/** Open the search from the header. Retry the click: before hydration the button does nothing. */
async function openSearch(page: Page) {
  await expect(async () => {
    if (!(await dialog(page).isVisible())) await trigger(page).click({ timeout: 1000 });
    await expect(dialog(page)).toBeVisible({ timeout: 1000 });
  }).toPass();
}

/** Type a query and wait for the index to answer it. */
async function type(page: Page, query: string) {
  await field(page).fill(query);
  await expect(dialog(page).getByRole('status')).toContainText(/\d+ results?/);
}

test.describe('search on desktop', () => {
  test.use({ viewport: { width: 1200, height: 800 } });

  test('opens from the header as a modal dialog, with suggestions and every page', async ({
    page,
  }) => {
    await page.goto('/library');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await openSearch(page);
    await expect(dialog(page)).toHaveAttribute('aria-modal', 'true');
    await expect(field(page)).toBeFocused();
    await expect(field(page)).toHaveValue('');
    // Before you type: a few searches to try, and the 13 pages.
    await expect(
      dialog(page).getByRole('group', { name: 'Try' }).getByRole('button', { name: 'LUFS' }),
    ).toBeVisible();
    // Every page in the nav, Devices included.
    await expect(options(page)).toHaveCount(14);
    await expect(options(page).filter({ hasText: 'Drums' })).toHaveAttribute('href', '/drums');
    // The page behind does not scroll.
    expect(await page.evaluate(() => getComputedStyle(document.body).overflow)).toBe('hidden');

    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(trigger(page)).toBeFocused();
    expect(await page.evaluate(() => getComputedStyle(document.body).overflow)).not.toBe('hidden');
  });

  test('Ctrl+K and Cmd+K open and close it; "/" opens it unless you are typing', async ({
    page,
  }) => {
    await page.goto('/contact');
    // Opening it once from the header proves the page is hydrated.
    await openSearch(page);
    await page.keyboard.press('Control+k');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await page.keyboard.press('Control+k');
    await expect(field(page)).toBeFocused();
    await page.keyboard.press('Meta+k');
    await expect(page.getByRole('dialog')).toHaveCount(0);

    // In a text field, "/" is just a character.
    const message = page.getByLabel('Your message');
    await message.click();
    await page.keyboard.type('a/b');
    await expect(message).toHaveValue('a/b');
    await expect(page.getByRole('dialog')).toHaveCount(0);

    // Anywhere else it opens the search, and is not typed into it.
    await page.getByRole('contentinfo').getByRole('link', { name: 'Contact', exact: true }).focus();
    await page.keyboard.press('/');
    await expect(field(page)).toBeFocused();
    await expect(field(page)).toHaveValue('');
  });

  test('results come in groups, with the match highlighted and where each one goes', async ({
    page,
  }) => {
    await page.goto('/');
    await openSearch(page);
    await type(page, 'high pass');
    const notes = dialog(page).getByRole('group', { name: 'Notes', exact: true });
    const eq = notes.getByRole('option').filter({ hasText: 'EQ in depth' });
    await expect(eq).toHaveAttribute('href', '/notes/eq-in-depth');
    await expect(eq).toContainText('Notes · Audio engineering');
    // Matched in a heading of the note, in the site's highlight style.
    await expect(eq).toContainText('In this note: High-pass filter');
    await expect(eq.locator('mark.hl')).toHaveText(['High', 'pass']);
    await expect(
      dialog(page).getByRole('group', { name: 'Pages and tools', exact: true }).getByRole('option'),
    ).not.toHaveCount(0);

    // Case and accents do not matter, and every word must match.
    await type(page, 'WAVETABLE');
    // The device's own guide first; the note with the patches is in the results too.
    await expect(options(page).first()).toHaveAttribute('href', '/devices/wavetable');
    await expect(dialog(page).locator('a[href="/notes/wavetable"]')).toHaveCount(1);
    await expect(
      dialog(page).getByRole('group', { name: 'Devices and packs', exact: true }),
    ).toBeVisible();

    // Clear goes back to the starting list.
    await dialog(page).getByRole('button', { name: 'Clear' }).click();
    await expect(field(page)).toHaveValue('');
    await expect(field(page)).toBeFocused();
    await expect(options(page)).toHaveCount(14);
  });

  test('a query with no results says so and offers the notes', async ({ page }) => {
    await page.goto('/mix');
    await openSearch(page);
    await type(page, 'zzzqqq');
    await expect(options(page)).toHaveCount(0);
    await expect(dialog(page)).toContainText('Nothing found for “zzzqqq”.');
    await dialog(page).getByRole('link', { name: 'the list of notes' }).click();
    await expect(page).toHaveURL(/\/notes$/);
    await expect(page.getByRole('dialog')).toHaveCount(0);
  });

  test('the arrow keys, Home and End move through the results and Enter opens one', async ({
    page,
  }) => {
    await page.goto('/library');
    await openSearch(page);
    await type(page, 'MIDI keyboard');
    const count = await options(page).count();
    expect(count).toBeGreaterThan(2);
    const active = () => field(page).getAttribute('aria-activedescendant');
    const selected = dialog(page).locator('[role="option"][aria-selected="true"]');
    await expect(selected).toHaveCount(1);
    expect(await active()).toBe(await options(page).nth(0).getAttribute('id'));

    await page.keyboard.press('ArrowDown');
    expect(await active()).toBe(await options(page).nth(1).getAttribute('id'));
    await expect(options(page).nth(1)).toHaveAttribute('aria-selected', 'true');
    await page.keyboard.press('End');
    expect(await active()).toBe(
      await options(page)
        .nth(count - 1)
        .getAttribute('id'),
    );
    // Down from the last one wraps to the first; up from the first wraps to the last.
    await page.keyboard.press('ArrowDown');
    expect(await active()).toBe(await options(page).nth(0).getAttribute('id'));
    await page.keyboard.press('ArrowUp');
    await expect(options(page).nth(count - 1)).toHaveAttribute('aria-selected', 'true');
    await page.keyboard.press('Home');
    await expect(options(page).nth(0)).toHaveAttribute('aria-selected', 'true');
    // The focus never leaves the field.
    await expect(field(page)).toBeFocused();

    await expect(options(page).nth(0)).toHaveAttribute('href', '/play');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/play$/);
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  });

  test('Tab stays inside the dialog and the backdrop closes it', async ({ page }) => {
    await page.goto('/library');
    await openSearch(page);
    await type(page, 'reverb');
    for (let i = 0; i < 6; i++) {
      await page.keyboard.press('Tab');
      expect(await dialog(page).evaluate((d) => d.contains(document.activeElement))).toBe(true);
    }
    await page.keyboard.press('Shift+Tab');
    expect(await dialog(page).evaluate((d) => d.contains(document.activeElement))).toBe(true);
    // Results are reached with the arrows, not Tab.
    await expect(options(page).first()).toHaveAttribute('tabindex', '-1');

    await page.mouse.click(20, 700);
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(trigger(page)).toBeFocused();
  });

  test('a result for a view opens that view', async ({ page }) => {
    const tab = (name: string) => page.getByRole('link', { name, exact: true });
    await page.goto('/');
    await openSearch(page);
    await type(page, 'loudness targets');
    await expect(options(page).first()).toHaveAttribute('href', '/master?view=loudness');
    await options(page).first().click();
    await expect(page).toHaveURL(/\/master\?view=loudness$/);
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(tab('Loudness')).toHaveAttribute('aria-current', 'page');

    // From the same page, another view: the page switches to it.
    await openSearch(page);
    await type(page, 'final checklist');
    await expect(options(page).first()).toHaveAttribute('href', '/master?view=checklist');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/master\?view=checklist$/);
    await expect(tab('Checklist')).toHaveAttribute('aria-current', 'page');
  });

  test('a result opens its page and closes the sheet', async ({ page }) => {
    await page.goto('/library');
    await openSearch(page);
    await type(page, 'export');
    const result = options(page).filter({ hasText: 'Export it from Live' });
    await expect(result).toHaveAttribute('href', '/master?view=export');
    await result.click();
    await expect(page).toHaveURL(/\/master\?view=export$/);
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(page.getByRole('link', { name: 'Export', exact: true })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });
});

test.describe('the search button in the control bar', () => {
  for (const width of [375, 390, 821, 900, 1024, 1200, 1440]) {
    test(`stays in reach beside the MIDI button at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/sampling');
      // The MIDI button only appears once the page is hydrated.
      const midi = page.getByRole('button', { name: /^MIDI instrument/ });
      await expect(midi).toBeVisible();
      const search = (await trigger(page).boundingBox())!;
      const midiBox = (await midi.boundingBox())!;
      // Search, then MIDI, at the right edge, not touching, inside the window.
      expect(midiBox.x).toBeGreaterThanOrEqual(search.x + search.width + 4);
      expect(search.x).toBeGreaterThanOrEqual(0);
      expect(midiBox.x + midiBox.width).toBeLessThanOrEqual(width);
      // With the field's label and shortcut from 1180px; an icon below.
      if (width >= 1180) await expect(trigger(page)).toContainText('Search');
      else expect(Math.round(search.width)).toBe(36);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      const bar = await page.getByRole('banner').boundingBox();
      expect(bar?.height).toBeLessThanOrEqual(60);
    });
  }
});
