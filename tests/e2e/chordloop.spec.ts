/**
 * @file tests/e2e/chordloop.spec.ts
 * @author Asifur Rahman
 * @description End-to-end tests for the editable chord loop on the Chords page: presets, editing
 * chords and rhythm hits, starting loops, the Bass page following the progression, smooth
 * voicing, and the melody options.
 */

import { expect, test, type Locator, type Page } from '@playwright/test';

const loopBuilder = (page: Page) => page.getByRole('region', { name: 'Loop builder' });

/** Open a view of the Chords page from its tab: a client-side link keeps the stores. */
async function openView(page: Page, label: string, id: string) {
  await page
    .getByRole('navigation', { name: 'Chords views' })
    .getByRole('link', { name: label, exact: true })
    .click();
  await expect(page.locator(`#${id}`)).toBeVisible();
}

/** Open a reveal toggle. Retry the first click: before hydration the button does nothing. */
async function open(scope: Locator, label: string, shows: Locator) {
  await expect(async () => {
    // A previous click can finish after its timeout and change the button's name.
    if (!(await shows.isVisible())) {
      await scope.getByRole('button', { name: label }).click({ timeout: 1000 });
    }
    await expect(shows).toBeVisible({ timeout: 1000 });
  }).toPass();
}

test.describe('editable chord loop', () => {
  test('starts simple: presets and downloads, no editors', async ({ page }) => {
    await page.goto('/chords?view=builder');
    // Wait until the page has switched to the view in the address.
    await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
    const lb = loopBuilder(page);
    await expect(lb.getByRole('button', { name: 'Download loop .mid' })).toBeVisible();
    await expect(lb.getByRole('button', { name: 'Edit this loop' })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
    await expect(lb.getByRole('button', { name: /^Chord, 1\.1/ })).toHaveCount(0);
    await expect(lb.getByRole('button', { name: 'Add a chord' })).toHaveCount(0);
    await expect(lb.getByText('Edited', { exact: true })).toHaveCount(0);

    await openView(page, 'Melody', 'melody');
    const mel = page.getByRole('region', { name: 'Melody sketch', exact: true });
    // The melody's .mid sits in the guide's In Live tab.
    const guide = page.getByRole('region', { name: 'Melody guide' });
    await guide.getByRole('radio', { name: 'In Live' }).click();
    await expect(guide.getByRole('button', { name: 'Download melody .mid' })).toBeVisible();
    await expect(mel.getByRole('button', { name: 'Arpeggio' })).toBeVisible();
    await expect(mel.getByRole('button', { name: 'Play loop' })).toBeVisible();
    await expect(mel.getByRole('group', { name: 'Length' })).toHaveCount(0);
    await expect(mel.getByRole('button', { name: 'Play it backwards' })).toHaveCount(0);
  });

  test('change a chord, draw a rhythm hit, then go back to the preset', async ({ page }) => {
    await page.goto('/chords?view=builder');
    // Wait until the page has switched to the view in the address.
    await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
    const lb = loopBuilder(page);
    await open(lb, 'Edit this loop', lb.getByRole('button', { name: 'Done editing' }));
    await expect(lb.getByRole('button', { name: 'Done editing' })).toHaveAttribute(
      'aria-expanded',
      'true',
    );

    // Deep loop in A Minor: Am F C G. Swap the F for Dm.
    await lb.getByRole('button', { name: 'Chord 2: ♭VI F' }).click();
    await lb.getByRole('group', { name: 'Chord 2' }).getByRole('button', { name: 'iv Dm' }).click();
    await expect(lb.getByRole('button', { name: 'Chord 2: iv Dm' })).toBeVisible();
    await expect(lb.getByRole('img', { name: /bar 2 Dm, bar 3 C/ })).toBeVisible();
    await expect(lb.getByText('Edited', { exact: true })).toBeVisible();
    await expect(lb.getByText('Loop: 4 bars')).toBeVisible();

    // Add a chord: five chords at one bar each.
    await lb.getByRole('button', { name: 'Add a chord' }).click();
    await expect(lb.getByText('Loop: 5 bars')).toBeVisible();

    // Draw a hit on beat 1 and make it ring longer.
    const grid = lb.getByRole('region', { name: 'Chord rhythm steps' });
    await grid.getByRole('button', { name: 'Chord, 1.1: empty' }).click();
    await expect(
      grid.getByRole('button', { name: 'Chord, 1.1: struck, 1 sixteenth, selected' }),
    ).toHaveAttribute('aria-pressed', 'true');
    await lb.getByRole('button', { name: 'Longer' }).click();
    await expect(
      grid.getByRole('button', { name: 'Chord, 1.1: struck, 2 sixteenths, selected' }),
    ).toBeVisible();
    await expect(lb.getByRole('button', { name: 'Off-beat stabs' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );

    // Closing keeps the edits.
    await lb.getByRole('button', { name: 'Done editing' }).click();
    await expect(lb.getByRole('button', { name: 'Add a chord' })).toHaveCount(0);
    await expect(lb.getByText('Loop: 5 bars')).toBeVisible();
    await openView(page, 'Loops', 'loops');
    await expect(page.locator('#loops').getByText('IN THE LOOP', { exact: true })).toHaveCount(0);
    await openView(page, 'Builder', 'builder');

    await lb.getByRole('button', { name: 'Back to the preset' }).click();
    await expect(lb.getByText('Edited', { exact: true })).toHaveCount(0);
    await expect(lb.getByText('Loop: 4 bars')).toBeVisible();
    await expect(lb.getByRole('button', { name: 'Off-beat stabs' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await openView(page, 'Loops', 'loops');
    await expect(page.locator('#loops').getByText('IN THE LOOP', { exact: true })).toHaveCount(1);
  });

  test('a starting loop loads into the editor', async ({ page }) => {
    await page.goto('/chords?view=builder');
    // Wait until the page has switched to the view in the address.
    await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
    const lb = loopBuilder(page);
    // Load a starting loop in the Loops view, then edit it in the Builder.
    await openView(page, 'Loops', 'loops');
    await page
      .getByRole('button', { name: 'Play Two-chord vamp and use it in the loop builder' })
      .click();
    await openView(page, 'Builder', 'builder');
    await open(lb, 'Edit this loop', lb.getByRole('button', { name: 'Done editing' }));
    await expect(lb.getByRole('button', { name: /^Chord \d/ })).toHaveCount(2);
    await expect(lb.getByText('Loop: 2 bars')).toBeVisible();
    await expect(lb.getByRole('button', { name: 'Remove' })).toHaveCount(0);
    await lb.getByRole('button', { name: 'Chord 1: i Am' }).click();
    // Two chords is the least, so Remove is off; Add a chord is on.
    await expect(lb.getByRole('button', { name: 'Remove' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
    await lb.getByRole('button', { name: 'Add a chord' }).click();
    await expect(lb.getByRole('button', { name: /^Chord \d/ })).toHaveCount(3);
    await expect(lb.getByRole('button', { name: 'Chord 3: i Am' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await lb.getByRole('button', { name: 'Remove' }).click();
    await expect(lb.getByRole('button', { name: /^Chord \d/ })).toHaveCount(2);
    await expect(lb.getByText('Edited', { exact: true })).toHaveCount(0);
  });

  test('the Bass page follows your own progression', async ({ page }) => {
    await page.goto('/chords?view=builder');
    // Wait until the page has switched to the view in the address.
    await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
    const lb = loopBuilder(page);
    await open(lb, 'Edit this loop', lb.getByRole('button', { name: 'Done editing' }));
    await lb.getByRole('button', { name: 'Chord 2: ♭VI F' }).click();
    await lb.getByRole('group', { name: 'Chord 2' }).getByRole('button', { name: 'iv Dm' }).click();

    // A client-side link keeps the store.
    // At the default 1280px the sidebar lists the pages directly.
    const nav = page.getByRole('navigation', { name: 'Main' });
    await nav.getByRole('link', { name: 'Bass' }).click();
    await expect(page).toHaveURL(/\/bass$/);
    const builder = page.getByRole('region', { name: 'Bassline builder' });
    await expect(builder.getByText('iv · Dm')).toBeVisible();
    await expect(builder.getByText('Bass D', { exact: true })).toBeVisible();
    // An edited loop matches no preset, so the Chord loop dropdown shows its placeholder.
    const loop = builder.getByRole('combobox', { name: 'Chord loop' });
    await expect(loop).toHaveValue('');
    await expect(builder.getByText('Playing your own progression', { exact: false })).toBeVisible();

    await loop.selectOption({ label: 'Deep loop' });
    await expect(builder.getByText('♭VI · F')).toBeVisible();
    await expect(builder.getByText('Bass F', { exact: true })).toBeVisible();
  });
});

test.describe('smooth voicing', () => {
  /** The notes shown under a loop chord, one per entry, e.g. ['A2', 'C3', 'F3', 'A3']. */
  const shownNotes = (lb: Locator, n: number) =>
    lb.getByTestId(`voicing-${n}`).locator('span[aria-hidden="true"] > span');

  test('is on by default, shows the voiced notes, and turns off to root position', async ({
    page,
  }) => {
    await page.goto('/chords?view=builder');
    // Wait until the page has switched to the view in the address.
    await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
    const lb = loopBuilder(page);
    const toggle = lb.getByRole('button', { name: 'Smooth voicing', exact: true });
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');

    // Deep loop in A minor with the House stack: Am F C G. The F keeps A2 and C3
    // from the Am and moves E3 up to F3.
    await expect(shownNotes(lb, 2)).toHaveText(['A2', 'C3', 'F3', 'A3']);
    await expect(
      lb.getByText('Chord 2 plays A2 C3 F3 A3. Held from the chord before: A2 C3 A3.'),
    ).toBeAttached();
    await expect(shownNotes(lb, 3)).toHaveText(['G2', 'C3', 'E3', 'G3']);
    await expect(
      lb.getByText('each chord uses the notes closest to the one before', { exact: false }),
    ).toBeVisible();

    // Off: every chord stacked from its root, as in the chord cards.
    await expect(async () => {
      await toggle.click({ timeout: 1000 });
      await expect(toggle).toHaveAttribute('aria-pressed', 'false', { timeout: 1000 });
    }).toPass();
    await expect(shownNotes(lb, 2)).toHaveText(['F2', 'A2', 'C3', 'F3']);
    await expect(shownNotes(lb, 3)).toHaveText(['C2', 'E2', 'G2', 'C3']);
    await expect(
      lb.getByText('Root position: every chord is stacked from its root', { exact: false }),
    ).toBeVisible();
  });

  test('the voiced notes follow the editor, and the keyboard shows a loop chord', async ({
    page,
  }) => {
    await page.goto('/chords?view=builder');
    // Wait until the page has switched to the view in the address.
    await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
    const lb = loopBuilder(page);
    await open(lb, 'Edit this loop', lb.getByRole('button', { name: 'Done editing' }));
    // Swap the F for Dm: A2 D3 F3 A3 keeps the A2 and A3 of the Am.
    await lb.getByRole('button', { name: 'Chord 2: ♭VI F' }).click();
    await lb.getByRole('group', { name: 'Chord 2' }).getByRole('button', { name: 'iv Dm' }).click();
    await expect(shownNotes(lb, 2)).toHaveText(['A2', 'D3', 'F3', 'A3']);

    await open(
      lb,
      'See it on the keyboard',
      lb.getByRole('group', { name: 'Chord on the keyboard' }),
    );
    await lb.getByRole('button', { name: 'Dm: A2 D3 F3 A3' }).click();
    await expect(
      lb.getByRole('img', { name: /Piano keyboard.*with A D F A highlighted/ }),
    ).toBeVisible();
  });
});

test.describe('melody options', () => {
  test('More options reveals Length, Grid and the modifiers, and keeps them', async ({ page }) => {
    await page.goto('/chords?view=melody');
    // Wait until the page has switched to the view in the address.
    await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
    const mel = page.getByRole('region', { name: 'Melody sketch', exact: true });
    const toggle = mel.getByRole('button', { name: 'More options' });
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await open(mel, 'More options', mel.getByRole('group', { name: 'Length' }));
    await expect(mel.getByRole('button', { name: 'Fewer options' })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
    await expect(mel.getByRole('group', { name: 'Grid' })).toBeVisible();
    await expect(mel.getByRole('button', { name: 'Play it backwards' })).toBeVisible();

    await mel.getByRole('button', { name: '2 bars', exact: true }).click();
    await mel.getByRole('button', { name: '1/8 grid' }).click();
    await mel.getByRole('button', { name: 'Fewer options' }).click();
    await expect(mel.getByRole('group', { name: 'Length' })).toHaveCount(0);
    // The status tag says why the grid looks different.
    await expect(mel.getByText('2 bars · 1/8', { exact: true })).toBeVisible();
    await expect(
      mel.getByRole('region', { name: 'Melody notes' }).getByText('2.2', { exact: true }),
    ).toBeVisible();
  });
});
