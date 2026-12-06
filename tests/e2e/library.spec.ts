/**
 * @file tests/e2e/library.spec.ts
 * @author Asifur Rahman
 * @description End-to-end tests for the Browser and samples page: browser labels and their details,
 * the sticky detail panel on desktop only, sample filters, and the sound categories as a
 * table or cards.
 */

import { expect, test } from '@playwright/test';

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
  await expect(page.getByRole('heading', { level: 3, name: 'Grooves' })).toBeVisible();
});

test('an "I am looking for" shortcut selects its label', async ({ page }) => {
  await page.goto('/library');
  await page.getByRole('button', { name: 'A kick, clap or hat' }).click();
  await expect(
    page.getByRole('group', { name: 'Browser labels' }).getByRole('button', { name: 'Drums' }),
  ).toHaveAttribute('aria-pressed', 'true');
});

test('the detail panel sticks below the header on desktop only', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/library');
  const detail = page.locator('#lib-detail');
  await expect(detail).toHaveCSS('position', 'sticky');
  // The header publishes --header-h after hydration, so poll until the offset matches it.
  await expect
    .poll(() =>
      detail.evaluate(
        (el) =>
          // The exact header height: the offset is not rounded to whole pixels.
          parseFloat(getComputedStyle(el).top) -
          (document.querySelector('header')?.getBoundingClientRect().height ?? 0),
      ),
    )
    .toBeCloseTo(16, 2);

  await page.setViewportSize({ width: 375, height: 800 });
  await expect(detail).toHaveCSS('position', 'static');
});

test('sample filters toggle and narrow the list', async ({ page }) => {
  await page.goto('/library');
  const sources = page.locator('#samples ul a');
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

  await filters.getByRole('button', { name: 'Cleared songs' }).click();
  await expect(sources).toHaveCount(1);
  await expect(sources.first()).toHaveAttribute('target', '_blank');
  await expect(sources.first()).toHaveAttribute('rel', 'noopener noreferrer');
});

test('the sound categories show as a table on desktop and cards on a phone', async ({ page }) => {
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
  await expect(page.getByRole('heading', { level: 3, name: 'Sound categories' })).toBeInViewport();

  await page.setViewportSize({ width: 375, height: 800 });
  await expect(table).toBeHidden();
  const cards = page.getByRole('list', { name: 'Sound categories in Live’s browser' });
  await expect(cards.getByRole('listitem')).toHaveCount(11);
  await expect(cards.getByRole('heading', { level: 4, name: 'Piano & Keys' })).toBeVisible();
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});
