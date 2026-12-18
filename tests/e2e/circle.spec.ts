/**
 * @file tests/e2e/circle.spec.ts
 * @author Asifur Rahman
 * @description End-to-end tests for the circle of thirds on the Chords page: the opening chord,
 * building a chord from a note, 7ths up to 13ths, the sus switch, swapping for a neighbour,
 * following the key and scale, notes held on a MIDI instrument, and fitting phone, tablet and
 * desktop widths.
 */

import { expect, test, type Locator, type Page } from '@playwright/test';

const section = (page: Page) => page.locator('#circle');
const drawing = (page: Page) => section(page).getByRole('img', { name: /^Circle of thirds for/ });
/** A note on the circle. Its label starts with the note name: "E. Build Em (v) from here." */
const note = (page: Page, name: string) =>
  section(page).getByRole('button', { name: new RegExp(`^${name}[.,]`) });
const size = (page: Page, label: string) =>
  section(page)
    .getByRole('radiogroup', { name: 'Chord size' })
    .getByRole('radio', { name: label, exact: true });

const swap = (page: Page, label: string) =>
  section(page)
    .getByRole('radiogroup', { name: 'Swap the 3rd' })
    .getByRole('radio', { name: label, exact: true });

/** Click until the button is pressed: before hydration a click does nothing. */
async function press(button: Locator) {
  await expect(async () => {
    await button.click({ timeout: 1000 });
    await expect(button).toHaveAttribute('aria-pressed', 'true', { timeout: 1000 });
  }).toPass();
}

/** Pick a chord size, a radio in a Segmented control. Retried like `press`. */
async function pickSize(page: Page, label: string) {
  await check(size(page, label));
}

/** Check a radio, retried like `press`. */
async function check(radio: Locator) {
  await expect(async () => {
    await radio.click({ timeout: 1000 });
    await expect(radio).toHaveAttribute('aria-checked', 'true', { timeout: 1000 });
  }).toPass();
}

