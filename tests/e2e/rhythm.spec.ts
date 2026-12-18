/**
 * @file tests/e2e/rhythm.spec.ts
 * @author Asifur Rahman
 * @description End-to-end tests that rhythm content lives where it is used: Chords on the grid is
 * on the Chords page and feeds the loop builder, and syncopation can go on the clap row.
 */

import { expect, test } from '@playwright/test';

test.describe('rhythm lives where it is used', () => {
  test('Chords on the grid is on the Chords page and loads a rhythm into the loop builder', async ({
    page,
  }) => {
    await page.goto('/chords?view=builder');
    // Wait until the page has switched to the view in the address.
    await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
    // The lesson is the first tab of the Builder view's guide.
    const panel = page.getByRole('region', { name: 'Rhythm guide' });
    await expect(
      panel.getByRole('heading', { name: 'Hear it first: one chord, four rhythms' }),
    ).toBeVisible();
    await expect(
      panel.getByRole('link', { name: 'Rhythm basics on the Drums page' }),
    ).toHaveAttribute('href', '/drums?view=grid-basics');
    const use = panel.getByRole('button', { name: 'Use this rhythm: 3-3-2 push' });
    await use.click();
    await expect(panel.getByRole('button', { name: 'In the loop: 3-3-2 push' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    const builder = page.getByRole('region', { name: 'Loop builder' });
    await expect(builder.getByRole('button', { name: 'Push (3-3-2)' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  test('the Drums page no longer has Chords on the grid', async ({ page }) => {
    await page.goto('/drums');
    await expect(
      page.getByRole('heading', { name: 'Hear it first: one chord, four rhythms' }),
    ).toHaveCount(0);
  });

  test('syncopation can be put on the clap row of the sequencer', async ({ page }) => {
    await page.goto('/drums?view=grid-basics');
    // Wait until the page has switched to the view in the address.
    await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
    const sync = page.getByRole('region', { name: 'Syncopation' });
    await sync.getByRole('button', { name: '3-3-2' }).click();
    await sync.getByRole('button', { name: 'Put it on the clap row' }).click();
    await expect(sync.getByText('Added to the clap row')).toBeVisible();
    await expect(
      sync.getByRole('link', { name: 'Hear the same idea with chords on the Chords page' }),
    ).toHaveAttribute('href', '/chords?view=builder');
    // The sequencer is on the Patterns view; the clap row keeps the rhythm on the way there.
    await sync.getByRole('link', { name: 'Go to the sequencer' }).click();
    await expect(page).toHaveURL(/\/drums$/);
    // 3-3-2 hits the 1/16 steps 1.1.1, 1.1.4, 1.2.3, 1.3.1, 1.3.4 and 1.4.3.
    for (const pos of ['1.1.4', '1.2.3', '1.4.3']) {
      await expect(
        page.getByRole('button', {
          name: new RegExp(`^Clap, ${pos.replace(/\./g, '\\.')}`),
        }),
      ).toHaveAttribute('aria-pressed', 'true');
    }
  });
});
