/**
 * @file tests/e2e/chordtypes.spec.ts
 * @author Asifur Rahman
 * @description End-to-end tests for chord types on the Chords page: triads by default, add9 and
 * other types renaming the cards, fallbacks for unavailable types, playback after a switch, and
 * fitting small screens.
 */

import { expect, test, type Page } from '@playwright/test';

const grid = (page: Page) => page.getByRole('region', { name: /^The seven chords in / });
const typePicker = (page: Page) => grid(page).getByRole('radiogroup', { name: 'Chord type' });

/** Pick a chord type. Retry the first click: before hydration the button does nothing. */
async function pickType(page: Page, label: string) {
  const button = typePicker(page).getByRole('radio', { name: label, exact: true });
  await expect(async () => {
    await button.click({ timeout: 1000 });
    await expect(button).toHaveAttribute('aria-checked', 'true', { timeout: 1000 });
  }).toPass();
}

test.describe('chord types', () => {
  test('opens on triads, with the House stack on', async ({ page }) => {
    await page.goto('/chords');
    await expect(
      typePicker(page).getByRole('radio', { name: 'Triad', exact: true }),
    ).toHaveAttribute('aria-checked', 'true');
    await expect(
      grid(page).getByRole('button', { name: 'House stack: octave on top' }),
    ).toHaveAttribute('aria-pressed', 'true');
    await expect(grid(page).getByRole('button', { name: /^♭VI\s*F\s/ })).toBeVisible();
  });

  test('add9 renames the cards and explains itself', async ({ page }) => {
    await page.goto('/chords');
    await pickType(page, 'add9');
    await expect(grid(page).getByText('Fadd9', { exact: true })).toBeVisible();
    // The card, and the selected chord's big label, both show it.
    await expect(grid(page).getByRole('button', { name: /^i Am\(add9\) A C E B/ })).toBeVisible();
    await expect(
      grid(page).getByText('add9: the triad plus the 9th. Open and airy, without a 7th.', {
        exact: false,
      }),
    ).toBeVisible();
  });

  test('an unavailable type falls back on the right card and says why', async ({ page }) => {
    await page.goto('/chords');
    await pickType(page, 'sus4');
    // A minor: Fsus4 would put B a tritone above F, so card 6 stays F.
    await expect(grid(page).getByTestId('chord-fallback-6')).toHaveText(
      'No sus4: B is a tritone above F, too tense.',
    );
    await expect(grid(page).getByText('Esus4', { exact: true })).toBeVisible();
    await pickType(page, 'add9');
    // Em(add9) would put F a half step above E.
    await expect(grid(page).getByTestId('chord-fallback-5')).toHaveText(
      'No add9: F is a half step above E, too harsh.',
    );
    await expect(grid(page).getByTestId('chord-fallback-6')).toHaveCount(0);
  });

  test('the selected chord lights its notes in Scale or chord?', async ({ page }) => {
    await page.goto('/chords');
    await pickType(page, 'add9');
    await grid(page)
      .getByRole('button', { name: /^♭VI\s*Fadd9/ })
      .click();
    // "Scale or chord?" sits beside the cards, in the Finder's guide column.
    await expect(page.getByText('Start on F: F A C, plus G. That is Fadd9.')).toBeVisible();
    await expect(
      page.getByRole('img', { name: /Piano keyboard.*with F A C F G highlighted/ }),
    ).toBeVisible();
  });

  test('the loop plays after switching type', async ({ page }) => {
    await page.goto('/chords');
    await pickType(page, '9th');
    // A client-side link to the Builder view keeps the chord type.
    await page
      .getByRole('navigation', { name: 'Chords views' })
      .getByRole('link', { name: 'Builder', exact: true })
      .click();
    const lb = page.getByRole('region', { name: 'Loop builder' });
    await expect(lb.getByText('Am9', { exact: true }).first()).toBeVisible();
    const play = lb.getByRole('button', { name: 'Play loop' });
    await play.click();
    const stop = lb.getByRole('button', { name: 'Stop', exact: true });
    await expect(stop).toHaveAttribute('aria-pressed', 'true');
    await stop.click();
    await expect(lb.getByRole('button', { name: 'Play loop' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
  });

  for (const width of [375, 390]) {
    test(`fits a ${width}px screen with every type`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/chords');
      for (const label of ['Triad', '7th', 'add9', 'sus2', 'sus4', '9th']) {
        await pickType(page, label);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth,
        );
        expect(overflow).toBeLessThanOrEqual(0);
      }
    });
  }
});
