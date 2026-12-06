/**
 * @file tests/e2e/bass.spec.ts
 * @author Asifur Rahman
 * @description End-to-end tests for the Bassline builder on the Bass page: it starts simple, the
 * edit toggle reveals the tools and keeps edits, and two bars show a bar 2 ruler.
 */

import { expect, test } from '@playwright/test';

test.describe('Bassline builder', () => {
  test('starts simple: no editable cells, and the .mid download is there', async ({ page }) => {
    await page.goto('/bass');
    const builder = page.getByRole('region', { name: 'Bassline builder' });
    await expect(builder.getByRole('button', { name: 'Download .mid' })).toBeVisible();
    await expect(builder.getByRole('button', { name: /^Bass, 1\.1/ })).toHaveCount(0);
    await expect(builder.getByRole('img', { name: /^Bass, bar 1: 1\.1\.3 root/ })).toBeVisible();
    await expect(builder.getByRole('button', { name: 'Avoid the kick' })).toHaveCount(0);
  });

  test('the edit toggle reveals the tools and keeps the edits when closed', async ({ page }) => {
    await page.goto('/bass');
    const builder = page.getByRole('region', { name: 'Bassline builder' });
    const toggle = builder.getByRole('button', { name: 'Edit this bassline' });
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    // Retry the first click: before hydration the button does nothing.
    await expect(async () => {
      await toggle.click({ timeout: 1000 });
      await expect(builder.getByRole('button', { name: 'Done editing' })).toBeVisible({
        timeout: 1000,
      });
    }).toPass();
    const done = builder.getByRole('button', { name: 'Done editing' });
    await expect(done).toHaveAttribute('aria-expanded', 'true');
    await expect(builder.getByRole('button', { name: 'Avoid the kick' })).toBeVisible();
    await expect(builder.getByRole('button', { name: 'Vary the last bar' })).toBeVisible();
    await expect(builder.getByRole('group', { name: 'Length' })).toBeVisible();

    // Click an empty cell to add a root, then again for the fifth.
    const cell = builder.getByRole('button', { name: /^Bass, 1\.1: / });
    await expect(cell).toHaveAttribute('aria-pressed', 'false');
    await cell.click();
    await expect(
      builder.getByRole('button', { name: 'Bass, 1.1: root, 1 sixteenth, accent, selected' }),
    ).toHaveAttribute('aria-pressed', 'true');
    await builder.getByRole('button', { name: /^Bass, 1\.1: / }).click();
    await expect(builder.getByRole('button', { name: /^Bass, 1\.1: fifth/ })).toBeVisible();
    await expect(builder.getByText('Edited', { exact: true })).toBeVisible();

    // The toolbar edits the selected note.
    await builder.getByRole('button', { name: 'Octave up' }).click();
    await expect(
      builder.getByRole('button', { name: /^Bass, 1\.1: fifth, 1 sixteenth, octave up/ }),
    ).toBeVisible();

    await done.click();
    await expect(builder.getByRole('button', { name: 'Avoid the kick' })).toHaveCount(0);
    await expect(builder.getByRole('img', { name: /^Bass, bar 1: 1\.1 fifth/ })).toBeVisible();

    await builder.getByRole('button', { name: 'Back to the preset' }).click();
    await expect(builder.getByRole('button', { name: 'Off-beat house' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  test('two bars show the bar 2 ruler and a generator explains itself', async ({ page }) => {
    await page.goto('/bass');
    const builder = page.getByRole('region', { name: 'Bassline builder' });
    // Retry the first click: before hydration the button does nothing.
    await expect(async () => {
      await builder.getByRole('button', { name: 'Edit this bassline' }).click({ timeout: 1000 });
      await expect(builder.getByRole('group', { name: 'Length' })).toBeVisible({ timeout: 1000 });
    }).toPass();
    await builder
      .getByRole('group', { name: 'Length' })
      .getByRole('button', { name: '2 bars' })
      .click();
    const grid = builder.getByRole('region', { name: 'Bass steps' });
    await expect(grid.getByText('2.2', { exact: true })).toBeVisible();
    await expect(builder.getByRole('button', { name: /^Bass, 2\.1\.3: root/ })).toBeVisible();

    await builder.getByRole('button', { name: 'Avoid the kick' }).click();
    await expect(builder.getByText(/^Avoid the kick: the bass plays in the gaps/)).toBeVisible();
  });
});
