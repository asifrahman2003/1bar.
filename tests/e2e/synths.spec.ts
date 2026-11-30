import { expect, test } from '@playwright/test';

test.describe('Synths page', () => {
  test('wave, filter and LFO choices toggle', async ({ page }) => {
    await page.goto('/synths');
    const square = page.getByRole('button', { name: 'Square', exact: true });
    await expect(square).toHaveAttribute('aria-pressed', 'false');
    await square.click();
    await expect(square).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByRole('img', { name: /^Square waveform/ })).toBeVisible();

    await page.getByRole('button', { name: 'High-pass' }).click();
    await expect(page.getByRole('img', { name: /^High-pass filter response/ })).toBeVisible();

    await page.getByRole('button', { name: 'Pitch', exact: true }).click();
    await expect(page.getByText('LFO to pitch is vibrato.')).toBeVisible();
  });

  test('a preset sets the controls', async ({ page }) => {
    await page.goto('/synths');
    await page.getByRole('button', { name: 'Wobble bass' }).click();
    await expect(page.getByRole('button', { name: 'Octave down' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await expect(page.getByRole('button', { name: 'Filter', exact: true })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  test('keys use Live octave numbers and follow the octave switch', async ({ page }) => {
    await page.goto('/synths');
    await expect(page.getByRole('button', { name: 'Play C2' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Play C3' })).toBeVisible();
    await page.getByRole('button', { name: 'Octave up' }).click();
    await expect(page.getByRole('button', { name: 'Play C4' })).toBeVisible();
  });

  test('the synth types table becomes cards on a phone', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 900 });
    await page.goto('/synths');
    await expect(page.getByRole('list', { name: 'Five kinds of synth' })).toBeVisible();
    await expect(page.getByRole('table', { name: 'Five kinds of synth' })).toBeHidden();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test("Live's instruments are grouped, with the Drum Synths as a compact list", async ({
    page,
  }) => {
    await page.goto('/synths');
    for (const name of ['Synths', 'Sampling', 'Drums and percussion', 'Containers and hardware']) {
      await expect(page.getByRole('heading', { level: 4, name, exact: true })).toBeAttached();
    }
    for (const name of ['Collision', 'Impulse', 'Drum Sampler', 'Instrument Rack']) {
      await expect(page.getByRole('heading', { level: 5, name, exact: true })).toBeVisible();
    }
    const ds = page.getByRole('list', { name: 'Drum Synths in Live 12' });
    await expect(ds.getByRole('listitem')).toHaveCount(8);
    for (const name of ['DS Kick', 'DS Clap', 'DS HH', 'DS Clang']) {
      await expect(ds).toContainText(name);
    }
    // Suite instruments keep their tag; the owner's descriptions are marked.
    const operator = page.getByRole('article').filter({
      has: page.getByRole('heading', { level: 5, name: 'Operator', exact: true }),
    });
    await expect(operator).toContainText('Suite only');
    await expect(operator).toContainText('In Live Standard:');
    const collision = page.getByRole('article').filter({
      has: page.getByRole('heading', { level: 5, name: 'Collision', exact: true }),
    });
    await expect(collision).toContainText('Your notes');
    await expect(collision).toContainText('Models vibrating and resonating objects.');
  });
});
