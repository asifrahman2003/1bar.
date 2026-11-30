import { expect, test } from '@playwright/test';

test.describe('My notes', () => {
  test('lists twenty-two notes and opens the first one', async ({ page }) => {
    await page.goto('/notes');
    const list = page.getByRole('navigation', { name: 'Notes' });
    await expect(list.getByRole('button')).toHaveCount(22);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Make your first beat');
    await expect(page.getByRole('heading', { name: 'Keys used in this note' })).toBeVisible();
  });

  test('picking a note shows it and updates the hash', async ({ page }) => {
    await page.goto('/notes');
    const item = page
      .getByRole('navigation', { name: 'Notes' })
      .getByRole('button', { name: 'Synth basics' });
    await item.click();
    await expect(item).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Synth basics');
    await expect(page.getByRole('img', { name: /ADSR envelope/ })).toBeVisible();
    await expect(page).toHaveURL(/#synth-basics$/);
  });

  test('Prev and Next wrap around the list', async ({ page }) => {
    await page.goto('/notes');
    await page.getByRole('button', { name: 'Previous note: Listening and monitoring' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Listening and monitoring');
    await page.getByRole('button', { name: 'Next note: Make your first beat' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Make your first beat');
  });

  test('a hash link opens that note', async ({ page }) => {
    await page.goto('/notes#bassline');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Bassline');
  });

  test('Audio basics is a group in the side list, and a deep link opens its note', async ({
    page,
  }) => {
    await page.goto('/notes#decibels-and-headroom');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Decibels and headroom');

    const group = page
      .getByRole('navigation', { name: 'Notes' })
      .getByRole('list', { name: 'Audio basics' });
    await expect(group.getByRole('button')).toHaveCount(9);
    await expect(group.getByRole('button').first()).toHaveText('What sound is');
    await expect(group.getByRole('button', { name: 'Decibels and headroom' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  const DIAGRAMS = [
    ['what-sound-is', /low note makes one long cycle.*amplitude.*wavelength/],
    ['harmonics-and-timbre', /Four waveforms.*Saw has every harmonic/],
    ['decibels-and-headroom', /Peak meters on a dBFS scale/],
    ['sample-rate-and-bit-depth', /highest frequency a file can store is half its sample rate/],
    ['mono-stereo-and-phase', /Kick, bass, lead vocal and snare sit in the centre/],
    ['mono-stereo-and-phase', /flipped to opposite polarity, they cancel/],
  ] as const;

  for (const [id, name] of DIAGRAMS) {
    test(`the ${id} diagram has a useful label: ${name.source.slice(0, 24)}`, async ({ page }) => {
      await page.goto(`/notes#${id}`);
      await expect(page.getByRole('img', { name })).toBeVisible();
    });
  }
});