test.describe('circle of thirds', () => {
  test('opens on the key chord, with the notes a third apart', async ({ page }) => {
    await page.goto('/chords?view=circle');
    // Wait until the page has switched to the view in the address.
    await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
    await expect(
      page.getByRole('heading', { name: 'The circle of thirds in A Minor' }),
    ).toBeVisible();
    await expect(drawing(page)).toHaveAccessibleName(
      'Circle of thirds for A Minor. Clockwise, each a third above the last: A C E G B D F. ' +
        'A, C and E are joined: Am, i. One step back is F, one step on is C.',
    );
    await expect(note(page, 'A')).toHaveAttribute('aria-pressed', 'true');
    await expect(note(page, 'A')).toHaveAccessibleName('A, root of Am. Build Am (i) from here.');
    await expect(note(page, 'C')).toHaveAccessibleName('C, 3rd of Am. Build C (♭III) from here.');
    await expect(note(page, 'G')).toHaveAccessibleName('G. Build G (♭VII) from here.');
    await expect(
      section(page).getByRole('button', { name: /[.] Build .* from here[.]/ }),
    ).toHaveCount(7);
    await expect(section(page).getByText('A2 C3 E3', { exact: true })).toBeVisible();
    await expect(section(page).getByRole('button', { name: 'Play Am', exact: true })).toBeVisible();
    await expect(section(page).getByRole('listitem')).toHaveCount(4);
  });

  test('tapping a note builds the chord that starts there', async ({ page }) => {
    await page.goto('/chords?view=circle');
    // Wait until the page has switched to the view in the address.
    await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
    await press(note(page, 'E'));
    await expect(note(page, 'A')).toHaveAttribute('aria-pressed', 'false');
    await expect(drawing(page)).toHaveAccessibleName(/E, G and B are joined: Em, v\./);
    await expect(note(page, 'B')).toHaveAccessibleName('B, 5th of Em. Build Bdim (ii°) from here.');
    await expect(section(page).getByText('E2 G2 B2', { exact: true })).toBeVisible();
    await expect(section(page).getByRole('button', { name: 'Play Em', exact: true })).toBeVisible();
    // The chord finder keeps its own selection.
    await page
      .getByRole('navigation', { name: 'Chords views' })
      .getByRole('link', { name: 'Finder', exact: true })
      .click();
    await expect(page.getByRole('button', { name: 'Play chord' })).toBeVisible();
    await expect(
      page
        .getByRole('region', { name: /^The seven chords in / })
        .getByRole('button', { name: /^i\s*Am/ }),
    ).toHaveAttribute('aria-pressed', 'true');
  });

  test('7th and 9th take the next notes round, and a 9th that does not fit stays a 7th', async ({
    page,
  }) => {
    await page.goto('/chords?view=circle');
    // Wait until the page has switched to the view in the address.
    await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
    await pickSize(page, '7th');
    await expect(drawing(page)).toHaveAccessibleName(/A, C, E and G are joined: Am7, i\./);
    await expect(note(page, 'G')).toHaveAccessibleName('G, 7th of Am7. Build G7 (♭VII) from here.');
    await pickSize(page, '9th');
    await expect(drawing(page)).toHaveAccessibleName(/A, C, E, G and B are joined: Am9, i\./);
    await expect(section(page).getByText('A2 C3 E3 G3 B3', { exact: true })).toBeVisible();
    // Em9 would put F a half step above E.
    await press(note(page, 'E'));
    await expect(drawing(page)).toHaveAccessibleName(/E, G, B and D are joined: Em7, v\./);
    await expect(
      section(page).getByText('No 9th: F is a half step above E, too harsh. It stays a 7th chord.'),
    ).toBeVisible();
  });

  test('11th and 13th take the rest of the circle', async ({ page }) => {
    await page.goto('/chords?view=circle');
    // Wait until the page has switched to the view in the address.
    await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
    await expect(
      section(page).getByRole('radiogroup', { name: 'Chord size' }).getByRole('radio'),
    ).toHaveText(['Triad', '7th', '9th', '11th', '13th']);
    await press(note(page, 'C'));
    await pickSize(page, '11th');
    await expect(drawing(page)).toHaveAccessibleName(
      /C, E, G, B, D and F are joined: Cmaj11, ♭III\./,
    );
    await expect(
      section(page).getByText('Often played without the 3rd: the 3rd and 11th clash.'),
    ).toBeVisible();
    await pickSize(page, '13th');
    await expect(note(page, 'A')).toHaveAccessibleName(
      'A, 13th of Cmaj13. Build Am11 (i) from here.',
    );
    await expect(section(page).getByText('C2 E2 G2 B2 D3 F3 A3', { exact: true })).toBeVisible();
    // A 13th chord keeps its 3rd and drops the 11th instead.
    await expect(
      section(page).getByText('Often played without the 11th: the 3rd and 11th clash.'),
    ).toBeVisible();
  });

  test('the sus switch swaps the 3rd, and is off where it would clash', async ({ page }) => {
    await page.goto('/chords?view=circle');
    // Wait until the page has switched to the view in the address.
    await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
    await page.getByRole('combobox', { name: 'Key' }).selectOption({ label: 'C' });
    await page.getByRole('combobox', { name: 'Scale' }).selectOption({ label: 'Major' });
    await expect(note(page, 'C')).toHaveAttribute('aria-pressed', 'true');
    await expect(swap(page, '3rd')).toHaveAttribute('aria-checked', 'true');

    await check(swap(page, 'sus4'));
    await expect(drawing(page)).toHaveAccessibleName(
      /C, F and G are joined: Csus4, I\. F, the 4th, takes the place of the 3rd, E\./,
    );
    await expect(note(page, 'F')).toHaveAccessibleName('F, 4th of Csus4. Build F (IV) from here.');
    await expect(note(page, 'E')).toHaveAccessibleName(
      'E, the 3rd Csus4 leaves out. Build Esus4 (iii) from here.',
    );
    await expect(section(page).getByText('C2 F2 G2', { exact: true })).toBeVisible();
    await expect(
      section(page).getByText('A sus chord swaps the 3rd for the 2nd or 4th', { exact: false }),
    ).toBeVisible();
    await pickSize(page, '7th');
    await expect(drawing(page)).toHaveAccessibleName(/: Cmaj7sus4, I\./);

    // F to B is a tritone: no sus4 on F, and the chord keeps its 3rd.
    await press(note(page, 'F'));
    await expect(swap(page, 'sus4')).toBeDisabled();
    await expect(swap(page, '3rd')).toHaveAttribute('aria-checked', 'true');
    await expect(swap(page, 'sus4')).toHaveAccessibleDescription(
      'No sus4: B is a tritone above F, too tense.',
    );
    await expect(drawing(page)).toHaveAccessibleName(/: Fmaj7, IV\./);
    // A 9th already holds the 2nd.
    await press(note(page, 'G'));
    await pickSize(page, '9th');
    await expect(swap(page, 'sus2')).toBeDisabled();
    await expect(swap(page, 'sus4')).toBeEnabled();
  });

  test('a swap moves one step round and names the shared notes', async ({ page }) => {
    await page.goto('/chords?view=circle');
    // Wait until the page has switched to the view in the address.
    await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
    const swaps = section(page).getByRole('group', { name: 'Swap it for a neighbour' });
    await expect(swaps.getByRole('button')).toHaveCount(2);
    await expect(swaps.getByRole('button', { name: 'Swap for F: shares A and C' })).toBeVisible();
    const up = swaps.getByRole('button', { name: 'Swap for C: shares C and E' });
    await expect(async () => {
      await up.click({ timeout: 1000 });
      await expect(note(page, 'C')).toHaveAttribute('aria-pressed', 'true', { timeout: 1000 });
    }).toPass();
    await expect(drawing(page)).toHaveAccessibleName(/C, E and G are joined: C, ♭III\./);
    await expect(swaps.getByRole('button', { name: 'Swap for Am: shares C and E' })).toBeVisible();
    await expect(swaps.getByRole('button', { name: 'Swap for Em: shares E and G' })).toBeVisible();
  });

  test('follows the key and scale, and says so when the scale has no circle', async ({ page }) => {
    await page.goto('/chords?view=circle');
    // Wait until the page has switched to the view in the address.
    await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
    await press(note(page, 'E'));
    await page.getByRole('combobox', { name: 'Key' }).selectOption({ label: 'F' });
    await page.getByRole('combobox', { name: 'Scale' }).selectOption({ label: 'Major' });
    await expect(
      page.getByRole('heading', { name: 'The circle of thirds in F Major' }),
    ).toBeVisible();
    // Spelled for the key: B♭, not A♯. The chord stays in its place on the circle.
    await expect(drawing(page)).toHaveAccessibleName(
      /third above the last: F A C E G B♭ D\. C, E and G are joined: C, V\./,
    );
    await expect(note(page, 'B♭')).toHaveAccessibleName('B♭. Build B♭ (IV) from here.');
    await expect(
      section(page).getByText('highlights these seven notes', { exact: false }),
    ).toContainText("Set the clip's scale to F Major");

    await page.getByRole('combobox', { name: 'Scale' }).selectOption({ label: 'Major Pentatonic' });
    await expect(
      section(page).getByText(
        'Major Pentatonic has 5 notes, and the circle of thirds needs seven.',
        { exact: false },
      ),
    ).toBeVisible();
    await expect(drawing(page)).toHaveCount(0);
    await page.getByRole('combobox', { name: 'Scale' }).selectOption({ label: 'Harmonic Minor' });
    await expect(drawing(page)).toHaveAccessibleName(
      /third above the last: F A♭ C E G B♭ D♭\. C, E and G are joined: C, V\./,
    );
  });

  test('lights the notes held on a MIDI instrument', async ({ page }) => {
    // A fake Web MIDI instrument, driven through window.__midi.
    await page.addInitScript(() => {
      type Input = { id: string; name: string; state: string; onmidimessage: unknown };
      const input: Input = { id: 'in-0', name: 'HiChord', state: 'connected', onmidimessage: null };
      const access = {
        inputs: new Map([[input.id, input]]),
        outputs: new Map(),
        onstatechange: null,
      };
      Object.defineProperty(Navigator.prototype, 'requestMIDIAccess', {
        configurable: true,
        value: () => Promise.resolve(access),
      });
      (window as unknown as { __midi: unknown }).__midi = (bytes: number[]) =>
        (input.onmidimessage as ((e: { data: Uint8Array }) => void) | null)?.({
          data: new Uint8Array(bytes),
        });
    });
    const send = (bytes: number[]) =>
      page.evaluate(
        (b) => (window as unknown as { __midi: (b: number[]) => void }).__midi(b),
        bytes,
      );
    await page.goto('/chords?view=circle');
    // Wait until the page has switched to the view in the address.
    await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
    await expect(section(page).getByText('Green ring:', { exact: false })).toHaveCount(0);
    await page.getByRole('button', { name: /^MIDI instrument/ }).click();
    await page
      .getByRole('dialog', { name: 'Play from your instrument' })
      .getByRole('button', { name: 'Connect' })
      .click();
    await expect(section(page).getByText('Green ring:', { exact: false })).toBeVisible();

    // G3 and a high D: both in A minor. C♯ is not, so nothing lights for it.
    for (const n of [67, 86, 61]) await send([0x90, n, 100]);
    await expect(note(page, 'G')).toHaveAttribute('data-held', 'true');
    await expect(note(page, 'D')).toHaveAttribute('data-held', 'true');
    await expect(note(page, 'G')).toHaveAccessibleName(
      'G. Build G (♭VII) from here. Held on your instrument.',
    );
    await expect(section(page).locator('[data-held]')).toHaveCount(2);
    // Holding a note does not move the chord.
    await expect(note(page, 'A')).toHaveAttribute('aria-pressed', 'true');
    await send([0x80, 67, 0]);
    await expect(section(page).locator('[data-held]')).toHaveCount(1);
  });

  for (const width of [375, 768, 1280]) {
    test(`fits a ${width}px screen at every chord size`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/chords?view=circle');
      // Wait until the page has switched to the view in the address.
      await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
      for (const label of ['7th', '9th', '11th', '13th', 'Triad']) {
        await pickSize(page, label);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth,
        );
        expect(overflow).toBeLessThanOrEqual(0);
      }
      // Every note is a full touch target, inside the screen.
      for (const button of await section(page)
        .getByRole('button', { name: /from here[.]/ })
        .all()) {
        const box = await button.boundingBox();
        expect(box).not.toBeNull();
        expect(box!.width).toBeGreaterThanOrEqual(44);
        expect(box!.x).toBeGreaterThanOrEqual(0);
        expect(box!.x + box!.width).toBeLessThanOrEqual(width);
      }
    });
  }
});
