/**
 * @file tests/e2e/bass.spec.ts
 * @author Asifur Rahman
 * @description End-to-end tests for the Bass page: the Bassline builder starts simple, the edit
 * toggle reveals the tools and keeps edits, two bars show a bar 2 ruler, the Patterns list loads a
 * preset, and each view opens from its tab.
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

    // While edited, no preset in the Patterns list is selected; going back selects it again.
    const offBeat = page
      .getByRole('region', { name: 'Patterns' })
      .getByRole('button', { name: 'Off-beat house' });
    await expect(offBeat).toHaveAttribute('aria-pressed', 'false');
    await builder.getByRole('button', { name: 'Back to the preset' }).click();
    await expect(offBeat).toHaveAttribute('aria-pressed', 'true');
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

test.describe('Bass page views', () => {
  test('the Patterns list loads a preset into the builder', async ({ page }) => {
    await page.goto('/bass');
    const patterns = page.getByRole('region', { name: 'Patterns' });
    const rolling = patterns.getByRole('button', { name: 'Rolling 16ths' });
    // Retry the first click: before hydration the button does nothing.
    await expect(async () => {
      await rolling.click({ timeout: 1000 });
      await expect(rolling).toHaveAttribute('aria-pressed', 'true', { timeout: 1000 });
    }).toPass();
    const builder = page.getByRole('region', { name: 'Bassline builder' });
    await expect(builder.getByText('Rolling 16ths', { exact: true })).toBeVisible();
    await expect(builder.getByRole('img', { name: /^Bass, bar 1: 1\.1\.2 root/ })).toBeVisible();
  });

  test('each view opens from its tab', async ({ page }) => {
    await page.goto('/bass');
    const tabs = page.getByRole('navigation', { name: 'Bass views' });
    const views = [
      ['Notes', /view=notes$/, 'Your bass notes'],
      ['Kick and bass', /view=kick-and-bass$/, 'Kick and bass take turns'],
      ['Sounds', /view=sounds$/, 'Build a sub and mid layer in Live'],
      ['Mix', /view=mix$/, 'Bass mix checklist'],
    ] as const;
    for (const [tab, url, panel] of views) {
      await tabs.getByRole('link', { name: tab, exact: true }).click();
      await expect(page).toHaveURL(url);
      await expect(page.getByRole('region', { name: panel })).toBeVisible();
    }
    await expect(page.getByRole('region', { name: 'Bassline builder' })).toHaveCount(0);
  });

  test('Notes spells the bass notes in your key', async ({ page }) => {
    await page.goto('/bass?view=notes');
    // Wait until the page has switched to the view in the address.
    await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
    await expect(page.getByRole('img', { name: /^Bass notes: root A, fifth E/ })).toBeVisible();
  });

  test('Kick and bass and Mix play the bassline with the duck', async ({ page }) => {
    for (const view of ['kick-and-bass', 'mix']) {
      await page.goto(`/bass?view=${view}`);
      // Wait until the page has switched to the view in the address.
      await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
      const main = page.locator('main');
      await expect(main.getByRole('button', { name: 'Play bassline' })).toBeVisible();
      await expect(main.getByRole('button', { name: 'Duck under kick' })).toHaveAttribute(
        'aria-pressed',
        /true|false/,
      );
      await expect(main.getByRole('img', { name: /^Kick, bar 1:/ })).toBeVisible();
    }
  });

  test('Sounds picks a bass sound', async ({ page }) => {
    await page.goto('/bass?view=sounds');
    // Wait until the page has switched to the view in the address.
    await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
    const sounds = page.getByRole('radiogroup', { name: 'Bass sound' });
    const sub = sounds.getByRole('radio', { name: 'Sub', exact: true });
    await expect(async () => {
      await sub.click({ timeout: 1000 });
      await expect(sub).toHaveAttribute('aria-checked', 'true', { timeout: 1000 });
    }).toPass();
    await expect(page.getByText(/^A pure sine\./)).toBeVisible();
  });
});
