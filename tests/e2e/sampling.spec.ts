/**
 * @file tests/e2e/sampling.spec.ts
 * @author Asifur Rahman
 * @description End-to-end tests for the Sampling and vocals page: its three sections and the link
 * from "record your own" to the vocal steps.
 */

import { expect, test } from '@playwright/test';

test.describe('Sampling and vocals page', () => {
  test('shows the three sections and their key content', async ({ page }) => {
    await page.goto('/sampling');
    await expect(
      page.getByRole('heading', { level: 1, name: 'Sampling and vocals' }),
    ).toBeAttached();
    for (const name of ['Sampling techniques', 'Sampling an acapella', 'Vocal techniques']) {
      await expect(page.getByRole('heading', { level: 2, name })).toBeVisible();
    }
    await expect(
      page.getByRole('heading', { name: 'From acapella to hook in seven moves' }),
    ).toBeVisible();
    await expect(page.getByText('Rights:')).toHaveCount(4);
    await expect(page.getByText('Auto Shift', { exact: true })).toBeVisible();
  });

  test('the "record your own" source links to the vocal steps', async ({ page }) => {
    await page.goto('/sampling');
    await page.getByRole('link', { name: 'the vocal steps on this page' }).click();
    await expect(page).toHaveURL(/#vocals$/);
  });
});
