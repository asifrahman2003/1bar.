/**
 * @file tests/e2e/devices.spec.ts
 * @author Asifur Rahman
 * @description End-to-end tests for the device guides: the Devices page groups the guides like
 * Live's browser, a guide page shows the screenshot with numbered parts, picking a part (on the
 * picture, in the list or with Previous/Next) shows its card, and the page fits a phone.
 */

import { expect, test } from '@playwright/test';

test('the Devices page lists guides by kind and links to each one', async ({ page }) => {
  await page.goto('/devices');
  await expect(page.getByRole('heading', { level: 2, name: 'Instruments' })).toBeVisible();
  const analog = page.getByRole('link', { name: /^Analog/ });
  await expect(analog).toHaveAttribute('href', '/devices/analog');
  await analog.click();
  await expect(page).toHaveURL(/\/devices\/analog$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Analog');
});

test('a guide numbers every part and shows the one you pick', async ({ page }) => {
  await page.goto('/devices/analog?view=device-map');
  // Wait until the page has switched to the view in the address.
  await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
  const figure = page.getByRole('figure');
  await expect(figure.getByRole('img', { name: /^Analog in Live 12/ })).toBeVisible();
  const parts = page.getByRole('list', { name: 'Every part of Analog' });
  await expect(parts.getByRole('button').first()).toHaveAttribute('aria-pressed', 'true');
  const card = page.locator('[aria-live="polite"]').filter({ hasText: 'of' }).first();
  await expect(card).toContainText('Osc1 · F1/F2');

  // Before hydration a click does nothing, so retry until the card follows the list.
  const freq = parts.getByRole('button', { name: /^7 Freq/ });
  await expect(async () => {
    await freq.click({ timeout: 1000 });
    await expect(card).toContainText('Filter 1’s cutoff', { timeout: 1000 });
  }).toPass();
  await expect(freq).toHaveAttribute('aria-pressed', 'true');

  await page.getByRole('button', { name: 'Next control' }).click();
  await expect(card).toContainText('Reso');
  await page.getByRole('button', { name: 'Previous control' }).click();
  await expect(card).toContainText('Freq');
});

test('the views hold when to use it, the menus and where to read more', async ({ page }) => {
  await page.goto('/devices/analog');
  await expect(page.getByRole('heading', { name: 'When to use it' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Start here' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Try this' })).toBeVisible();

  await page.getByRole('link', { name: 'Read more', exact: true }).click();
  await expect(page).toHaveURL(/view=read-more$/);
  await expect(page.getByRole('link', { name: /Live 12 manual · 32\.1\b/ })).toHaveAttribute(
    'href',
    'https://www.ableton.com/en/live-manual/12/live-instrument-reference/#analog',
  );
});

test('Modes and menus shows each menu as a table, with a filter', async ({ page }) => {
  await page.goto('/devices/meld?view=modes-and-menus');
  // Wait until the page has switched to the view in the address.
  await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
  const osc = page.getByRole('region', { name: /^Oscillator type/ });
  await expect(osc).toBeVisible();
  // Knob names are bold, and the scale-aware types carry a tag.
  await expect(osc.locator('b', { hasText: 'Shape' }).first()).toBeVisible();
  await expect(osc.getByText('♭♯ Scale aware').first()).toBeVisible();
  // The filter shows one menu at a time (a radio group on desktop).
  const filter = page.getByRole('radiogroup', { name: 'Show menus' });
  await expect(async () => {
    await filter.getByRole('radio', { name: /^Filter/ }).click({ timeout: 1000 });
    await expect(osc).toHaveCount(0, { timeout: 1000 });
  }).toPass();
  await expect(page.getByRole('region', { name: /^Filter type/ })).toBeVisible();
});

test('a device with no menus has no Modes and menus view', async ({ page }) => {
  await page.goto('/devices/ds-kick');
  await expect(page.getByRole('link', { name: 'Overview', exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Modes and menus' })).toHaveCount(0);
});

test('a guide fits a phone without sideways scrolling', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  for (const view of ['', '?view=modes-and-menus', '?view=device-map', '?view=read-more']) {
    await page.goto(`/devices/meld${view}`);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Meld');
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow, view || 'overview').toBeLessThanOrEqual(0);
  }
});
