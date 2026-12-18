/**
 * @file tests/e2e/melody.spec.ts
 * @author Asifur Rahman
 * @description End-to-end tests for melody ideas in the melody sketch: grouping, writing notes over
 * the whole loop, keeping the rhythm, slots, taking the idea into a track, and fitting a
 * phone.
 */

import { expect, test, type Locator, type Page } from '@playwright/test';

const sketch = (page: Page) => page.getByRole('region', { name: 'Melody sketch', exact: true });
const notes = (mel: Locator) => mel.getByRole('region', { name: 'Melody notes' });

/** "A, 2.1.3" for every note in the grid, sorted. */
async function pressed(mel: Locator): Promise<string[]> {
  const names = await notes(mel)
    .getByRole('button', { pressed: true })
    .evaluateAll((els) => els.map((e) => e.getAttribute('aria-label') ?? ''));
  return names.sort();
}
/** Just the positions ("2.1.3"), sorted: the rhythm. */
const rhythm = (names: string[]) => names.map((n) => n.split(', ')[1]).sort();

/** Press an idea. Retry the first click: before hydration it does nothing. */
async function writeIdea(mel: Locator, name: string) {
  await expect(async () => {
    await mel.getByRole('button', { name, exact: true }).click({ timeout: 1000 });
    await expect(mel.getByRole('button', { name, exact: true })).toHaveAttribute(
      'aria-pressed',
      'true',
      { timeout: 1000 },
    );
  }).toPass();
}

