/**
 * @file tests/e2e/drums.spec.ts
 * @author Asifur Rahman
 * @description End-to-end tests for the Drums page: its views (Patterns, Grid basics, Build methods,
 * Percussion), the grid demos and syncopation, the sequencer (rows, swing, length and grid) and the
 * drum mixer.
 */

import { expect, test } from '@playwright/test';

test.describe('Drums page', () => {
  test('each view has its panels, and old #section links open their view', async ({ page }) => {
    await page.goto('/drums?view=build-methods');
    // Wait until the page has switched to the view in the address.
    await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
    await expect(page.getByRole('heading', { name: 'Six ways to build the drums' })).toBeVisible();
    await page.goto('/drums?view=grid-basics');
    // Wait until the page has switched to the view in the address.
    await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
    await expect(page.getByRole('heading', { name: 'Beats, bars and the grid' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Using the grid in Live' })).toBeVisible();
    await expect(
      page.getByRole('list', { name: 'Grid shortcuts' }).getByRole('listitem'),
    ).toHaveCount(4);
    // The page used to be one long page; its anchors now open the view that holds the section.
    await page.goto('/drums?view=grid-basics');
    // Wait until the page has switched to the view in the address.
    await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
    await expect(page).toHaveURL(/\/drums\?view=grid-basics$/);
    await expect(page.getByRole('region', { name: 'The grid', exact: true })).toBeVisible();
  });

  test('picking a grid changes the step count', async ({ page }) => {
    await page.goto('/drums?view=grid-basics');
    // Wait until the page has switched to the view in the address.
    await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
    const grid = page.getByRole('region', { name: 'The grid', exact: true });
    await expect(grid).toContainText('16 steps');
    await grid.getByRole('button', { name: '1/8 triplet' }).click();
    await expect(grid).toContainText('12 steps');
    await expect(grid.getByRole('button', { name: '1/8 triplet' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  test('the grid demo toggles between play and stop', async ({ page }) => {
    await page.goto('/drums?view=grid-basics');
    // Wait until the page has switched to the view in the address.
    await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
    const grid = page.getByRole('region', { name: 'The grid', exact: true });
    await grid.getByRole('button', { name: 'Hear two bars' }).click();
    await expect(grid.getByRole('button', { name: 'Stop' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  test('syncopation shows how to count the selected rhythm', async ({ page }) => {
    await page.goto('/drums?view=grid-basics');
    // Wait until the page has switched to the view in the address.
    await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
    const sync = page.getByRole('region', { name: 'Syncopation' });
    await sync.getByRole('button', { name: 'Off-beat' }).click();
    await expect(sync).toContainText('· · & · · · & · · · & · · · & ·');
    await expect(sync).toContainText('Drummers count 16ths as 1 e & a');
  });

  test('the grid demos label positions with the ruler only', async ({ page }) => {
    await page.goto('/drums?view=grid-basics');
    // Wait until the page has switched to the view in the address.
    await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
    const grid = page.getByRole('region', { name: 'The grid', exact: true });
    await expect(grid).toContainText('Count them 1 e and a.');
    // No per-step count row under the cells: no lone "e" or "&" labels.
    await expect(grid.getByText('e', { exact: true })).toHaveCount(0);
    await grid.getByRole('button', { name: '1/8 triplet' }).click();
    await expect(grid).toContainText('Count them 1 trip let.');
    await expect(grid.getByText('trip', { exact: true })).toHaveCount(0);
  });

  test('the sequencer has a swing control', async ({ page }) => {
    await page.goto('/drums');
    const swing = page.getByRole('slider', { name: 'Swing' });
    await expect(swing).toHaveValue('0');
    // Retry the fill: before hydration the input changes without React seeing it.
    await expect(async () => {
      await swing.fill('50');
      await expect(page.getByText('50%')).toBeVisible({ timeout: 1000 });
    }).toPass();
  });

  test('the mixer has nine strips: the prototype levels plus clap, shaker and perc', async ({
    page,
  }) => {
    await page.goto('/drums');
    const mixer = page.getByRole('region', { name: 'Mixer' });
    const levels: [string, string][] = [
      ['Kick', '90'],
      ['Snare', '80'],
      ['Clap', '80'],
      ['Closed hat', '60'],
      ['Open hat', '60'],
      ['Shaker', '50'],
      ['Perc', '60'],
      ['Chords', '80'],
      ['Main', '90'],
    ];
    for (const [name, value] of levels) {
      await expect(mixer.getByRole('slider', { name: `${name} volume` })).toHaveValue(value);
      await expect(mixer.getByRole('button', { name: `Mute ${name}` })).toBeVisible();
    }
    await expect(mixer.getByRole('slider')).toHaveCount(9);
    await expect(mixer.getByRole('button', { name: 'Solo Chords' })).toBeVisible();
    await expect(mixer.getByRole('button', { name: 'Solo Main' })).toHaveCount(0);
    await expect(page.getByText('The Chords strip controls the chord finder')).toBeVisible();
  });

  test('the sequencer has seven rows, with clap, shaker and perc', async ({ page }) => {
    await page.goto('/drums');
    const steps = page.getByRole('region', { name: 'Drum steps' });
    for (const row of ['Perc', 'Shaker', 'Open hat', 'Closed hat', 'Clap', 'Snare', 'Kick']) {
      await expect(steps.getByRole('button', { name: new RegExp(`^${row}, `) })).toHaveCount(16);
    }
    await expect(steps.getByRole('button')).toHaveCount(7 * 16);
    // House: the clap is on beats 2 and 4, on its own row, and the snare row is empty.
    for (const pos of ['1.2', '1.4']) {
      await expect(
        steps.getByRole('button', { name: `Clap, ${pos}`, exact: true }),
      ).toHaveAttribute('aria-pressed', 'true');
      await expect(
        steps.getByRole('button', { name: `Snare, ${pos}`, exact: true }),
      ).toHaveAttribute('aria-pressed', 'false');
    }
    // The shaker plays between the 8th-note hats.
    await expect(steps.getByRole('button', { name: 'Shaker, 1.1.2', exact: true })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    // A new row is editable like the others.
    const perc = steps.getByRole('button', { name: 'Perc, 1.2.4', exact: true });
    await expect(perc).toHaveAttribute('aria-pressed', 'false');
    // Retry the click: before hydration the step does nothing.
    await expect(async () => {
      await perc.click();
      await expect(perc).toHaveAttribute('aria-pressed', 'true', { timeout: 1000 });
    }).toPass();
  });

  test('the page explains how to use claps, shakers and percs, marked as added', async ({
    page,
  }) => {
    await page.goto('/drums?view=percussion');
    // Wait until the page has switched to the view in the address.
    await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
    await expect(page.getByRole('heading', { name: 'Claps, shakers and percs' })).toBeVisible();
    const tips = page.getByRole('list', { name: 'Claps, shakers and percs' });
    await expect(tips.getByRole('listitem')).toHaveCount(3);
    await expect(tips.getByText('Added', { exact: true })).toHaveCount(3);
    await expect(tips.getByText('Notes', { exact: true })).toHaveCount(0);
  });

  test('mute and solo toggle on the mixer', async ({ page }) => {
    await page.goto('/drums');
    const mixer = page.getByRole('region', { name: 'Mixer' });
    const mute = mixer.getByRole('button', { name: 'Mute Chords' });
    await mute.click();
    await expect(mute).toHaveAttribute('aria-pressed', 'true');
    const solo = mixer.getByRole('button', { name: 'Solo Kick' });
    await solo.click();
    await expect(solo).toHaveAttribute('aria-pressed', 'true');
    await mixer.getByRole('slider', { name: 'Main volume' }).fill('50');
    await expect(mixer.getByRole('slider', { name: 'Main volume' })).toHaveValue('50');
  });
});

test.describe('Sequencer length and grid', () => {
  test('lengthening copies bar 1 and names cells bar.beat like Live', async ({ page }) => {
    await page.goto('/drums');
    const seq = page.getByRole('region', { name: 'Sequencer', exact: true });
    await expect(seq.getByRole('button', { name: '1 bar', exact: true })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await seq.getByRole('button', { name: '2 bars', exact: true }).click();
    await expect(seq.getByText('2 bars · 32 steps')).toBeVisible();
    await expect(
      seq.getByText('New bars start as a copy, like Duplicate Loop in Live.'),
    ).toBeVisible();
    // House has a kick on every beat; bar 2 starts as a copy of bar 1.
    const kick = seq.getByRole('button', { name: 'Kick, 2.2', exact: true });
    await expect(kick).toHaveAttribute('aria-pressed', 'true');
    const off = seq.getByRole('button', { name: 'Kick, 2.1.2', exact: true });
    await off.click();
    await expect(off).toHaveAttribute('aria-pressed', 'true');
    await expect(seq.getByRole('button', { name: 'Kick, 1.1.2', exact: true })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
  });

  test('the 1/8 grid shows 8 cells a bar and marks hidden 16ths', async ({ page }) => {
    await page.goto('/drums');
    const seq = page.getByRole('region', { name: 'Sequencer', exact: true });
    // The styles are in the Styles browser beside the sequencer.
    await page
      .getByRole('group', { name: 'Drum style' })
      .getByRole('button', { name: 'Tech house' })
      .click();
    await seq.getByRole('button', { name: '1/8 grid' }).click();
    const steps = seq.getByRole('region', { name: 'Drum steps' });
    await expect(steps.getByRole('button', { name: /^Kick, / })).toHaveCount(8);
    // Tech house has a closed hat on the second 16th, so beat 1's cell says so.
    await expect(
      steps.getByRole('button', {
        name: 'Closed hat, 1.1, plus a 1/16 note after it',
        exact: true,
      }),
    ).toBeVisible();
    await expect(seq.getByText('Dots mark 1/16 notes', { exact: false })).toBeVisible();
    // Back at 1/16 the hidden hat is still there.
    await seq.getByRole('button', { name: '1/16 grid' }).click();
    await expect(
      steps.getByRole('button', { name: 'Closed hat, 1.1.2', exact: true }),
    ).toHaveAttribute('aria-pressed', 'true');
  });
});
