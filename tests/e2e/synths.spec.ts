import { expect, test } from '@playwright/test';

test.describe('Synths page', () => {
  test('wave, filter and LFO choices toggle', async ({ page }) => {
    await page.goto('/synths');
    const square = page.getByRole('button', { name: 'Square', exact: true });
    await expect(square).toHaveAttribute('aria-pressed', 'false');
    await square.click();
    await expect(square).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByRole('img', { name: /^Square waveform/ })).toBeVisible();

    await page.getByRole('button', { name: 'High-pass' }).click();
    await expect(page.getByRole('img', { name: /^High-pass filter response/ })).toBeVisible();

    await page.getByRole('button', { name: 'Pitch', exact: true }).click();
    await expect(page.getByText('LFO to pitch is vibrato.')).toBeVisible();
  });

  test('a preset sets the controls', async ({ page }) => {
    await page.goto('/synths');
    await page.getByRole('button', { name: 'Wobble bass' }).click();
    await expect(page.getByRole('button', { name: 'Octave down' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await expect(page.getByRole('button', { name: 'Filter', exact: true })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  test('keys use Live octave numbers and follow the octave switch', async ({ page }) => {
    await page.goto('/synths');
    await expect(page.getByRole('button', { name: 'Play C2' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Play C3' })).toBeVisible();
    await page.getByRole('button', { name: 'Octave up' }).click();
    await expect(page.getByRole('button', { name: 'Play C4' })).toBeVisible();
  });

  test('the synth types table becomes cards on a phone', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 900 });
    await page.goto('/synths');
    await expect(page.getByRole('list', { name: 'Five kinds of synth' })).toBeVisible();
    await expect(page.getByRole('table', { name: 'Five kinds of synth' })).toBeHidden();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
});
