/**
 * @file tests/e2e/sampling.spec.ts
 * @author Asifur Rahman
 * @description End-to-end tests for the Sampling and vocals page: its four views and their key
 * content, the link from "record your own" to the vocal steps, the acapella guide tabs, and old
 * section links opening the matching view.
 */

import { expect, test } from '@playwright/test';

test.describe('Sampling and vocals page', () => {
  test('shows the four views and their key content', async ({ page }) => {
    await page.goto('/sampling');
    await expect(page.getByRole('heading', { level: 1, name: 'Sampling & vocals' })).toBeVisible();
    await expect(
      page.getByRole('heading', { level: 2, name: 'Sampling techniques' }),
    ).toBeVisible();
    await expect(
      page.getByRole('list', { name: 'Simpler modes' }).getByRole('listitem'),
    ).toHaveCount(3);

    await page.goto('/sampling?view=acapella');
    // Wait until the page has switched to the view in the address.
    await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
    await expect(
      page.getByRole('heading', { level: 2, name: 'Sampling an acapella' }),
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'From acapella to hook in seven moves' }),
    ).toBeVisible();
    await expect(page.getByText('Rights:')).toHaveCount(4);

    await page.goto('/sampling?view=vocals');
    // Wait until the page has switched to the view in the address.
    await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
    await expect(page.getByRole('heading', { level: 2, name: 'Vocal techniques' })).toBeVisible();
    await expect(page.getByText('Auto Shift', { exact: true })).toBeVisible();

    await page.goto('/sampling?view=robot-vocals');
    // Wait until the page has switched to the view in the address.
    await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
    await expect(page.getByRole('heading', { level: 2, name: 'Robot vocals' })).toBeVisible();
    await expect(
      page.getByRole('list', { name: 'How a vocoder works' }).getByRole('listitem'),
    ).toHaveCount(3);
    await expect(page.getByText('Set Carrier to External', { exact: false })).toBeAttached();
  });

  test('the "record your own" source links to the vocal steps', async ({ page }) => {
    await page.goto('/sampling?view=acapella');
    // Wait until the page has switched to the view in the address.
    await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
    await page.getByRole('link', { name: 'the vocal steps on this page' }).click();
    await expect(page).toHaveURL(/\/sampling\?view=vocals$/);
    await expect(page.getByRole('heading', { level: 2, name: 'Vocal techniques' })).toBeVisible();
  });

  test('the acapella guide switches to where the vocal goes in the track', async ({ page }) => {
    await page.goto('/sampling?view=acapella');
    // Wait until the page has switched to the view in the address.
    await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
    const guide = page.getByRole('complementary', { name: 'Guide' });
    await guide.getByRole('radio', { name: 'In the track' }).click();
    await expect(guide.getByRole('heading', { name: 'Where it goes in the track' })).toBeVisible();
    await expect(guide.getByText('Breakdown.')).toBeVisible();
  });

  test('old section links open the matching view', async ({ page }) => {
    await page.goto('/sampling#vocals');
    await expect(page).toHaveURL(/\/sampling\?view=vocals$/);
    await page.goto('/sampling#acapella');
    await expect(page).toHaveURL(/\/sampling\?view=acapella$/);
  });
});
