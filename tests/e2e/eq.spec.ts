/**
 * @file tests/e2e/eq.spec.ts
 * @author Asifur Rahman
 * @description End-to-end tests for the EQ displays you can switch bands in, in the "EQ in depth"
 * note: the eight-band display (switches, the summed curve, picking a band, the keyboard) and the
 * worked settings behind their part picker, at phone, tablet and desktop widths.
 */

import { expect, test, type Page } from '@playwright/test';

async function openNote(page: Page) {
  await page.goto('/notes/eq-in-depth');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('EQ in depth');
}

const display = (page: Page) =>
  page.locator('#note').getByRole('region', { name: 'Reading an EQ display' });
const examples = (page: Page) =>
  page.locator('#note').getByRole('region', { name: 'Worked examples' });

test.describe('EQ in depth: the eight-band display', () => {
  test('shows all eight bands, two of them switched off', async ({ page }) => {
    await openNote(page);
    const switches = display(page)
      .getByRole('group', { name: 'Band switches' })
      .getByRole('button');
    await expect(switches).toHaveCount(8);
    await expect(display(page).locator('button[aria-pressed="true"]')).toHaveCount(6);
    await expect(switches.nth(1)).toHaveAttribute('aria-pressed', 'false');
    await expect(switches.nth(7)).toHaveAttribute('aria-pressed', 'false');
    await expect(switches.nth(0)).toHaveAccessibleName('Band 1: Low cut 12 at 80 Hz');
    await expect(
      display(page).getByRole('img', { name: /Eight numbered dots.*6 of them are switched on/ }),
    ).toBeVisible();
    // The lettered marks on the drawing are explained under it.
    for (const lead of ['Across is frequency,', 'Up is gain.', 'Each dot is one band.']) {
      await expect(display(page).getByText(lead, { exact: true })).toBeVisible();
    }
  });

  test('switching a band off changes the summed curve and says so', async ({ page }) => {
    await openNote(page);
    const figure = display(page);
    const image = figure.getByRole('img', { name: /A parametric EQ display/ });
    // Band 6, the narrow cut, is picked at first: the readout compares it with the whole curve.
    await expect(figure.getByRole('status')).toContainText('BAND 6');
    await expect(figure.getByRole('status')).toContainText(
      'this band −6 dB, the whole curve −2.8 dB',
    );
    await expect(image).toHaveAccessibleName(/the summed curve reads minus 2\.8 dB\.$/);
    const sum = figure.locator('svg path[stroke-width="2.5"]');
    const before = await sum.getAttribute('d');

    // Retry until the page is hydrated: before that, a click does nothing.
    const band5 = figure.getByRole('button', { name: /^Band 5:/ });
    await expect(async () => {
      if ((await band5.getAttribute('aria-pressed')) === 'true') await band5.click();
      await expect(band5).toHaveAttribute('aria-pressed', 'false', { timeout: 1000 });
    }).toPass();
    // Without the wide boost around it, the curve at 3.2 kHz is band 6's own cut.
    await expect(image).toHaveAccessibleName(/the summed curve reads minus 6 dB\.$/);
    await expect(image).toHaveAccessibleName(/Band 5: bell, at 2\.2 kilohertz.*switched off/);
    expect(await sum.getAttribute('d')).not.toBe(before);
    await expect(figure.getByRole('status')).toContainText('BAND 5');
    await expect(figure.getByRole('status')).toContainText('Off, so it adds nothing');
    await expect(figure.locator('[data-picked="true"]')).toHaveAttribute('data-band', '5');

    await band5.click();
    await expect(band5).toHaveAttribute('aria-pressed', 'true');
    await expect(image).toHaveAccessibleName(/the summed curve reads minus 2\.8 dB\.$/);
    expect(await sum.getAttribute('d')).toBe(before);
  });

  test('works from the keyboard: focus picks a band, Space switches it', async ({ page }) => {
    await openNote(page);
    const figure = display(page);
    const band2 = figure.getByRole('button', { name: /^Band 2:/ });
    await expect(async () => {
      await band2.focus();
      await expect(figure.locator('[data-picked="true"]')).toHaveAttribute('data-band', '2', {
        timeout: 1000,
      });
    }).toPass();
    await expect(figure.getByRole('status')).toContainText('BAND 2 · Low shelf · 160 Hz');
    await page.keyboard.press('Space');
    await expect(band2).toHaveAttribute('aria-pressed', 'true');
    await expect(figure.getByRole('status')).toContainText('At 160 Hz: this band');
    await page.keyboard.press('Tab');
    await expect(figure.getByRole('button', { name: /^Band 3:/ })).toBeFocused();
    await expect(figure.locator('[data-picked="true"]')).toHaveAttribute('data-band', '3');
  });

  test('tapping a row of the table picks that band', async ({ page }) => {
    await openNote(page);
    const figure = display(page);
    await expect(async () => {
      await figure.locator('[data-band="7"]').click();
      await expect(figure.getByRole('status')).toContainText('BAND 7 · High shelf', {
        timeout: 1000,
      });
    }).toPass();
    // Picking a band does not switch it.
    await expect(figure.getByRole('button', { name: /^Band 7:/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });
});

test.describe('EQ in depth: the worked examples', () => {
  const PARTS: [name: string, bands: number, label: RegExp][] = [
    ['Kick', 4, /EQ settings for the kick.*Band 3: bell, at 300 hertz, minus 4 dB, Q 1\.4/],
    ['Bass', 4, /EQ settings for the bass.*Band 4: high shelf, at 6 kilohertz, minus 4 dB/],
    ['Vocal', 5, /EQ settings for the vocal.*Band 3: bell, at 2\.8 kilohertz, minus 4 dB, Q 6/],
    ['Hats', 3, /EQ settings for the hats.*Band 1: low cut, 48 dB per octave, at 500 hertz/],
    ['Pad', 4, /EQ settings for the pad.*Band 4: high cut, 12 dB per octave, at 10 kilohertz/],
    ['Main track', 3, /EQ settings for the main track.*Band 3: high shelf, at 10 kilohertz/],
  ];

  test('each part has its own display, bands and reasons', async ({ page }) => {
    await openNote(page);
    const figure = examples(page);
    const picker = figure.getByRole('group', { name: 'Part' });
    await expect(picker.getByRole('button')).toHaveCount(PARTS.length);
    for (const [name, bands, label] of PARTS) {
      const button = picker.getByRole('button', { name, exact: true });
      await expect(async () => {
        await button.click();
        await expect(button).toHaveAttribute('aria-pressed', 'true', { timeout: 1000 });
      }).toPass();
      await expect(figure.getByRole('img', { name: label })).toBeVisible();
      const switches = figure.getByRole('group', { name: 'Band switches' }).getByRole('button');
      await expect(switches).toHaveCount(bands);
      // Every part starts with all its bands on and the first one picked.
      await expect(figure.locator('button[aria-pressed="false"][aria-label^="Band"]')).toHaveCount(
        0,
      );
      await expect(figure.getByRole('status')).toContainText('BAND 1');
    }
  });

  test('a band says why it is there, and can be left off', async ({ page }) => {
    await openNote(page);
    const figure = examples(page);
    const vocal = figure
      .getByRole('group', { name: 'Part' })
      .getByRole('button', { name: 'Vocal' });
    await expect(async () => {
      await vocal.click();
      await expect(vocal).toHaveAttribute('aria-pressed', 'true', { timeout: 1000 });
    }).toPass();
    const ring = figure.getByRole('button', { name: 'Band 3: Bell at 2.8 kHz' });
    await ring.click();
    await expect(ring).toHaveAttribute('aria-pressed', 'false');
    const readout = figure.getByRole('status');
    await expect(readout).toContainText('If nothing rings, leave this band off.');
    await expect(readout.locator('mark')).toHaveText('Yours will be at a different frequency.');
    await expect(figure.getByRole('img', { name: /Band 3: bell.*switched off/ })).toBeVisible();
  });
});

test.describe('EQ in depth: the displays fit every width', () => {
  for (const width of [375, 768, 1440]) {
    test(`at ${width}px, before and after switching bands`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await openNote(page);
      const overflow = () =>
        page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(await overflow()).toBeLessThanOrEqual(0);

      // Every band on, then the longest part name and its bands.
      const figure = display(page);
      for (const n of [2, 8]) {
        const band = figure.getByRole('button', { name: new RegExp(`^Band ${n}:`) });
        await expect(async () => {
          if ((await band.getAttribute('aria-pressed')) === 'false') await band.click();
          await expect(band).toHaveAttribute('aria-pressed', 'true', { timeout: 1000 });
        }).toPass();
      }
      await examples(page).getByRole('button', { name: 'Main track' }).click();
      expect(await overflow()).toBeLessThanOrEqual(0);

      // Neither card is wider than the screen, and nothing inside one sticks out of it.
      for (const card of [figure, examples(page)]) {
        const fits = await card.evaluate(
          (el, max) =>
            el.getBoundingClientRect().right <= max + 0.5 && el.scrollWidth <= el.clientWidth,
          width,
        );
        expect(fits).toBe(true);
      }
      // The switches are big enough to tap on a phone.
      const box = await figure.getByRole('button', { name: /^Band 1:/ }).boundingBox();
      if (width < 821) expect(box!.height).toBeGreaterThanOrEqual(44);
    });
  }
});
