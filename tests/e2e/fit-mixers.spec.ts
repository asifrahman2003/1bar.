/**
 * @file tests/e2e/fit-mixers.spec.ts
 * @author Asifur Rahman
 * @description End-to-end tests that the Mix and Drums mixers stack their strips as rows on a phone
 * instead of scrolling sideways.
 */

import { expect, test, type Locator } from '@playwright/test';

/** No sideways scrolling inside the element. The +1 allows for sub-pixel rounding. */
const fits = (el: Locator) => el.evaluate((node) => node.scrollWidth <= node.clientWidth + 1);

for (const width of [375, 390]) {
  test.describe(`mixers fit a ${width}px phone`, () => {
    test.use({ viewport: { width, height: 812 } });

    test('the Mix page strips stack as rows', async ({ page }) => {
      await page.goto('/mix');
      const strips = page.getByRole('region', { name: 'Mixer strips' });
      await strips.scrollIntoViewIfNeeded();
      expect(await fits(strips)).toBe(true);
      await expect(strips.getByRole('slider', { name: 'Kick volume' })).toBeVisible();
      await expect(strips.getByRole('slider', { name: 'Kick send to reverb' })).toBeVisible();
      await expect(strips.getByRole('slider', { name: 'Main volume' })).toBeVisible();
      for (const name of [
        'Mute Kick',
        'Solo Kick',
        'Mute Main',
        'Show the device chain for Kick',
      ]) {
        const box = await strips.getByRole('button', { name, exact: true }).boundingBox();
        expect(box?.height, name).toBeGreaterThanOrEqual(44);
      }
    });

    test('the Drums mixer strips stack as rows', async ({ page }) => {
      await page.goto('/drums');
      const mixer = page.getByRole('region', { name: 'Mixer' });
      await mixer.scrollIntoViewIfNeeded();
      expect(await fits(mixer)).toBe(true);
      await expect(mixer.getByRole('slider', { name: 'Kick volume' })).toBeVisible();
      await expect(mixer.getByRole('slider', { name: 'Main volume' })).toBeVisible();
      for (const name of ['Mute Kick', 'Solo Kick', 'Mute Main']) {
        const box = await mixer.getByRole('button', { name, exact: true }).boundingBox();
        expect(box?.height, name).toBeGreaterThanOrEqual(44);
        expect(box?.width, name).toBeGreaterThanOrEqual(44);
      }
    });
  });
}
