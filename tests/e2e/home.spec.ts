import { expect, test } from '@playwright/test';

test.describe('home', () => {
  test('shows sixteen pads in the site key', async ({ page }) => {
    await page.goto('/');
    const pads = page.getByRole('group', { name: 'Pads in A Minor' });
    await expect(pads.getByRole('button')).toHaveCount(16);
    await expect(pads.getByText('TAP TO PLAY · A Minor')).toBeVisible();
    await pads.getByRole('button', { name: 'Play Am' }).click();
  });

  test('the hero plays and stops a beat', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Play a beat' }).click();
    const stop = page.getByRole('button', { name: 'Stop the beat' });
    await expect(stop).toHaveAttribute('aria-pressed', 'true');
    await stop.click();
    await expect(page.getByRole('button', { name: 'Play a beat' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
  });

  test('picking a process stage shows what to do in it', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('button', { name: /^1 Idea/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await expect(page.getByRole('heading', { name: 'Start from a reference' })).toBeVisible();
    await page.getByRole('button', { name: /^8 Mix/ }).click();
    await expect(page.getByRole('button', { name: /^8 Mix/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await expect(page.getByText('STAGE 8 OF 9', { exact: false })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Mix for clarity' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Open the mix template' })).toHaveAttribute(
      'href',
      '/mix',
    );
  });

  test('lesson links open in a new tab', async ({ page }) => {
    await page.goto('/');
    const link = page.getByRole('link', { name: /Song structure/ });
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });
});
