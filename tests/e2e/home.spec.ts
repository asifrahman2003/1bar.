/**
 * @file tests/e2e/home.spec.ts
 * @author Asifur Rahman
 * @description End-to-end tests for the landing page: its headings, the hero's links and numbers,
 * the exploded synth (it comes apart, goes back together on scroll, and its keys play), the stages
 * strip, the tool groups with the search row, the questions that slide open, and phone sizes.
 */

import { expect, test } from '@playwright/test';

test.describe('landing page', () => {
  test('has one h1 and its section headings in order', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle('1bar. | Music production for Ableton Live');
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('h1')).toHaveText(/^Everything you need\s*to finish a track\.$/);
    await expect(page.getByRole('main').getByRole('heading', { level: 2 })).toHaveText([
      'From one bar to a finished track',
      'Every tool, one screen each',
      'See it work',
      'Made to sit next to Live',
      'Questions',
      'Start with one bar.',
    ]);
  });

  test('the hero opens the studio and the drums, and counts what the site holds', async ({
    page,
  }) => {
    await page.goto('/');
    const main = page.getByRole('main');
    await expect(main.getByRole('link', { name: 'Open the studio' }).first()).toHaveAttribute(
      'href',
      '/chords',
    );
    await expect(main.getByRole('link', { name: 'Play a beat' })).toHaveAttribute('href', '/drums');
    const stats = page.getByRole('list', { name: 'Onebar in numbers' }).getByRole('listitem');
    await expect(stats).toHaveCount(6);
    await expect(stats.first()).toHaveText('13 tools');
    for (const [i, word] of [
      [1, 'scales'],
      [2, 'drum styles'],
      [3, 'notes'],
      [4, 'device guides'],
    ] as const) {
      await expect(stats.nth(i)).toHaveText(new RegExp(`^\\d+ ${word}$`));
    }
    await expect(stats.last()).toHaveText('Runs in the browser');
  });

  test('the synth comes apart, goes back together as you scroll, and its keys play', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    const keys = page.getByRole('group', { name: /^Synth keys/ }).getByRole('button');
    await expect(keys).toHaveCount(37);
    // It eases apart after load, then scroll drives it.
    const stage = page.locator('[data-phase]').first();
    await expect(stage).toHaveAttribute('data-phase', 'scroll', { timeout: 5000 });
    // A key lights while pressed (from the keyboard: pointer clicks on 3D transforms are flaky).
    const c3 = page.getByRole('button', { name: 'Play C3' });
    // Lit for a moment after each press; retried, since a press before hydration does nothing.
    // The class is a CSS-module name ending in "_on" (or "__on" in development).
    await expect(async () => {
      await c3.focus();
      await page.keyboard.press('Enter');
      await expect(c3).toHaveClass(/(^|[\s_])on($|\s)/, { timeout: 300 });
    }).toPass();
  });

  test('each stage of a track links to its tool', async ({ page }) => {
    await page.goto('/');
    const stages = page.locator('#process').getByRole('listitem');
    await expect(stages).toHaveCount(9);
    await expect(page.getByRole('link', { name: '1 Idea: Reference' })).toHaveAttribute(
      'href',
      '/reference',
    );
    await expect(page.getByRole('link', { name: '2 Drums: Drums' })).toHaveAttribute(
      'href',
      '/drums',
    );
    await expect(page.getByRole('link', { name: '9 Finish: Master' })).toHaveAttribute(
      'href',
      '/master',
    );
  });

  test('every tool is listed once, in its group', async ({ page }) => {
    await page.goto('/');
    const groups = page.getByRole('main').getByRole('heading', { level: 3 });
    await expect(groups.first()).toHaveText('Write');
    for (const [group, tools] of [
      ['Write', ['/chords', '/drums', '/bass', '/synths', '/play']],
      ['Build', ['/arrange', '/sampling']],
      ['Finish', ['/mix', '/master', '/reference']],
      ['Keep', ['/devices', '/library', '/notes']],
    ] as const) {
      const links = page.getByRole('region', { name: group, exact: true }).getByRole('link');
      await expect(links).toHaveCount(tools.length);
      for (const [i, href] of tools.entries()) {
        await expect(links.nth(i)).toHaveAttribute('href', href);
      }
    }
  });

  test('the Keep group has a search row that opens search', async ({ page }) => {
    await page.goto('/');
    const keep = page.getByRole('region', { name: 'Keep', exact: true });
    await keep.getByRole('button', { name: /Search/ }).click();
    await expect(page.getByRole('combobox', { name: 'Search the site' })).toBeVisible();
  });

  test('the two tool columns end on the same line', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    const bottoms = await page.evaluate(() =>
      ['Build', 'Keep'].map((name) => {
        const h = [...document.querySelectorAll('main h3')].find((x) => x.textContent === name);
        return Math.round(h!.closest('section')!.getBoundingClientRect().bottom);
      }),
    );
    expect(bottoms[0]).toBe(bottoms[1]);
  });

  test('a question slides open and closed', async ({ page }) => {
    await page.goto('/');
    const faq = page.getByRole('region', { name: 'Questions' });
    const q = faq.getByRole('button', { name: 'Do I need Live Suite?' });
    const panel = page.locator(`#${await q.getAttribute('aria-controls')}`);
    await expect(async () => {
      if ((await q.getAttribute('aria-expanded')) !== 'true') await q.click();
      await expect(q).toHaveAttribute('aria-expanded', 'true', { timeout: 1000 });
    }).toPass();
    await expect(panel).toBeVisible();
    await expect.poll(async () => (await panel.boundingBox())?.height ?? 0).toBeGreaterThan(20);
    await q.click();
    await expect(q).toHaveAttribute('aria-expanded', 'false');
    await expect.poll(async () => (await panel.boundingBox())?.height ?? 0).toBeLessThan(1);
  });

  test('fits a phone, with 44px buttons', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto('/');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
    const short = await page
      .getByRole('main')
      .locator('button, a.rounded')
      .evaluateAll((els) =>
        els
          // The synth's keybed is a toy keyboard drawn to scale, not a row of controls.
          .filter((el) => !el.closest('[aria-label^="Synth keys"]'))
          .filter((el) => el.getBoundingClientRect().height < 43.5)
          .map((el) => `${el.tagName} ${el.textContent?.trim().slice(0, 30)}`),
      );
    expect(short).toEqual([]);
  });
});
