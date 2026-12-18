/**
 * @file tests/e2e/chords.spec.ts
 * @author Asifur Rahman
 * @description End-to-end tests for the Chords page and its views: the Chord MIDI effect card,
 * headings that follow the key, the loop builder, the keyboard panel, the melody sketch, MIDI
 * effects, the scale rows, starting loops, and every view fitting one screen.
 */

import { expect, test, type Page } from '@playwright/test';

/** The Chords page's view tabs, in its page header. */
const views = (page: Page) => page.getByRole('navigation', { name: 'Chords views' });

/** Open a view from its tab: a client-side link, so the stores keep their state. */
async function openView(page: Page, label: string, id: string) {
  await views(page).getByRole('link', { name: label, exact: true }).click();
  await expect(page.locator(`#${id}`)).toBeVisible();
}

/** Wait for hydration: the control bar's MIDI button only renders on the client. */
const hydrated = (page: Page) =>
  expect(page.getByRole('button', { name: /^MIDI instrument/ })).toBeVisible();

test('the Chord MIDI effect card follows the selected chord', async ({ page }) => {
  await page.goto('/chords?view=midi-effects');
  // Wait until the page has switched to the view in the address.
  await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
  const fx = page.locator('#midi-effects');
  await expect(fx.getByText('For Am: set the Shift knobs to +3, +7, +12 semitones.')).toBeVisible();
  await hydrated(page);
  await openView(page, 'Finder', 'finder');
  await page.getByRole('button', { name: /^♭III\s*C/ }).click();
  await openView(page, 'MIDI effects', 'midi-effects');
  await expect(fx.getByText('For C: set the Shift knobs to +4, +7, +12 semitones.')).toBeVisible();
  await expect(
    fx.getByText('For this page: set Scale to A Minor.', { exact: false }),
  ).toBeVisible();
});

test('the rhythm and melody tips are in the guides', async ({ page }) => {
  await page.goto('/chords?view=builder');
  // Wait until the page has switched to the view in the address.
  await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
  await expect(page.getByRole('region', { name: 'Loop builder' })).toBeVisible();
  const rhythm = page.getByRole('region', { name: 'Rhythm guide' });
  await expect(async () => {
    await rhythm.getByRole('radio', { name: 'Chord length' }).click({ timeout: 1000 });
    await expect(page.getByRole('heading', { name: 'How long should a chord last?' })).toBeVisible({
      timeout: 1000,
    });
  }).toPass();
  await openView(page, 'Melody', 'melody');
  await page
    .getByRole('region', { name: 'Melody guide' })
    .getByRole('radio', { name: 'Tests' })
    .click();
  await expect(page.getByRole('heading', { name: 'Seven ways to test a melody' })).toBeVisible();
});

