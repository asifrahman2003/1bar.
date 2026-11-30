import { expect, test } from '@playwright/test';

test.describe('long option lists on a phone', () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test('the drum style is a dropdown, and picking one loads the pattern', async ({ page }) => {
    await page.goto('/drums');
    const style = page.getByRole('combobox', { name: 'Drum style' });
    await expect(style).toBeVisible();
    await expect(style).toHaveValue('0');
    // The chips are not shown (or in the accessibility tree) on a phone.
    await expect(page.getByRole('button', { name: 'Tech house' })).toHaveCount(0);
    await expect(page.getByRole('group', { name: 'Drum style' })).toBeHidden();
    await style.selectOption({ label: 'Trap' });
    const seq = page.getByRole('region', { name: 'Sequencer' });
    await expect(seq).toContainText('Trap');
    await expect(seq).toContainText('Half-time: one snare on beat 3');
    await expect(page.locator('header output')).toContainText('140');
  });

  test('other long lists are dropdowns too', async ({ page }) => {
    await page.goto('/bass');
    const pattern = page.getByRole('combobox', { name: 'Bass pattern' });
    await expect(pattern).toBeVisible();
    await pattern.selectOption({ label: 'Rolling 16ths' });
    await expect(pattern).toHaveValue('2');
    await expect(page.getByRole('combobox', { name: 'Chord loop' })).toBeVisible();

    await page.goto('/library');
    const finds = page.getByRole('combobox', { name: /looking for/i });
    await expect(finds).toBeVisible();
    // An action list: it goes back to its prompt so the same one can be picked again.
    await finds.selectOption({ index: 1 });
    await expect(finds).toHaveValue('');

    await page.goto('/mix');
    await expect(page.getByRole('combobox', { name: 'Track' })).toBeVisible();
  });
});

test('desktop keeps the chips', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/drums');
  await expect(page.getByRole('combobox', { name: 'Drum style' })).toHaveCount(0);
  const group = page.getByRole('group', { name: 'Drum style' });
  await group.getByRole('button', { name: 'Trap' }).click();
  await expect(group.getByRole('button', { name: 'Trap' })).toHaveAttribute('aria-pressed', 'true');
});