test.describe('melody ideas', () => {
  test('are grouped by what they are for', async ({ page }) => {
    await page.goto('/chords?view=melody');
    // Wait until the page has switched to the view in the address.
    await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
    const mel = sketch(page);
    for (const [group, idea] of [
      ['Start simple', 'Chord tones'],
      ['Hooks for the drop', 'Piano-house riff'],
      ['Arps and movement', 'Trance 16ths'],
      ['Breakdown lines', 'Vocal-style line'],
      ['Answer what you have', 'Counter-melody'],
    ]) {
      await expect(
        mel.getByRole('group', { name: group }).getByRole('button', { name: idea }),
      ).toBeVisible();
    }
  });

  test('one idea writes notes over the whole 4-bar loop, chord by chord', async ({ page }) => {
    await page.goto('/chords?view=melody');
    // Wait until the page has switched to the view in the address.
    await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
    const mel = sketch(page);
    await expect(mel.getByRole('button', { name: /^Match the loop · 4 bars$/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await writeIdea(mel, 'Arpeggio');
    await expect(mel.getByText('4 bars ·', { exact: false })).toBeVisible();
    // Am F C G, one chord a bar: each bar's arpeggio starts on the lowest note of its chord.
    const grid = notes(mel);
    for (const name of ['A, 1.1', 'A, 2.1', 'C, 3.1', 'B, 4.1']) {
      await expect(grid.getByRole('button', { name, exact: true }).last()).toHaveAttribute(
        'aria-pressed',
        'true',
      );
    }
    await expect(mel.getByText('Arpeggio: the notes of each chord')).toBeVisible();
  });

  test('New notes, same rhythm keeps the rhythm; Another one writes the idea again', async ({
    page,
  }) => {
    await page.goto('/chords?view=melody');
    // Wait until the page has switched to the view in the address.
    await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
    const mel = sketch(page);
    await writeIdea(mel, 'Garage skip');
    const before = await pressed(mel);
    await mel.getByRole('button', { name: 'New notes, same rhythm' }).click();
    await expect.poll(async () => (await pressed(mel)).join()).not.toBe(before.join());
    expect(rhythm(await pressed(mel))).toEqual(rhythm(before));

    await mel.getByRole('button', { name: 'New rhythm, same notes' }).click();
    await expect
      .poll(async () => rhythm(await pressed(mel)).join())
      .not.toBe(rhythm(before).join());
    await mel.getByRole('button', { name: 'Another one' }).click();
    await expect(mel.getByRole('button', { name: 'Garage skip' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  test('slots keep ideas side by side and bring them back', async ({ page }) => {
    await page.goto('/chords?view=melody');
    // Wait until the page has switched to the view in the address.
    await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
    const mel = sketch(page);
    await expect(mel.getByRole('button', { name: 'Idea A, empty' })).toBeDisabled();
    await writeIdea(mel, 'Piano-house riff');
    const a = await pressed(mel);
    await mel.getByRole('button', { name: 'Keep as A' }).click();
    const loadA = mel.getByRole('button', { name: 'Load idea A' });
    await expect(loadA).toHaveAttribute('aria-pressed', 'true');

    await writeIdea(mel, 'Vocal-style line');
    await expect(loadA).toHaveAttribute('aria-pressed', 'false');
    const b = await pressed(mel);
    await mel.getByRole('button', { name: 'Keep as B' }).click();

    await loadA.click();
    await expect.poll(async () => (await pressed(mel)).join()).toBe(a.join());
    await expect(loadA).toHaveAttribute('aria-pressed', 'true');
    await expect(mel.getByRole('button', { name: 'Load idea B' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
    await expect(mel.getByRole('button', { name: 'Piano-house riff' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await mel.getByRole('button', { name: 'Load idea B' }).click();
    await expect.poll(async () => (await pressed(mel)).join()).toBe(b.join());
  });

  test('Take it into your track: export, sounds and where it goes', async ({ page }) => {
    await page.goto('/chords?view=melody');
    // Wait until the page has switched to the view in the address.
    await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
    // The steps into a track are the melody guide's In Live tab.
    const mel = page.getByRole('region', { name: 'Melody guide' });
    await expect(async () => {
      await mel.getByRole('radio', { name: 'In Live' }).click({ timeout: 1000 });
      await expect(mel.getByRole('heading', { name: 'Take it into your track' })).toBeVisible({
        timeout: 1000,
      });
    }).toPass();
    await expect(mel.getByRole('button', { name: 'Download melody .mid' })).toBeVisible();
    await expect(mel.getByText("Set the clip's scale to A Minor", { exact: false })).toBeVisible();
    // Suite-only instruments carry the SUITE tag, after the Live Standard route.
    await expect(mel.getByRole('listitem').filter({ hasText: 'Lead:' }).last()).toContainText(
      'Drift with a saw wave',
    );
    await expect(mel.getByRole('listitem').filter({ hasText: 'Lead:' }).last()).toContainText(
      'WavetableSUITE',
    );
    await expect(mel.getByRole('link', { name: 'Breakdown, build-up and drop' })).toHaveAttribute(
      'href',
      '/arrange?view=tension-and-drops',
    );
    await expect(mel.getByRole('link', { name: 'Call and response' })).toHaveAttribute(
      'href',
      '/arrange?view=call-and-response',
    );
  });
});

for (const width of [375, 390]) {
  test.describe(`melody sketch at ${width}px`, () => {
    test.use({ viewport: { width, height: 812 } });

    test('ideas are a grouped dropdown and nothing scrolls sideways', async ({ page }) => {
      await page.goto('/chords?view=melody');
      // Wait until the page has switched to the view in the address.
      await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
      const mel = sketch(page);
      const select = mel.getByRole('combobox', { name: 'Write a new idea' });
      await expect(select.locator('optgroup')).toHaveCount(5);
      // Retry the pick: before hydration the select changes without React seeing it.
      await expect(async () => {
        await select.selectOption({ label: 'Trance 16ths' });
        await expect(mel.getByText('Trance 16ths: the notes', { exact: false })).toBeVisible({
          timeout: 1000,
        });
      }).toPass();
      await mel.getByRole('button', { name: 'Keep as A' }).click();
      await mel.getByRole('button', { name: 'Keep as C' }).click();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
      const box = await mel.boundingBox();
      for (const name of ['Load idea A', 'Keep as C', 'New rhythm, same notes']) {
        const b = (await mel.getByRole('button', { name }).boundingBox())!;
        expect(b.x + b.width).toBeLessThanOrEqual(box!.x + box!.width);
      }
    });
  });
}