test('headings follow the key, and Start from sets the root', async ({ page }) => {
  await page.goto('/chords?view=scales');
  // Wait until the page has switched to the view in the address.
  await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
  await expect(page.getByRole('heading', { name: 'Every scale in Live, from A' })).toBeVisible();
  await hydrated(page);
  await page.getByRole('button', { name: 'Start from D', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Every scale in Live, from D' })).toBeVisible();
  await openView(page, 'Loops', 'loops');
  await expect(page.getByRole('heading', { name: 'Starting loops in D Minor' })).toBeVisible();
  await openView(page, 'Finder', 'finder');
  await expect(page.getByRole('heading', { name: 'The seven chords in D Minor' })).toBeVisible();
});

test('the loop builder shows the loop length in bars', async ({ page }) => {
  await page.goto('/chords?view=builder');
  // Wait until the page has switched to the view in the address.
  await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
  await hydrated(page);
  const lb = page.getByRole('region', { name: 'Loop builder' });
  await expect(lb.getByText('Loop: 4 bars')).toBeVisible();
  await lb.getByRole('radio', { name: '4 bars', exact: true }).click();
  await expect(lb.getByText('Loop: 16 bars')).toBeVisible();
  await expect(lb.getByText('Almost static.', { exact: false })).toBeVisible();
  await expect(lb.getByRole('button', { name: 'Play loop' })).toBeVisible();
});

test('the keyboard panel has a Play chord button', async ({ page }) => {
  await page.goto('/chords');
  await expect(page.getByRole('button', { name: 'Play chord' })).toBeVisible();
});

test('the melody sketch can be two bars long on a 1/8 grid', async ({ page }) => {
  await page.goto('/chords?view=melody');
  // Wait until the page has switched to the view in the address.
  await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
  const mel = page.getByRole('region', { name: 'Melody sketch', exact: true });
  // Length and Grid sit behind "More options". Retry the first click: before hydration it does nothing.
  await expect(async () => {
    await mel.getByRole('button', { name: 'More options' }).click({ timeout: 1000 });
    await expect(mel.getByRole('group', { name: 'Length' })).toBeVisible({ timeout: 1000 });
  }).toPass();
  await mel.getByRole('button', { name: '2 bars', exact: true }).click();
  await expect(mel.getByText('2 bars ·', { exact: false })).toBeVisible();
  const notes = mel.getByRole('region', { name: 'Melody notes' });
  // The default sketch starts on the root; bar 2 is a copy.
  await expect(notes.getByRole('button', { name: 'A, 2.1', exact: true }).last()).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await mel.getByRole('button', { name: '1/8 grid' }).click();
  await expect(notes.getByRole('button', { name: /^B, / })).toHaveCount(16);
  await mel.getByRole('button', { name: 'Arpeggio' }).click();
  await expect(notes.getByRole('button', { pressed: true })).not.toHaveCount(0);
});

test('the MIDI effects view lists the rest of the effects and the useful ones', async ({
  page,
}) => {
  await page.goto('/chords?view=midi-effects');
  // Wait until the page has switched to the view in the address.
  await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
  const fx = page.locator('#midi-effects');
  await expect(fx.getByRole('heading', { name: "The rest of Live's MIDI effects" })).toBeVisible();
  await expect(fx.getByText('Rotating Rhythm Generator', { exact: true })).toBeVisible();
  await expect(
    fx.getByText(
      'For your song, the useful ones are Note Length, Scale, Chord, Velocity and Arpeggiator. The rest can wait.',
    ),
  ).toBeVisible();
  await expect(fx.getByRole('region', { name: 'A chain to try' })).toBeVisible();
  await expect(async () => {
    await fx.getByRole('radio', { name: 'Compared' }).click({ timeout: 1000 });
    await expect(fx.getByText('A2 + C3 + E3', { exact: false })).toBeVisible({ timeout: 1000 });
  }).toPass();
});

test('the three melody principles follow the key and the loop', async ({ page }) => {
  await page.goto('/chords?view=melody');
  // Wait until the page has switched to the view in the address.
  await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
  const principles = page.getByRole('list', { name: 'Remember these 3 principles' });
  await expect(principles.getByText('mainly within A Minor for now')).toBeVisible();
  await expect(principles.getByText('should support Am → F → C → G')).toBeVisible();
  await expect(
    page.getByText('When the Am chord is playing, our melody could play A, C, E,', {
      exact: false,
    }),
  ).toBeVisible();
  // Retry the first click until the transport moves on: before hydration it does nothing.
  const key = page.getByRole('combobox', { name: 'Key' }).locator('option:checked');
  await expect(async () => {
    await page.getByRole('button', { name: 'Next key' }).click({ timeout: 1000 });
    await expect(key).not.toHaveText('A', { timeout: 1000 });
  }).toPass();
  const root = (await key.textContent())?.trim() ?? '';
  await expect(principles.getByText(`mainly within ${root} Minor for now`)).toBeVisible();
  await expect(principles.getByText(`should support ${root}m → `)).toBeVisible();
});

test('a scale row shows what the scale is useful for', async ({ page }) => {
  await page.goto('/chords?view=scales');
  // Wait until the page has switched to the view in the address.
  await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
  const scales = page.locator('#scales');
  await expect(
    scales.getByText('These are associations, not guarantees.', { exact: false }),
  ).toHaveCount(1);
  await expect(scales.getByText('Useful for:').first()).toBeVisible();
  await expect(scales.getByText('Dark techno')).toBeVisible();
});

test('every view fits one screen, and the 21 minor loops fit a compact list', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/chords');
  await page.evaluate(() => document.fonts.ready);
  await expect(page.getByRole('region', { name: 'Key', exact: true })).toBeInViewport({ ratio: 1 });
  await expect(page.getByRole('region', { name: 'Keyboard', exact: true })).toBeInViewport({
    ratio: 1,
  });
  for (const id of ['loops', 'builder', 'circle', 'melody', 'midi-effects', 'scales']) {
    await page.goto(`/chords?view=${id}`);
    // Wait until the page has switched to the view in the address.
    await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
    await expect(page.locator(`#${id}`)).toBeVisible();
    // The page itself never scrolls: long content scrolls inside its panel.
    expect(
      await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight),
      id,
    ).toBeLessThanOrEqual(0);
  }
  await page.goto('/chords?view=loops');
  // Wait until the page has switched to the view in the address.
  await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
  const rows = page.locator('#loops ul');
  await expect(rows.getByRole('button')).toHaveCount(21);
  // Two rows side by side: 21 loops in 11 lines.
  expect((await rows.boundingBox())!.height).toBeLessThanOrEqual(620);
});

