/**
 * @file tests/e2e/library.spec.ts
 * @author Asifur Rahman
 * @description End-to-end tests for the Browser and samples page: browser labels and their details,
 * the one-screen layout on desktop, sample filters, the sound categories table, the Your folders
 * view, and no overflow on any view.
 */

import { expect, test } from '@playwright/test';

const VIEWS = ['/library', '/library?view=samples', '/library?view=your-folders'];

test('picking a browser label shows its details', async ({ page }) => {
  await page.goto('/library');
  const labels = page.getByRole('group', { name: 'Browser labels' });
  // It opens on the first label in the sidebar.
  const first = labels.getByRole('button').first();
  await expect(first).toHaveText(/Favorites/);
  await expect(first).toHaveAttribute('aria-pressed', 'true');
  const midi = labels.getByRole('button', { name: 'MIDI Effects' });
  await midi.click();
  await expect(midi).toHaveAttribute('aria-pressed', 'true');

  const grooves = labels.getByRole('button', { name: 'Grooves' });
  await grooves.click();
  await expect(grooves).toHaveAttribute('aria-pressed', 'true');
  await expect(midi).toHaveAttribute('aria-pressed', 'false');
  await expect(
    page.locator('#lib-detail').getByRole('heading', { level: 2, name: 'Grooves' }),
  ).toBeVisible();
});

test('an "I am looking for" shortcut selects its label', async ({ page }) => {
  await page.goto('/library');
  await page
    .getByRole('combobox', { name: /looking for/i })
    .selectOption({ label: 'A kick, clap or hat' });
  await expect(
    page.getByRole('group', { name: 'Browser labels' }).getByRole('button', { name: 'Drums' }),
  ).toHaveAttribute('aria-pressed', 'true');
  await expect(
    page.locator('#lib-detail').getByRole('heading', { level: 2, name: 'Drums' }),
  ).toBeVisible();
});

test('on desktop the page fits one screen and the detail stays in view', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/library');
  // The labels scroll inside their panel, so the last one is reachable without the page moving.
  const last = page
    .getByRole('group', { name: 'Browser labels' })
    .getByRole('button', { name: 'Add Folder' });
  await last.click();
  await expect(page.locator('#lib-detail')).toBeInViewport();
  const scroll = await page.evaluate(
    () => document.documentElement.scrollHeight - window.innerHeight,
  );
  expect(scroll).toBeLessThanOrEqual(0);
});

test('sample filters toggle and narrow the list', async ({ page }) => {
  await page.goto('/library?view=samples');
  // Wait until the page has switched to the view in the address.
  await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
  const sources = page.getByRole('list', { name: 'Sample sources' }).getByRole('link');
  await expect(sources).toHaveCount(18);

  const filters = page.getByRole('group', { name: 'Filter sources' });
  const free = filters.getByRole('button', { name: 'Free', exact: true });
  await free.click();
  await expect(free).toHaveAttribute('aria-pressed', 'true');
  await expect(filters.getByRole('button', { name: 'All', exact: true })).toHaveAttribute(
    'aria-pressed',
    'false',
  );
  await expect(sources).toHaveCount(9);
  await expect(page.getByRole('link', { name: /Samplette/ })).toHaveAttribute(
    'href',
    'https://samplette.io/',
  );

  await filters.getByRole('button', { name: 'Cleared songs', exact: true }).click();
  await expect(sources).toHaveCount(1);
  await expect(sources.first()).toHaveAttribute('target', '_blank');
  await expect(sources.first()).toHaveAttribute('rel', 'noopener noreferrer');
});

test('the sound categories are a reference table, linked from the Sounds label', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/library');
  const table = page.getByRole('table', { name: 'Sound categories in Live’s browser' });
  await expect(table).toBeVisible();
  await expect(table.getByRole('rowheader')).toHaveCount(11);
  await expect(table.getByRole('rowheader', { name: 'Ambience & FX' })).toBeVisible();

  // The Sounds label links to them.
  await page
    .getByRole('group', { name: 'Browser labels' })
    .getByRole('button', { name: 'Sounds', exact: true })
    .click();
  await page.getByRole('link', { name: 'See all eleven sound categories' }).click();
  await expect(page).toHaveURL(/#sound-categories$/);
  await expect(page.getByRole('heading', { level: 3, name: /Sound categories/ })).toBeInViewport();

  // On a phone the table still fits the screen.
  await page.setViewportSize({ width: 375, height: 800 });
  await expect(table.getByRole('rowheader', { name: 'Piano & Keys' })).toBeAttached();
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});

test('Your folders shows the places for your own files', async ({ page }) => {
  await page.goto('/library?view=your-folders');
  // Wait until the page has switched to the view in the address.
  await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
  for (const name of ['Your folders', 'Add Folder', 'User Library', 'Current Project']) {
    await expect(page.getByRole('heading', { level: 3, name, exact: true })).toBeVisible();
  }
  await expect(page.getByRole('heading', { name: 'Add your own folders' })).toBeVisible();
});

for (const url of VIEWS) {
  for (const width of [375, 768, 1280]) {
    test(`${url} has no horizontal overflow at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(url);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }
}
