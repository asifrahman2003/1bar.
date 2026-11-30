import { expect, test } from '@playwright/test';

test('the Chord MIDI effect card follows the selected chord', async ({ page }) => {
  await page.goto('/chords');
  const fx = page.locator('#midifx');
  await expect(fx.getByText('For Am: set the Shift knobs to +3, +7, +12 semitones.')).toBeVisible();
  await page.getByRole('button', { name: /^♭III\s*C/ }).click();
  await expect(fx.getByText('For C: set the Shift knobs to +4, +7, +12 semitones.')).toBeVisible();
  await expect(
    fx.getByText('For this page: set Scale to A Minor.', { exact: false }),
  ).toBeVisible();
});

test('the rhythm and melody tips are on the page', async ({ page }) => {
  await page.goto('/chords');
  await expect(page.getByRole('heading', { name: 'How long should a chord last?' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Seven ways to test a melody' })).toBeVisible();
  await expect(page.locator('#rhythm').getByRole('region', { name: 'Loop builder' })).toBeVisible();
});

test('headings follow the key, and Start from sets the root', async ({ page }) => {
  await page.goto('/chords');
  await expect(page.getByRole('heading', { name: 'Starting loops in A Minor' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Every scale in Live, from A' })).toBeVisible();
  await page.getByRole('button', { name: 'Start from D', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Every scale in Live, from D' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Starting loops in D Minor' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'The seven chords in D Minor' })).toBeVisible();
});

test('the loop builder shows the loop length in bars', async ({ page }) => {
  await page.goto('/chords');
  const lb = page.locator('#rhythm').getByRole('region', { name: 'Loop builder' });
  await expect(lb.getByText('Loop: 4 bars')).toBeVisible();
  await lb.getByRole('button', { name: '4 bars', exact: true }).click();
  await expect(lb.getByText('Loop: 16 bars')).toBeVisible();
  await expect(lb.getByText('Almost static.', { exact: false })).toBeVisible();
  await expect(lb.getByRole('button', { name: 'Play loop' })).toBeVisible();
});

test('the keyboard panel has a Play chord button', async ({ page }) => {
  await page.goto('/chords');
  await expect(page.getByRole('button', { name: 'Play chord' })).toBeVisible();
});

test('the melody sketch can be two bars long on a 1/8 grid', async ({ page }) => {
  await page.goto('/chords');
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