test('combined filters load the original preset and recover from no matches', async ({ page }) => {
  await page.goto('/chords?view=loops');
  // Wait until the page has switched to the view in the address.
  await expect(page.locator('html')).not.toHaveAttribute('data-query', 'pending');
  await hydrated(page);
  const loops = page.getByRole('region', { name: /^Starting loops/ });
  const style = loops.getByLabel('Progression style');
  const mood = loops.getByLabel('Progression mood');
  await style.selectOption({ label: 'House and techno' });
  await mood.selectOption({ label: 'Tense' });
  const drone = loops.getByRole('button', { name: /Play Techno drone/ });
  await expect(loops.locator('li')).toHaveCount(1);
  await drone.click();
  await expect(drone).toHaveAttribute('aria-pressed', 'true');
  await expect(
    page
      .getByRole('region', { name: 'In the loop' })
      .getByRole('heading', { name: 'Techno drone' }),
  ).toBeVisible();
  await mood.selectOption({ label: 'Bright' });
  await expect(loops.getByText(/No loops match/)).toBeVisible();
  await loops.getByRole('button', { name: 'Clear filters' }).click();
  await expect(loops.locator('li')).toHaveCount(21);
  await expect(drone).toHaveAttribute('aria-pressed', 'true');
  await openView(page, 'Builder', 'builder');
  await expect(
    page.getByRole('img', { name: /^The next eight bars: bar 1 Am, bar 2 Am, bar 3 Am, bar 4 F/ }),
  ).toBeVisible();
  await openView(page, 'Loops', 'loops');
  await style.selectOption({ label: 'Trance and progressive' });
  await page.getByRole('combobox', { name: 'Scale', exact: true }).selectOption({ label: 'Major' });
  await expect(loops.locator('li')).toHaveCount(18);
});

for (const width of [375, 390, 768, 1024, 1280, 1440]) {
  test(`the view tabs open each view at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/chords');
    await hydrated(page);
    await openView(page, 'Melody', 'melody');
    await expect(page).toHaveURL(/\/chords\?view=melody$/);
    await expect(page.getByRole('region', { name: 'Melody sketch', exact: true })).toBeVisible();
    await openView(page, 'Circle', 'circle');
    await expect(page.getByRole('img', { name: /^Circle of thirds for/ })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  });
}

test('All scales opens the scale chart and a filtered loop exports as MIDI', async ({ page }) => {
  await page.goto('/chords');
  await hydrated(page);
  await page.getByRole('link', { name: 'All scales' }).click();
  await expect(page).toHaveURL(/\/chords\?view=scales$/);
  await expect(page.getByRole('heading', { name: 'Every scale in Live, from A' })).toBeVisible();
  await openView(page, 'Loops', 'loops');
  await page.getByLabel('Progression style').selectOption({ label: 'Longer loops' });
  await page.getByRole('button', { name: /Play Eight-bar story/ }).click();
  const now = page.getByRole('region', { name: 'In the loop' });
  await expect(now).toContainText('Loop: 8 bars');
  const file = page.waitForEvent('download');
  await now.getByRole('button', { name: 'Download loop .mid' }).click();
  const download = await file;
  expect(download.suggestedFilename()).toMatch(/^onebar-chords-.*\.mid$/);
  const bytes: Buffer[] = [];
  for await (const chunk of await download.createReadStream()) bytes.push(chunk);
  expect(Buffer.concat(bytes).toString('ascii', 0, 4)).toBe('MThd');
});
