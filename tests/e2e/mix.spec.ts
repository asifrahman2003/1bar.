/**
 * @file tests/e2e/mix.spec.ts
 * @author Asifur Rahman
 * @description End-to-end tests for the Mix page: its four views, the mixer strips and device
 * chains, "try this" moves, EQ suggestions, the plugin table and its narrow cards, safe external
 * links, and no overflow.
 */

import { expect, test } from '@playwright/test';

test.describe('Mix page', () => {
  test('each view opens on its own panels; the mixer view has every strip', async ({ page }) => {
    for (const [view, name] of [
      ['eq-by-track', 'EQ: Kick'],
      ['plugins', 'Plugins: what to use and when'],
      ['hardware', 'HiChord: the chord finder as a hardware box'],
    ] as const) {
      await page.goto(`/mix?view=${view}`);
      // Wait until the page has switched to the view in the address.
      await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
      await expect(page.getByRole('region', { name, exact: true })).toBeVisible();
    }

    await page.goto('/mix');
    const mixer = page.getByRole('region', { name: 'Mixer', exact: true });
    await expect(mixer).toContainText(/Demo loop · A minor · 124 BPM · Stopped/i);
    for (const name of ['Kick', 'Clap', 'Hats', 'Tops', 'Bass', 'Chords', 'Lead', 'Vocal']) {
      await expect(page.getByRole('slider', { name: `${name} volume` })).toBeAttached();
      await expect(page.getByRole('button', { name: `Solo ${name}` })).toBeAttached();
    }
    for (const name of ['A Reverb', 'B Delay', 'Main']) {
      await expect(page.getByRole('button', { name: `Mute ${name}` })).toBeAttached();
    }
  });

  test('the mixer view fits one screen at 1440×900', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/mix');
    const scroll = await page.evaluate(
      () => document.documentElement.scrollHeight - window.innerHeight,
    );
    expect(scroll).toBeLessThanOrEqual(0);
  });

  test('clicking a strip name shows its device chain', async ({ page }) => {
    await page.goto('/mix');
    const bass = page.getByRole('button', { name: 'Show the device chain for Bass' });
    await expect(bass).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByText('Ties the drums to the harmony.')).toBeVisible();

    await page.getByRole('button', { name: 'Show the device chain for Vocal' }).click();
    await expect(bass).toHaveAttribute('aria-pressed', 'false');
    const view = page.getByRole('region', { name: 'Vocal', exact: true });
    await expect(view).toContainText('The top line, harmonies and chops.');
    await expect(view).toContainText('1. Auto Shift');
  });

  test('a "try this" move sets the mixer and plays; reset puts it back', async ({ page }) => {
    await page.goto('/mix');
    const move = page.getByRole('button', { name: 'Take the kick out' });
    await move.click();
    await expect(move).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByRole('button', { name: 'Mute Kick' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await expect(page.getByText('Everything feels like it is floating.')).toBeVisible();
    await expect(page.getByRole('main').getByRole('button', { name: 'Stop' })).toBeVisible();

    await page.getByRole('button', { name: 'Reset' }).click();
    await expect(page.getByRole('button', { name: 'Mute Kick' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
    await expect(
      page.getByText('Pick one of these to hear a mixing move, or grab a fader yourself.'),
    ).toBeVisible();
    await page.getByRole('main').getByRole('button', { name: 'Stop' }).click();
    await expect(page.getByRole('button', { name: 'Play the demo loop' })).toBeVisible();
  });

  test('picking a track changes the EQ suggestions', async ({ page }) => {
    await page.goto('/mix?view=eq-by-track');
    // Wait until the page has switched to the view in the address.
    await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
    const eq = page.getByRole('region', { name: /^EQ: / });
    await expect(eq).toHaveAccessibleName('EQ: Kick');
    const tracks = page.getByRole('list', { name: 'EQ tracks' });
    await tracks.getByRole('button', { name: 'Vocal' }).click();
    await expect(tracks.getByRole('button', { name: 'Vocal' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await expect(page.getByRole('region', { name: 'EQ: Vocal' })).toContainText('3 to 5 kHz');
    await expect(page.getByRole('img', { name: /Suggested EQ curve for Vocal/ })).toBeAttached();
  });

  test('plugin filters hide a column and update the count', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/mix?view=plugins');
    // Wait until the page has switched to the view in the address.
    await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
    const table = page.getByRole('table', { name: /Plugins for each job/ });
    const picks = page.getByRole('group', { name: 'Show picks' });
    const jobs = page.getByRole('list', { name: 'Show jobs' });
    const count = page
      .getByRole('region', { name: 'Plugins: what to use and when' })
      .getByText(/^\d+ jobs?$/);
    const all = await count.textContent();
    expect(Number(all?.split(' ')[0])).toBeGreaterThanOrEqual(16);

    await expect(table.getByRole('columnheader', { name: 'Paid, worth it later' })).toBeVisible();
    await picks.getByRole('button', { name: 'Free only' }).click();
    await expect(picks.getByRole('button', { name: 'Free only' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await expect(table.getByRole('columnheader', { name: 'Paid, worth it later' })).toHaveCount(0);
    await expect(table.getByRole('columnheader', { name: 'Free to try' })).toBeVisible();

    await picks.getByRole('button', { name: 'Paid only' }).click();
    await expect(table.getByRole('columnheader', { name: 'Free to try' })).toHaveCount(0);
    await expect(table.getByRole('link', { name: /Pro-Q 4/ }).first()).toBeVisible();

    await jobs.getByRole('button', { name: 'Vocals', exact: true }).click();
    await expect(count).toHaveText('2 jobs');
    await expect(table.getByRole('rowheader', { name: 'Pitch correction' })).toBeVisible();
    await expect(table.getByRole('rowheader', { name: 'EQ' })).toHaveCount(0);
    await jobs.getByRole('button', { name: 'All jobs' }).click();
    await expect(count).toHaveText(all ?? '');
  });

  test('plugin cards replace the table on small screens and follow the filter', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto('/mix?view=plugins');
    // Wait until the page has switched to the view in the address.
    await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
    await expect(page.getByRole('table', { name: /Plugins for each job/ })).toBeHidden();
    const synth = page.getByRole('heading', { level: 4, name: 'Synth', exact: true });
    await expect(synth).toBeVisible();
    const card = page.getByRole('listitem').filter({ has: synth });
    await expect(card.getByText('Paid, worth it later')).toBeVisible();
    await page
      .getByRole('group', { name: 'Show picks' })
      .getByRole('button', { name: 'Free only' })
      .click();
    await expect(card.getByText('Paid, worth it later')).toBeHidden();
    await expect(card.getByRole('link', { name: /Surge XT/ })).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test('plugin links open the maker page safely in a new tab', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/mix?view=plugins');
    // Wait until the page has switched to the view in the address.
    await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
    const links = page
      .getByRole('table', { name: /Plugins for each job/ })
      .locator('a[href^="http"]');
    await expect.poll(() => links.count()).toBeGreaterThan(30);
    for (const link of await links.all()) {
      await expect(link).toHaveAttribute('target', '_blank');
      await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
      await expect(link).toHaveAttribute('href', /^https:\/\//);
      await expect(link).toContainText('(opens in a new tab)');
    }
    // Suite-only devices carry the SUITE tag.
    const reverb = page
      .getByRole('row')
      .filter({ has: page.getByRole('rowheader', { name: 'Reverb' }) });
    await expect(reverb).toContainText('Hybrid ReverbSUITE');
  });

  for (const width of [375, 768, 1440]) {
    test(`the plugin guide does not overflow at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/mix?view=plugins');
      // Wait until the page has switched to the view in the address.
      await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
      const box = await page
        .getByRole('region', { name: 'Plugins: what to use and when' })
        .evaluate((el) => el.scrollWidth - el.clientWidth);
      expect(box).toBeLessThanOrEqual(0);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }

  test('the Live 12 Standard setup comes before the plugin table', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/mix?view=plugins');
    // Wait until the page has switched to the view in the address.
    await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
    const stock = page.getByRole('table', { name: /Stock instruments and effects/ });
    await expect(stock).toBeVisible();
    await expect(stock.getByRole('rowheader')).toHaveCount(11);
    await expect(stock.getByRole('row', { name: /Chords/ })).toContainText('Drift');
    await expect(stock.getByRole('row', { name: /^EQ/ })).toContainText('EQ Eight');
    await expect(stock).toContainText('909 Core Kit');
    await expect(stock).not.toContainText('SUITE');
    await expect(
      page.getByRole('region', { name: 'A whole track with Live 12 Standard only' }),
    ).toContainText('No paid plugins.');

    const plugins = page.getByRole('table', { name: /Plugins for each job/ });
    const [stockY, pluginsY] = await Promise.all([
      stock.evaluate((el) => el.getBoundingClientRect().top),
      plugins.evaluate((el) => el.getBoundingClientRect().top),
    ]);
    expect(stockY).toBeLessThan(pluginsY);

    await page.setViewportSize({ width: 375, height: 800 });
    await expect(stock).toBeHidden();
    const cards = page.getByRole('list', { name: /Stock instruments and effects/ });
    await expect(cards.getByRole('listitem')).toHaveCount(11);
    await expect(cards.getByRole('listitem').filter({ hasText: 'Bassline' })).toContainText(
      'Drift',
    );
  });
});
